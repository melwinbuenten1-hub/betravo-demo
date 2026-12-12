// JARVIS-Stimme „Thorsten“ (Piper) als Hintergrund-Thread (Web Worker).
// Nur das Betreiber-Portal startet diese Datei (JARVIS-Ansicht); die
// Kunden-App lädt nichts von hier.
//
// Sicherheit:
// - Aller JavaScript-Code liegt hier im eigenen Web-Ordner (MIT-Lizenzen,
//   siehe LIZENZEN.txt): onnxruntime-web 1.18.0 (ort/), der Lautschrift-
//   Lader aus @diffusionstudio/vits-web 1.0.3 (piper.js) und diese Datei.
// - Von außen kommen nur Daten, keine Programme: die Lautschrift-Bausteine
//   piper_phonemize.wasm/.data (enthalten espeak-ng, GPL; deshalb nicht
//   selbst verteilt) von cdn.jsdelivr.net, fest Version 1.0.0 und per
//   SHA-256 geprüft, und das Stimmmodell von huggingface.co, fest auf einen
//   Stand angepinnt. Beides von Melwin freigegeben (11.12.2026).
// - Ein Worker sieht weder die Seite noch localStorage (Anmeldung).
//
// Schneller als vits-web: Modell-Sitzung und Bausteine bleiben im
// Speicher, statt pro Satz neu geladen zu werden.
import * as ort from './ort/ort.wasm.min.js';
import { createPiperPhonemize } from './piper.js';

const HF = 'https://huggingface.co/diffusionstudio/piper-voices/resolve/840e38a7e26d813bd6221b78cfbaefa3585b3f71';
const MODELL = 'de/de_DE/thorsten/medium/de_DE-thorsten-medium.onnx';
const LAUT = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize';
const LAUT_SHA = {
  wasm: 'b777cd107a91d2bcc6a1ea46f2c26a662a7407394fe84589198aeaa83dd7a9d6',
  data: '29f1025eb23a5b5c192cd14a6efbce4509402ff265405072ee6f7d1a09b78f8c',
};

ort.env.wasm.wasmPaths = new URL('./ort/', import.meta.url).href;
ort.env.wasm.numThreads = 1;
ort.env.wasm.proxy = false;

let bereit = null; // Promise
let sitzung, konfig, lautWasm, lautData;

async function sha256(buf) {
  const h = await crypto.subtle.digest('SHA-256', buf);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function lautHolen(art) {
  const r = await fetch(`${LAUT}.${art}`);
  if (!r.ok) throw new Error(`Lautschrift ${art}: ${r.status}`);
  const b = await r.arrayBuffer();
  if ((await sha256(b)) !== LAUT_SHA[art]) throw new Error(`Lautschrift ${art}: Prüfsumme falsch`);
  return b;
}

// Modell im Browser-Speicher (OPFS, Ordner „piper“, wie vits-web: ein
// schon geladenes Modell wird weiter genutzt).
async function ordner() {
  return (await navigator.storage.getDirectory()).getDirectoryHandle('piper', { create: true });
}
async function gespeichert(name) {
  try { return await (await (await ordner()).getFileHandle(name)).getFile(); } catch { return null; }
}
async function speichern(name, blob) {
  try {
    const w = await (await (await ordner()).getFileHandle(name, { create: true })).createWritable();
    await w.write(blob); await w.close();
  } catch (e) { /* ohne Speicher geht es trotzdem, nur jedes Mal neu */ }
}
async function holen(pfad, fortschritt) {
  const name = pfad.split('/').at(-1);
  const da = await gespeichert(name);
  if (da && da.size > 0) return da;
  const r = await fetch(`${HF}/${pfad}`);
  if (!r.ok) throw new Error(`Modell: ${r.status}`);
  const gesamt = +(r.headers.get('Content-Length') ?? 0);
  const leser = r.body.getReader();
  const teile = []; let geladen = 0;
  for (;;) {
    const { done, value } = await leser.read();
    if (done) break;
    teile.push(value); geladen += value.length;
    if (fortschritt && gesamt) fortschritt(Math.round(geladen * 100 / gesamt));
  }
  const blob = new Blob(teile);
  await speichern(name, blob);
  return blob;
}

function laden() {
  return bereit ??= (async () => {
    const [w, d, j, m] = await Promise.all([
      lautHolen('wasm'),
      lautHolen('data'),
      holen(`${MODELL}.json`),
      holen(MODELL, (p) => self.postMessage({ typ: 'fortschritt', p })),
    ]);
    lautWasm = w; lautData = d;
    konfig = JSON.parse(await j.text());
    sitzung = await ort.InferenceSession.create(new Uint8Array(await m.arrayBuffer()));
  })().catch((e) => { bereit = null; throw e; });
}

function lautschrift(text) {
  return new Promise(async (fertig, fehler) => {
    try {
      const p = await createPiperPhonemize({
        print: (z) => fertig(JSON.parse(z).phoneme_ids),
        printErr: (z) => fehler(new Error(z)),
        wasmBinary: new Uint8Array(lautWasm.slice(0)),
        getPreloadedPackage: () => lautData.slice(0),
        locateFile: (f) => f,
      });
      p.callMain(['-l', konfig.espeak.voice, '--input', JSON.stringify([{ text }]),
        '--espeak_data', '/espeak-ng-data']);
    } catch (e) { fehler(e); }
  });
}

function wav(daten, rate) {
  const n = daten.length, v = new DataView(new ArrayBuffer(44 + n * 2));
  const s = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  s(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s(8, 'WAVE'); s(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true);
  v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0, o = 44; i < n; i++, o += 2) {
    const x = Math.max(-1, Math.min(1, daten[i]));
    v.setInt16(o, x < 0 ? x * 32768 : x * 32767, true);
  }
  return new Blob([v.buffer], { type: 'audio/wav' });
}

// Lautstärke-Hülle für die Kugel: ein Wert (0 bis 1) je 25 ms, damit sie
// sich mit der Stimme bewegt. Wird aus denselben Tonwerten gerechnet.
const HUELLE_MS = 25;
function huelle(daten, rate) {
  const schritt = Math.max(1, Math.round(rate * HUELLE_MS / 1000));
  const werte = new Float32Array(Math.ceil(daten.length / schritt));
  let hoechst = 1e-6;
  for (let i = 0; i < werte.length; i++) {
    let summe = 0;
    const a = i * schritt, b = Math.min(daten.length, a + schritt);
    for (let j = a; j < b; j++) summe += daten[j] * daten[j];
    werte[i] = Math.sqrt(summe / Math.max(1, b - a));
    if (werte[i] > hoechst) hoechst = werte[i];
  }
  for (let i = 0; i < werte.length; i++) werte[i] = Math.min(1, werte[i] / hoechst);
  return werte;
}

async function sprich(text) {
  await laden();
  const ids = await lautschrift(text.trim());
  const inf = konfig.inference;
  const ein = {
    input: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
    scales: new ort.Tensor('float32', Float32Array.from([inf.noise_scale, inf.length_scale, inf.noise_w]), [3]),
  };
  if (Object.keys(konfig.speaker_id_map ?? {}).length) {
    ein.sid = new ort.Tensor('int64', BigInt64Array.from([0n]), [1]);
  }
  const { output } = await sitzung.run(ein);
  const rate = konfig.audio.sample_rate;
  return { wav: wav(output.data, rate), huelle: huelle(output.data, rate) };
}

// Sätze nacheinander rechnen (eine Sitzung, keine Überholer).
let kette = Promise.resolve();
self.onmessage = (e) => {
  const m = e.data;
  if (m.typ === 'laden') {
    laden().then(() => self.postMessage({ typ: 'bereit' }),
      (err) => self.postMessage({ typ: 'fehler', id: -1, text: String(err) }));
  } else if (m.typ === 'sprich') {
    kette = kette.then(() => sprich(m.text).then(
      (w) => self.postMessage({ typ: 'wav', id: m.id, wav: w.wav, huelle: w.huelle }),
      (err) => self.postMessage({ typ: 'fehler', id: m.id, text: String(err) })));
  }
};
