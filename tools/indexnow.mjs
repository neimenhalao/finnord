// IndexNow (Bing, Yandex, Seznam m.fl.).
//   node tools/indexnow.mjs diff  – i byggejobben: sammenligner dist/manifest.json med den publiserte
//                                   manifest.json og skriver dist/indexnow.json med nye/endrede adresser.
//   node tools/indexnow.mjs send  – etter publisering: henter https://<domene>/indexnow.json og melder adressene.
import { readFile, writeFile, readdir } from 'node:fs/promises';

const host = process.env.SITE_DOMAIN;
const mode = process.argv[2];
if (!host || host.endsWith('github.io') || process.env.NOINDEX === '1') { console.log('Hopper over IndexNow (ikke eget domene ennå)'); process.exit(0); }
const base = `https://${host}`;
const MAX = 10000;

if (mode === 'diff') {
  const now = JSON.parse(await readFile('dist/manifest.json', 'utf8'));
  let old = {};
  try { const r = await fetch(`${base}/manifest.json`, { cache: 'no-store' }); if (r.ok) old = await r.json(); } catch {}
  const first = Object.keys(old).length === 0;
  let urls = Object.keys(now).filter((p) => now[p] !== old[p]);
  // Første gang: start med navsider og landingssider, så de vanligste ordene (rekkefølgen i manifestet).
  if (first) urls.sort((a, b) => (a.startsWith('/ord/') || a.startsWith('/nn/')) - (b.startsWith('/ord/') || b.startsWith('/nn/')));
  urls = urls.slice(0, MAX).map((p) => base + p); // stiene er allerede URL-kodet
  await writeFile('dist/indexnow.json', JSON.stringify(urls));
  console.log(`IndexNow: ${urls.length} nye/endrede adresser${first ? ' (første publisering)' : ''}`);
} else if (mode === 'send') {
  const key = (await readdir('site')).find((f) => /^[0-9a-f]{32}\.txt$/.test(f))?.slice(0, 32);
  let urls = [];
  try { const r = await fetch(`${base}/indexnow.json`, { cache: 'no-store' }); if (r.ok) urls = await r.json(); } catch {}
  if (!key || !urls.length) { console.log('Ingenting å melde'); process.exit(0); }
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key, keyLocation: `${base}/${key}.txt`, urlList: urls }),
  });
  console.log(`IndexNow: ${res.status} for ${urls.length} adresser`);
} else {
  console.log('Bruk: node tools/indexnow.mjs diff|send');
}
