// betravo: Web-App startet auch ohne Netz (Gremium P1-neu-4).
//
// Was gespeichert wird: nur die Dateien der App selbst (gleiche Adresse,
// GET). Nie Daten vom Server (Supabase), nie Anmeldedaten.
// Mit Netz kommt immer die neueste Fassung (Netz zuerst); antwortet das
// Netz nicht innerhalb von 4 Sekunden oder gar nicht, nimmt die App die
// zuletzt gespeicherte Fassung.
'use strict';

// Produktname aus der zentralen Quelle (marke/marke.json → web/marke.js).
// Fehlt die Datei (alter Cache), bleibt der Titel leer statt falsch.
try { importScripts('marke.js'); } catch (_) {}
const TITEL = (self.MARKE && self.MARKE.mitteilungTitel) || '';

// Technische Kennung (Cache-Name): bleibt bei einer Umbenennung gleich.
const ABLAGE = 'betravo-app-v1';
const WARTEN_MS = 4000;

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(ABLAGE).then((c) =>
      Promise.all(['./', 'index.html', 'flutter_bootstrap.js', 'manifest.json', 'marke.js']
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

// Mitteilungen (Web Push, SQL 67, 83): Die Nachricht vom Server ist leer
// (Einsatzplan oder Baustellen-Chat; das Gerät weiß nicht, welches);
// der Text steht hier, in der Sprache des Geräts. Kein Kunde, kein Ort.
const PUSH_TEXTE = {
  de: [TITEL, 'Neues im Einsatzplan oder im Baustellen-Chat.'],
  en: [TITEL, 'News in your schedule or site chat.'],
  tr: [TITEL, 'İş planında veya şantiye sohbetinde yenilik var.'],
  pl: [TITEL, 'Nowości w planie pracy lub na czacie budowy.'],
  ro: [TITEL, 'Noutăți în planul de lucru sau în chatul de șantier.'],
  ru: [TITEL, 'Новое в плане работ или в чате объекта.'],
  uk: [TITEL, 'Нове в плані робіт або в чаті об\'єкта.'],
  ar: [TITEL, 'جديد في جدول العمل أو في محادثة الموقع.'],
};

// Geräte, die im Betreiber-Portal für JARVIS-Meldungen angemeldet wurden,
// tragen eine Markierung (Cache „betravo-geraet“, gesetzt von
// betravoPush.anmeldenBetreiber in index.html). Die Mitteilung bleibt leer;
// nur der Text auf dem Gerät ist ein anderer. Ohne Markierung: genau wie
// bisher (Kunden und Mitarbeiter).
const GERAET = 'betravo-geraet';
const GERAET_SCHLUESSEL = 'betravo-geraet-rolle';
const BETREIBER_TEXTE = {
  de: ['JARVIS', 'Neue Meldung im Betreiber-Portal. Bitte im Portal ansehen.'],
  en: ['JARVIS', 'New message in the operator portal.'],
};

async function geraetRolle() {
  try {
    const c = await caches.open(GERAET);
    const r = await c.match(new URL(GERAET_SCHLUESSEL, self.registration.scope).href);
    return r ? (await r.text()).trim() : '';
  } catch (_) {
    return '';
  }
}

function kundenMitteilung() {
  const sprache = (self.navigator.language || 'de').slice(0, 2);
  const [titel, text] = PUSH_TEXTE[sprache] || PUSH_TEXTE.de;
  return self.registration.showNotification(titel, {
    body: text,
    icon: 'icons/Icon-192.png',
    // Android zeigt das Badge einfarbig: Bildmarke weiß auf transparent.
    badge: 'icons/badge-96.png',
    tag: 'betravo-einsatzplan',
    // Gleiche Mitteilung ersetzt die alte still: kein Dauerklingeln.
    renotify: false,
  });
}

function betreiberMitteilung() {
  const sprache = (self.navigator.language || 'de').slice(0, 2);
  const [titel, text] = BETREIBER_TEXTE[sprache] || BETREIBER_TEXTE.de;
  return self.registration.showNotification(titel, {
    body: text,
    icon: 'icons/Icon-192.png',
    badge: 'icons/badge-96.png',
    // Eigener Tag: ersetzt keine Kunden-Mitteilung; jede neue Meldung
    // klingelt wieder (wichtige Meldungen, z. B. Fehler oder Blockade).
    tag: 'betravo-betreiber',
    renotify: true,
  });
}

self.addEventListener('push', (e) => {
  e.waitUntil(geraetRolle().then((rolle) =>
    rolle === 'betreiber' ? betreiberMitteilung() : kundenMitteilung()));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const offen = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of offen) {
      if (new URL(c.url).origin === self.location.origin) return c.focus();
    }
    return self.clients.openWindow('./');
  })());
});
