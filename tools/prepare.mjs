// Gjør rådata (data/raw) om til kompakte datasett data/bm.json.gz og data/nn.json.gz som ligger i git.
// Bruk: node tools/prepare.mjs   (etter node tools/fetch-data.mjs)
import { readFile, writeFile } from 'node:fs/promises';
import { gunzipSync, gzipSync } from 'node:zlib';
import { searchKey } from '../site/js/norsk.js';

const SKIP_WC = new Set(['ABBR', 'SYM', 'PFX', 'SFX', 'COMPPFX', 'EXPR', 'PROPN', 'VSTEM', 'UNKN', 'INFM']);
const OK_WORD = /^[a-zæøåéèêóòôüäöàç]+(-[a-zæøåéèêóòôüäöàç]+)*$/;
const MAX_DEFS = 3, MAX_DEF_LEN = 170;

async function freqTable(file, scale) {
  // Latin-1, «  antall ord» per linje. Summerer store/små bokstaver.
  const txt = (await readFile(file)).toString('latin1');
  const m = new Map();
  for (const line of txt.split('\n')) {
    const t = line.trim(); const i = t.indexOf(' ');
    if (i < 0) continue;
    const w = t.slice(i + 1).toLowerCase(); const n = Number(t.slice(0, i)) * scale;
    m.set(w, (m.get(w) || 0) + n);
  }
  return m;
}

function renderItems(content, items, concepts) {
  let i = 0;
  return (content || '').replace(/\$/g, () => {
    const it = items?.[i++]; if (!it) return '';
    if (it.type_ === 'article_ref') return it.word_form || it.lemmas?.[0]?.lemma || '';
    if (it.type_ === 'entity') return concepts[it.id]?.expansion ?? it.id;
    if (it.type_ === 'fraction') return `${it.numerator}/${it.denominator}`;
    return it.text ?? it.lemmas?.[0]?.lemma ?? it.id ?? '';
  }).replace(/\s+/g, ' ').trim();
}

function senses(body, concepts) {
  const out = [];
  const walk = (node) => {
    if (!node || out.length >= MAX_DEFS) return;
    const els = node.elements || [];
    const ex = els.filter((e) => e.type_ === 'explanation').map((e) => renderItems(e.content, e.items, concepts)).filter(Boolean);
    if (ex.length) {
      let s = ex.join('; ');
      if (s.length > MAX_DEF_LEN) s = s.slice(0, MAX_DEF_LEN).replace(/\s+\S*$/, '') + ' …';
      if (!out.includes(s)) out.push(s);
    }
    for (const e of els) if (e.type_ === 'definition') walk(e);
  };
  for (const d of body?.definitions || []) walk(d);
  return out;
}

async function prepare(dict, freqFile, scale) {
  console.log(`[${dict}] leser …`);
  const articles = JSON.parse(gunzipSync(await readFile(`data/raw/${dict}-article.json.gz`)));
  const concepts = JSON.parse(await readFile(`data/raw/${dict}-concepts.json`, 'utf8')).concepts;
  const freq = await freqTable(freqFile, scale);
  const words = new Map(); // lemma → { w, e: [] }
  for (const art of Object.values(articles)) {
    const defs = senses(art.body, concepts);
    for (const l of art.lemmas || []) {
      const w = l.lemma;
      if (!w || !OK_WORD.test(w)) continue;
      const pars = (l.paradigm_info || []).filter((p) => p.to == null && Array.isArray(p.tags));
      const wc = pars[0]?.tags?.[0];
      if (!wc || SKIP_WC.has(wc)) continue;
      const p = pars.map((pp) => ({
        t: pp.tags.slice(1),
        f: (pp.inflection || []).filter((x) => x.word_form).map((x) => [x.tags.join(' '), x.word_form]),
      }));
      if (!words.has(w)) words.set(w, { w, e: [] });
      words.get(w).e.push({ a: art.article_id, h: l.hgno || 0, c: wc, p, d: defs });
    }
  }
  // Vanlighet = treff på grunnformen + treff på bøyde former som bare hører til dette ordet
  // (slik at «for» ikke teller for verbet «fare», og «var» ikke for «vare»).
  const formsOf = (rec) => {
    const s = new Set();
    for (const e of rec.e) for (const p of e.p) for (const [, f] of p.f) s.add(f.toLowerCase());
    s.delete(rec.w.toLowerCase());
    return s;
  };
  const owners = new Map();
  for (const rec of words.values()) for (const f of formsOf(rec)) owners.set(f, (owners.get(f) || 0) + 1);
  const lemmaSet = new Set([...words.keys()].map((w) => w.toLowerCase()));
  const list = [];
  for (const rec of words.values()) {
    let f = freq.get(rec.w.toLowerCase()) || 0;
    for (const x of formsOf(rec)) if (owners.get(x) === 1 && !lemmaSet.has(x)) f += freq.get(x) || 0;
    rec.e.sort((a, b) => a.h - b.h);
    list.push([rec.w, Math.round(f), rec.e]);
  }
  list.sort((a, b) => b[1] - a[1] || searchKey(a[0]).localeCompare(searchKey(b[0]), 'nb'));
  const json = JSON.stringify({ dict, prepared: new Date().toISOString().slice(0, 10), words: list });
  const gz = gzipSync(json, { level: 9 });
  await writeFile(`data/${dict}.json.gz`, gz);
  const withFreq = list.filter((x) => x[1] > 0).length;
  console.log(`[${dict}] ${list.length} ord (${withFreq} med frekvens), ${(gz.length / 1e6).toFixed(1)} MB`);
}

// Bokmålskorpuset har ca. 1175 mill. ord, nynorskkorpuset ca. 60 mill. Skalerer nynorsk til samme nivå.
await prepare('bm', 'data/raw/x/1gram_nob_f1_freq.frk', 1);
await prepare('nn', 'data/raw/x/1gram_nno_f1_f.frk', 1175 / 60);
