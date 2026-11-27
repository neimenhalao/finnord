// Lager rimnøkler etter uttale fra NB Uttale (Språkbanken, CC0) → data/uttale.json.gz (i git).
// Bruk: node tools/prepare-uttale.mjs   (etter node tools/fetch-data.mjs)
// Kilde: østnorsk, «spoken»-varianten (e_spoken_pronunciation_lexicon.csv), Nofabet-transkripsjon.
// Rimnøkkel = fonemene fra og med vokalen med siste trykk (hovedtrykk 1/2 eller bitrykk 3) og ut ordet.
import { readFile, writeFile } from 'node:fs/promises';
import { gunzipSync, gzipSync } from 'node:zlib';

const CSV = 'data/raw/x/e_spoken_pronunciation_lexicon.csv';

export function pronKey(nofabet) {
  const t = nofabet.split(' ').filter((x) => x && x !== '_');
  let i = -1;
  for (let j = t.length - 1; j >= 0; j--) if (/[123]$/.test(t[j])) { i = j; break; }
  if (i < 0) return '';
  return t.slice(i).map((x) => x.replace(/[0-3]$/, '')).join(' ');
}

const txt = await readFile(CSV, 'utf8');
const pron = new Map();
let lines = 0;
for (const line of txt.split('\n')) {
  if (!line || line.startsWith('wordform,')) continue;
  lines++;
  const c = line.split(',');
  const w = c[0].toLowerCase();
  if (pron.has(w)) continue; // første oppføring er hovedformen
  const k = pronKey(c[5] || '');
  if (k) pron.set(w, k);
}
console.log(`NB Uttale: ${lines} linjer, ${pron.size} ordformer med rimnøkkel`);

const out = {};
for (const dict of ['bm', 'nn']) {
  const words = JSON.parse(gunzipSync(await readFile(`data/${dict}.json.gz`))).words;
  const m = {};
  let hit = 0;
  for (const [w] of words) { const k = pron.get(w.toLowerCase()); if (k) { m[w] = k; hit++; } }
  out[dict] = m;
  console.log(`[${dict}] ${hit} av ${words.length} ord har uttale (${Math.round((100 * hit) / words.length)} %)`);
}
const gz = gzipSync(JSON.stringify({ source: 'NB Uttale (Språkbanken), østnorsk spoken, CC0', prepared: new Date().toISOString().slice(0, 10), ...out }), { level: 9 });
await writeFile('data/uttale.json.gz', gz);
console.log(`data/uttale.json.gz: ${(gz.length / 1e6).toFixed(2)} MB`);
