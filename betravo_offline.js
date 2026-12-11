// betravo: Web-App startet auch ohne Netz (Gremium P1-neu-4).
//
// Was gespeichert wird: nur die Dateien der App selbst (gleiche Adresse,
// GET). Nie Daten vom Server (Supabase), nie Anmeldedaten.
// Mit Netz kommt immer die neueste Fassung (Netz zuerst); antwortet das
// Netz nicht innerhalb von 4 Sekunden oder gar nicht, nimmt die App die
// zuletzt gespeicherte Fassung.
'use strict';

const ABLAGE = 'betravo-app-v1';
const WARTEN_MS = 4000;

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(ABLAGE).then((c) =>
      Promise.all(['./', 'index.html', 'flutter_bootstrap.js', 'manifest.json']
        .map((u) => c.add(u).catch(() => {}))),
    ),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (k.startsWith('betravo-app-') && k !== ABLAGE) await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

function eigene(req) {
  if (req.method !== 'GET' || req.headers.has('range')) return false;
  const u = new URL(req.url);
  return u.origin === self.location.origin &&
    !u.pathname.endsWith('betravo_offline.js');
}

// Schlüssel ohne ?v=… u. Ä., Startseite immer als index.html.
function schluessel(req) {
  const u = new URL(req.url);
  u.search = '';
  u.hash = '';
  if (req.mode === 'navigate' || u.pathname.endsWith('/')) {
    return new URL('index.html', self.registration.scope).href;
  }
  return u.href;
}

async function netzZuerst(req) {
  const c = await caches.open(ABLAGE);
  const k = schluessel(req);
  const netz = fetch(req).then(async (r) => {
    if (r.ok && r.type === 'basic') await c.put(k, r.clone());
    return r;
  });
  const zeit = new Promise((fertig) => setTimeout(fertig, WARTEN_MS, null));
  try {
    const r = await Promise.race([netz, zeit]);
    if (r) return r;
  } catch (_) {
    // kein Netz
  }
  const alt = await c.match(k);
  if (alt) return alt;
  return netz; // nichts gespeichert: auf das Netz warten (oder Fehler)
}

self.addEventListener('fetch', (e) => {
  if (eigene(e.request)) e.respondWith(netzZuerst(e.request));
});

// Die Seite meldet nach dem Start, welche Dateien sie geladen hat (die
// ersten liefen noch am Dienst vorbei): die auch speichern.
self.addEventListener('message', (e) => {
  const liste = e.data && e.data.betravoDateien;
  if (!Array.isArray(liste)) return;
  e.waitUntil(caches.open(ABLAGE).then(async (c) => {
    for (const url of liste.slice(0, 300)) {
      try {
        const u = new URL(url);
        if (u.origin !== self.location.origin) continue;
        u.search = '';
        if (await c.match(u.href)) continue;
        const r = await fetch(u.href);
        if (r.ok && r.type === 'basic') await c.put(u.href, r);
      } catch (_) {}
    }
  }));
});
