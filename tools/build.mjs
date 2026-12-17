// Bygger hele nettstedet til dist/ (eller $OUT) fra data/bm.json.gz og data/nn.json.gz.
import { readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { searchKey, rhymeKey, tailNorm, syllables } from '../site/js/norsk.js';
import { esc, entryHTML, factsHTML, wordLinks, dotsFromZ, summary, SHOW_SLOTS } from '../site/js/render.js';
import { PAGES } from './pages.mjs';
import { FEIL_GRUPPER, BEGGE, ULIKE } from './skrivemate.mjs';
import { checkSpelling } from './sjekk-skrivemate.mjs';

const OUT = process.env.OUT || 'dist';
const DOMAIN = process.env.SITE_DOMAIN || 'neimenhalao.github.io';
const BP = process.env.SITE_DOMAIN ? '' : (process.env.BASE_PATH ?? '/finnord');
const BASE = `https://${DOMAIN}${BP}`;
const NOINDEX = process.env.NOINDEX === '1';
const GOAT = process.env.GOATCOUNTER || '';
const STATIC_MIN = { bm: 1000, nn: 5000 }; // minste antall korpustreff for egen, indekserbar ordside
// Tynne ordsider (forslag 17.12 i DRIFT.md, «Fall i Google 13.12»). AV. Slås på med THIN_NOINDEX=1 (repo-variabel i workflow).
// Når på: noindex og ute av sitemap for ordsider som ikke oppfyller reglene i thinWord(). Siden finnes fortsatt og lenkes som før.
const THIN_NOINDEX = process.env.THIN_NOINDEX === '1';
const THIN_MIN = 20000; // korpustreff: ordsider over dette beholdes
const THIN_KEEP_FILE = 'data/behold-ord.txt'; // én sti per linje (/ord/x/ eller /nn/ord/x/), f.eks. sider med klikk i Search Console
const VERSION = createHash('md5').update(String(Date.now())).digest('hex').slice(0, 8);
const LETTERS = 'abcdefghijklmnopqrstuvwxyzæøå'.split('');
const CONTENT = new Set(['NOUN', 'VERB', 'ADJ']);
const SUFFIXY = new Set(['het', 'heit', 'skap', 'dom', 'lig', 'leg', 'else', 'ing', 'ning', 'isk', 'inne', 'ene', 'ende', 'sel', 'nad', 'er', 'en', 'et', 'el', 'e', 'a', 'ar', 'ig']);
const WCL = { NOUN: 's', VERB: 'v', ADJ: 'a', ADV: 'd', INTJ: 'i' };

const t0 = Date.now();
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp('site', OUT, { recursive: true });

const pages = []; // { path, html, noindex }
const u = (p) => BP + p;
const enc = (w) => encodeURIComponent(w);
const wordPath = (d, w) => `${d === 'nn' ? '/nn' : ''}/ord/${enc(w)}/`;
const fileFor = (p) => path.join(OUT, decodeURIComponent(p), p.endsWith('/') ? 'index.html' : '');

// ---------- data ----------
const D = {}, RAW = {};
for (const dict of ['bm', 'nn']) RAW[dict] = JSON.parse(gunzipSync(await readFile(`data/${dict}.json.gz`)));
// Skrivemåte-svarene må stemme med ordboka (alle bøyde former). Stopper bygget hvis nye data gjør et svar galt.
const spellErrors = checkSpelling({ bm: RAW.bm.words, nn: RAW.nn.words }, STATIC_MIN);
if (spellErrors.length) { console.error(spellErrors.join('\n')); process.exit(1); }
for (const dict of ['bm', 'nn']) {
  const raw = RAW[dict];
  const recs = [];
  for (const [w, f, entries] of raw.words) {
    const k = searchKey(w);
    if (k.length < 2 || !/^[a-zæøå]+$/.test(k)) continue;
    for (const e of entries) for (const p of e.p) p.f = p.f.filter(([t]) => SHOW_SLOTS.has(t));
    const c = entries[0].c;
    recs.push({ w, k, f, z: Math.min(99, Math.round(Math.log10(f + 1) * 10)), c, l: WCL[c] || 'p', e: entries, s: f >= STATIC_MIN[dict] });
  }
  const byKey = new Map();
  for (const r of recs) if (!byKey.has(r.k)) byKey.set(r.k, r);
  const byWord = new Map(recs.map((r) => [r.w, r]));
  D[dict] = { dict, recs, byKey, byWord, prepared: raw.prepared };
}
console.log(`data: bm ${D.bm.recs.length}, nn ${D.nn.recs.length} ord (${Date.now() - t0} ms)`);

// ---------- rim ----------
function compoundTail(r, byKey) {
  const k = r.k;
  for (let i = 3; i <= k.length - 2; i++) {
    const Y = k.slice(i); const X = k.slice(0, i);
    const y = byKey.get(Y);
    if (!y || !CONTENT.has(y.c) || SUFFIXY.has(Y)) continue;
    const x = byKey.get(X);
    if (x && CONTENT.has(x.c) && X.length >= 4) return Y;
    if (/[se]$/.test(X)) { const x2 = byKey.get(X.slice(0, -1)); if (x2 && CONTENT.has(x2.c) && X.length >= 4) return Y; }
  }
  return null;
}
// To rimnøkler per ord: pk = etter uttale (NB Uttale, CC0), sk = etter stavemåte (regler i norsk.js).
// Rim = samme pk, pluss ord uten uttale som har samme sk. Ord uten pk rimer etter stavemåte.
const UTTALE = JSON.parse(gunzipSync(await readFile('data/uttale.json.gz')));
const add = (m, k, r) => { if (!m.has(k)) m.set(k, []); m.get(k).push(r); };
for (const d of Object.values(D)) {
  d.pg = new Map(); d.sg = new Map();
  const U = UTTALE[d.dict] || {};
  d.recs.forEach((r, i) => { r.i = i; });
  for (const r of d.recs) {
    let key = rhymeKey(r.w);
    const tail = compoundTail(r, d.byKey);
    if (tail) { const tk = rhymeKey(tail); if (tk.length < key.length) key = tk; }
    r.sk = key;
    r.pk = U[r.w] || (tail && U[d.byKey.get(tail)?.w]) || '';
    add(d.sg, r.sk, r);
    if (r.pk) add(d.pg, r.pk, r);
  }
}
const lastPhon = (pk) => pk.split(' ').pop();
// Sammensatt = slutter på hele ordet og har et forledd med vokal («romjul», men ikke «skjul»).
const isCompoundOf = (x, k) => x.length > k.length && x.endsWith(k) && /[aeiouyæøå]/.test(x.slice(0, x.length - k.length));
function rhymeCands(d, r) {
  if (!r.pk) return d.sg.get(r.sk) || [];
  const a = d.pg.get(r.pk) || [];
  const b = (d.sg.get(r.sk) || []).filter((x) => !x.pk);
  if (!b.length) return a;
  return [...a, ...b].sort((x, y) => x.i - y.i);
}
function rhymesOf(d, r, limit = Infinity) {
  const pure = [], comp = [];
  for (const x of rhymeCands(d, r)) {
    if (x === r || x.k === r.k) continue;
    if (isCompoundOf(x.k, r.k)) { if (comp.length < limit) comp.push(x); } else pure.push(x);
    if (pure.length >= limit && comp.length >= limit) break;
  }
  return { pure, comp };
}

// rimsider for vanlige ord med mange rim
const RIM_PAGES = new Set();
{
  const cand = [];
  for (const r of D.bm.recs) {
    if (!CONTENT.has(r.c) || r.k.length < 2) continue;
    const { pure } = rhymesOf(D.bm, r, 40);
    if (pure.length >= 8 && pure.filter((x) => x.z >= 25).length >= 4) cand.push(r);
    if (cand.length >= 700) break;
  }
  for (const w of PAGES.mustRhyme) { const r = D.bm.byWord.get(w); if (r && !cand.includes(r)) cand.push(r); }
  for (const t of PAGES.rimThemes) for (const [, ws] of t.groups) for (const w of ws) {
    const r = D.bm.byWord.get(w);
    if (r && !cand.includes(r) && rhymesOf(D.bm, r, 3).pure.length >= 3) cand.push(r);
  }
  for (const r of cand) RIM_PAGES.add(r.w);
}
// ord → temasider de står på (for «se også»-lenker fra rimsidene)
const THEME_OF = new Map();
for (const t of PAGES.rimThemes) for (const [, ws] of t.groups) for (const w of ws) {
  if (!RIM_PAGES.has(w)) continue;
  const a = THEME_OF.get(w) || []; if (!a.includes(t)) a.push(t); THEME_OF.set(w, a);
}
const themePath = (t) => `/rim-til/${t.slug}/`;

// ---------- prefiks/suffiks-oppslag for ordsider ----------
for (const d of Object.values(D)) {
  const staticKeys = new Set(d.recs.filter((r) => r.s).map((r) => r.k));
  d.starts = new Map(); d.ends = new Map();
  for (const r of d.recs) {
    for (let i = 3; i < r.k.length; i++) {
      const pre = r.k.slice(0, i), suf = r.k.slice(r.k.length - i);
      if (staticKeys.has(pre)) { const a = d.starts.get(pre) || []; if (a.length < 30) { a.push(r); d.starts.set(pre, a); } }
      if (staticKeys.has(suf)) { const a = d.ends.get(suf) || []; if (a.length < 30) { a.push(r); d.ends.set(suf, a); } }
    }
  }
  // anagrammer
  d.ana = new Map();
  for (const r of d.recs) { const s = [...r.k].sort().join(''); const a = d.ana.get(s) || []; a.push(r); d.ana.set(s, a); }
}

// ---------- indeksfiler for søket ----------
const pad = (z) => String(z).padStart(2, '0');
const line = (r) => `${r.w}\t${pad(r.z)}${r.s ? r.l.toUpperCase() : r.l}`;
const lenBucket = (n) => Math.min(n, 25);
for (const d of Object.values(D)) {
  const dir = path.join(OUT, 'idx', d.dict);
  await mkdir(dir, { recursive: true });
  const byLen = new Map(), forms = new Map();
  for (const r of d.recs) {
    const b = lenBucket(r.k.length);
    if (!byLen.has(b)) byLen.set(b, []);
    byLen.get(b).push(line(r));
  }
  const seen = new Set(d.recs.map((r) => r.k));
  for (const r of d.recs) for (const e of r.e) for (const p of e.p) for (const [, f] of p.f) {
    const k = searchKey(f);
    if (seen.has(k) || k.length < 2 || !/^[a-zæøå]+$/.test(k)) continue;
    seen.add(k);
    const b = lenBucket(k.length);
    if (!forms.has(b)) forms.set(b, []);
    forms.get(b).push(`${f}\t${pad(r.z)}\t${r.w}`);
  }
  for (let n = 2; n <= 25; n++) {
    await writeFile(path.join(dir, `${n}.txt`), (byLen.get(n) || []).join('\n'));
    await writeFile(path.join(dir, `f${n}.txt`), (forms.get(n) || []).join('\n'));
  }
  // rimfiler: s-<siste bokstav>.txt (alle ord, med begge nøkler) og p-<siste fonem>.txt (ord med uttale)
  const rdir = path.join(OUT, 'rim-idx', d.dict);
  await mkdir(rdir, { recursive: true });
  const sb = new Map(), pb = new Map();
  for (const r of d.recs) {
    add(sb, tailNorm(r.k).slice(-1), `${line(r)}\t${r.sk}\t${r.pk}`);
    if (r.pk) add(pb, lastPhon(r.pk), `${line(r)}\t${r.pk}`);
  }
  for (const [b, lines] of sb) await writeFile(path.join(rdir, `s-${b}.txt`), lines.join('\n'));
  for (const [b, lines] of pb) await writeFile(path.join(rdir, `p-${b}.txt`), lines.join('\n'));
  // orddata for /vis/ (dynamisk ordside) per to første bokstaver
  const wdir = path.join(OUT, 'w', d.dict);
  await mkdir(wdir, { recursive: true });
  const shards = new Map();
  const other = d.dict === 'bm' ? D.nn : D.bm;
  for (const r of d.recs) {
    const p = r.k.slice(0, 2);
    if (!shards.has(p)) shards.set(p, {});
    const o = other.byWord.get(r.w);
    shards.get(p)[r.w] = { z: r.z, s: r.s ? 1 : 0, o: o ? (o.s ? 2 : 1) : 0, e: r.e };
  }
  for (const [p, obj] of shards) await writeFile(path.join(wdir, `${p}.json`), JSON.stringify(obj));
}
console.log(`indekser skrevet (${Date.now() - t0} ms)`);

// ---------- maler ----------
const urlFor = (d) => (r) => r.s ? u(wordPath(d, r.w)) : u(`/vis/?d=${d}&w=${enc(r.w)}`);

function layout({ title, description, canonical, body, noindex = false, jsonld = null, wide = false, scripts = '' }) {
  const robots = noindex || NOINDEX;
  const ld = jsonld ? (Array.isArray(jsonld) ? jsonld : [jsonld]).map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n') : '';
  return `<!doctype html>
<html lang="nb" data-base="${BP}" data-v="${VERSION}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${BASE}${canonical}">
${robots ? '<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="#14213d">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Finnord">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${BASE}${canonical}">
<meta property="og:image" content="${BASE}/og.png">
<meta property="og:locale" content="nb_NO">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${u('/favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${u('/icon-180.png')}">
<link rel="manifest" href="${u('/manifest.webmanifest')}">
<link rel="stylesheet" href="${u('/css/style.css')}?v=${VERSION}">
${ld}
${GOAT ? `<script data-goatcounter="https://${GOAT}.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>` : ''}
</head>
<body>
<a class="skip" href="#main">Hopp til innholdet</a>
<header class="top"><div class="wrap">
<a class="logo" href="${u('/')}" aria-label="Finnord – til forsiden"><span class="tiles" aria-hidden="true"><i>F</i><i>I</i><i>N</i><i>N</i><i class="y">O</i><i class="y">R</i><i class="y">D</i></span></a>
<nav aria-label="Hovedmeny"><a href="${u('/')}">Ordsøk</a><a href="${u('/rim/')}">Rim</a><a href="${u('/oversikt/')}">Oversikt</a><a href="${u('/om/')}">Om</a></nav>
</div></header>
<main id="main" class="wrap${wide ? ' wide' : ''}">
${body}
</main>
<footer class="foot"><div class="wrap">
<p><b>Finnord</b> – raske ordlister for kryssord, rim og ordspill på bokmål og nynorsk.</p>
<p class="credit">Ord og bøyning: <a href="https://www.nb.no/sprakbanken/ressurskatalog/oai-nb-no-sbr-5/">Norsk ordbank</a> (Språkbanken) via Bokmålsordboka og Nynorskordboka (UiB og Språkrådet, <a href="https://ordbokene.no">ordbøkene.no</a>), <a href="https://creativecommons.org/licenses/by/4.0/deed.no" rel="license">CC BY 4.0</a>. Vanlighet: N-gram fra Språkbanken (CC0). Rim: <a href="https://www.nb.no/sprakbanken/ressurskatalog/oai-nb-no-sbr-79/">NB Uttale</a> fra Språkbanken (CC0). Vi har forkortet forklaringene og laget ordlistene selv.</p>
<p><a href="${u('/om/')}">Om Finnord</a> · <a href="${u('/personvern/')}">Personvern</a> · <a href="${u('/oversikt/')}">Alle ordlister</a></p>
</div></footer>
<script type="module" src="${u('/js/app.js')}?v=${VERSION}"></script>
${scripts}
</body>
</html>`;
}

const MODES = [
  ['starter', 'Starter på'], ['slutter', 'Slutter på'], ['inneholder', 'Inneholder'],
  ['monster', 'Mønster'], ['bokstaver', 'Av bokstavene'], ['rim', 'Rim'],
];
function searchForm({ m = 'starter', q = '', n = '', autorun = false, label = 'Søk etter ord' } = {}) {
  return `<form id="sok" class="search" role="search" data-m="${m}" data-q="${esc(q)}" data-n="${n}"${autorun ? ' data-autorun="1"' : ''} autocomplete="off">
<label for="q" class="vh">${esc(label)}</label>
<div class="qrow"><input id="q" name="q" type="search" value="${esc(q)}" placeholder="Skriv bokstaver, f.eks. ${m === 'rim' ? 'dag' : m === 'monster' ? '??k?e' : 'sk'}" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search" maxlength="40"><button type="submit" class="go" aria-label="Søk">Søk</button></div>
<fieldset class="modes"><legend class="vh">Søketype</legend>
${MODES.map(([v, t]) => `<label><input type="radio" name="m" value="${v}"${v === m ? ' checked' : ''}><span>${t}</span></label>`).join('')}
</fieldset>
<p class="hint" id="hint"></p>
<details class="filters"><summary>Filtre og innstillinger</summary>
<div class="frow">
<label>Lengde <select name="n" id="n"><option value="">Alle</option>${Array.from({ length: 19 }, (_, i) => i + 2).map((x) => `<option value="${x}"${String(x) === String(n) ? ' selected' : ''}>${x} bokstaver</option>`).join('')}</select></label>
<label>Ordklasse <select name="wc" id="wc"><option value="">Alle</option><option value="s">Substantiv</option><option value="v">Verb</option><option value="a">Adjektiv</option><option value="d">Adverb</option></select></label>
<label>Sortering <select name="o" id="o"><option value="">Vanligst først</option><option value="a">Alfabetisk</option></select></label>
</div>
<div class="frow">
<span class="seg" role="radiogroup" aria-label="Skriftspråk"><label><input type="radio" name="d" value="bm" checked><span>Bokmål</span></label><label><input type="radio" name="d" value="nn"><span>Nynorsk</span></label></span>
<label class="chk"><input type="checkbox" name="bf" id="bf"> Ta med bøyde former (dager, gikk …)</label>
</div>
</details>
</form>
<div id="resultat" class="results" aria-live="polite"></div>`;
}

const crumbs = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: BASE + p })),
});
const crumbHTML = (items) => `<nav class="crumbs" aria-label="Brødsmuler">${items.map(([n, p], i) => i < items.length - 1 ? `<a href="${u(p)}">${esc(n)}</a>` : `<span>${esc(n)}</span>`).join(' <span aria-hidden="true">›</span> ')}</nav>`;

function groupedLists(recs, { groupBy, label, perGroup = 40, dict = 'bm' }) {
  const groups = new Map();
  for (const r of recs) { const g = groupBy(r); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(r); }
  const keys = [...groups.keys()].sort((a, b) => (typeof a === 'number' ? a - b : String(a).localeCompare(String(b), 'nb')));
  return keys.map((g) => {
    const all = groups.get(g); const shown = all.slice(0, perGroup);
    return `<section class="group"><h3>${esc(label(g))} <span class="cnt">${all.length.toLocaleString('nb-NO')}</span></h3>${wordLinks(shown, urlFor(dict))}${all.length > perGroup ? `<p class="more">+ ${(all.length - perGroup).toLocaleString('nb-NO')} til i søket over</p>` : ''}</section>`;
  }).join('\n');
}

// ---------- ordsider ----------
// Tittel og beskrivelse som gir svaret rett i søkeresultatet (Search Console 2026-12: nesten alle visninger
// er ordsider der folk søker på selve ordet, «X betydning» eller bøyning). Tittel maks ca. 60 tegn.
const MAX_TITLE = 60;
const fitTitle = (cands) => cands.find((t) => t.length <= MAX_TITLE) || cands[cands.length - 1];
function clip(s, max = 155) {
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:.–-]+$/, '') + '…';
}
function wordMeta(r, entry, sum, def, dict, spell) {
  const w = r.w; const nn = dict === 'nn';
  const n = searchKey(w).length;
  const len = `${n} bokstaver`;
  const parts = sum ? sum.split(' – ') : [];
  let title;
  if (entry.c === 'VERB' && parts.length >= 3) {
    const forms = parts.slice(2).join(', '); // «bygde, har bygd»
    title = nn
      ? fitTitle([`${w}: ${forms} – bøying og tyding | Finnord`, `${w}: ${forms} – bøying og tyding`, `${w}: ${forms} | Finnord`, `${w} på nynorsk – bøying | Finnord`])
      : fitTitle([`${w}: ${forms} – bøyning og betydning | Finnord`, `${w}: ${forms} – bøyning og betydning`, `${w}: ${forms} – bøyning`, `${w}: ${forms} | Finnord`, `${w} – bøyning og betydning | Finnord`]);
  } else {
    title = nn
      ? fitTitle([`Kva tyder ${w}? Tyding, bøying og rim | Finnord`, `Kva tyder ${w}? Tyding og bøying | Finnord`, `Kva tyder ${w}? Tyding og bøying`, `${w} – tyding | Finnord`])
      : fitTitle([`Hva betyr ${w}? Betydning, bøyning og rim | Finnord`, `Hva betyr ${w}? Betydning og bøyning | Finnord`, `Hva betyr ${w}? Betydning og bøyning`, `${w} – betydning | Finnord`]);
  }
  const d0 = def ? def.trim().replace(/[.;:,\s]+$/, '') : '';
  const meaning = d0 ? (nn ? `${w} tyder: ${d0}.` : `${w} betyr: ${d0}.`) : '';
  const infl = sum ? `${nn ? 'Bøying' : 'Bøyning'}: ${sum}.` : '';
  const extra = nn ? `${len}, nynorsk. Rim og liknande ord.` : `${len}. Rim og lignende ord.`;
  const desc = entry.c === 'VERB'
    ? [infl, meaning, extra].filter(Boolean).join(' ')
    : [meaning, infl, extra].filter(Boolean).join(' ');
  if (spell?.t) {
    // Svaret først. Slutten (antall bokstaver, rim) er den samme som på andre ordsider og skal alltid få plass.
    const mid = (entry.c === 'VERB' ? [infl, meaning] : [meaning, infl]).filter(Boolean).join(' ');
    const room = 155 - spell.lead.length - extra.length - 2;
    return { title: fitTitle([`${spell.t} | Finnord`, spell.t]), desc: [spell.lead, room > 30 && mid ? clip(mid, room) : '', extra].filter(Boolean).join(' ') };
  }
  return { title, desc: clip(desc || `${w} (${nn ? 'nynorsk' : 'bokmål'}), ${len}.`) };
}

// ---------- skrivemåte ----------
// «snilt eller snillt»: svar øverst på ordsiden. t = spørsmålet som tittel (bare ord folk søker på), lead = starten på beskrivelsen.
const SPELL = new Map(); // «bm:snill» → { html, t, lead }
const SPELL_PAGE = '/skrivefeil/';
const cap = (x) => x[0].toUpperCase() + x.slice(1);
const listOr = (a) => a.map((x) => `«${x}»`).join(' eller ');
{
  const box = (svar, text, nn) => `<section class="skriv" aria-label="${nn ? 'Rett skrivemåte' : 'Riktig skrivemåte'}"><p class="svar">${svar}</p><p>${text} <a href="${u(SPELL_PAGE)}">${nn ? 'Fleire vanlege skrivefeil (bokmål)' : 'Flere vanlige skrivefeil'}</a></p></section>`;
  for (const g of FEIL_GRUPPER) for (const [w, right, wrong, o = {}] of g.par) {
    SPELL.set(`bm:${w}`, {
      html: box(`Riktig skrivemåte: <b>${esc(right)}</b>`, `Skriv «${esc(right)}», ikke ${esc(listOr(wrong))}.${right !== w ? ` «${esc(cap(right))}» er en form av «${esc(w)}».` : ''}`),
      t: o.s && `${cap(right)} eller ${wrong[0]}? Riktig skrivemåte`, lead: o.s && `Riktig skrivemåte er ${right}, ikke ${wrong.join(' eller ')}.`,
    });
    for (const x of o.nn || []) SPELL.set(`nn:${x}`, {
      html: box(`Rett skrivemåte: <b>${esc(right)}</b>`, `Skriv «${esc(right)}», ikkje ${esc(listOr(wrong))}. Det gjeld både nynorsk og bokmål.`, true),
      t: o.s && `${cap(right)} eller ${wrong[0]} på nynorsk? Rett skrivemåte`, lead: o.s && `Rett skrivemåte er ${right}, ikkje ${wrong.join(' eller ')}.`,
    });
  }
  for (const [ws, forms, o = {}] of BEGGE) for (const w of ws) {
    const fs = forms.includes(w) ? [w, ...forms.filter((f) => f !== w)] : forms;
    SPELL.set(`bm:${w}`, {
      html: box(`Begge er riktige: <b>${esc(fs[0])}</b> og <b>${esc(fs[1])}</b>`, 'Begge formene står i Bokmålsordboka. Velg én av dem og bruk den i hele teksten.'),
      t: o.s && `${cap(fs[0])} eller ${fs[1]}? Begge er riktige`, lead: o.s && `Både ${fs[0]} og ${fs[1]} er riktig på bokmål.`,
    });
  }
  for (const [ws, h, text, o = {}] of ULIKE) for (const w of ws) {
    const ask = o.s?.includes(w);
    SPELL.set(`bm:${w}`, { html: box(esc(h), text), t: ask && `${h} Riktig skrivemåte`, lead: ask && text.replace(/<[^>]+>/g, '').split(/(?<=\.) /)[0] });
  }
}

const THIN_KEEP = new Set();
if (THIN_NOINDEX) {
  const txt = await readFile(THIN_KEEP_FILE, 'utf8').catch(() => '');
  for (const l of txt.split(/\r?\n/)) { const s = l.trim().replace(/^https?:\/\/[^/]+/, ''); if (s && !s.startsWith('#')) THIN_KEEP.add(decodeURIComponent(s)); }
}
// true = tynn ordside (skal få noindex når THIN_NOINDEX er på)
function thinWord(d, r, other, spell, rimPage) {
  if (spell) return false; // skrivemåte-svar
  if (THIN_KEEP.has(decodeURIComponent(wordPath(d.dict, r.w)))) return false;
  if (!r.e.some((e) => e.d && e.d.length)) return true; // bare bøyning, ingen betydning
  if (d.dict === 'nn' && other.byWord.get(r.w)?.s) return true; // samme ord har egen bokmålsside
  if (rimPage) return false;
  return r.f < THIN_MIN;
}
let wordPages = 0, thinPages = 0;
for (const d of Object.values(D)) {
  const other = d.dict === 'bm' ? D.nn : D.bm;
  for (const r of d.recs) {
    if (!r.s) continue;
    const p = wordPath(d.dict, r.w);
    const { pure, comp } = rhymesOf(d, r, 30);
    const starts = (d.starts.get(r.k) || []).filter((x) => x !== r).slice(0, 24);
    const ends = (d.ends.get(r.k) || []).filter((x) => x !== r).slice(0, 24);
    const ana = (d.ana.get([...r.k].sort().join('')) || []).filter((x) => x !== r).slice(0, 12);
    const o = other.byWord.get(r.w);
    const lang = d.dict === 'nn' ? 'nynorsk' : 'bokmål';
    const first = r.e[0];
    const spell = SPELL.get(`${d.dict}:${r.w}`);
    const sum = summary(first, d.dict);
    const def = first.d?.[0];
    const rimPage = d.dict === 'bm' && RIM_PAGES.has(r.w);
    const body = `${crumbHTML([['Forsiden', '/'], [`Ord på ${r.w[0].toUpperCase()}`, `/starter-pa/${enc(r.k[0])}/`], [r.w, p]])}
<h1 class="word">${esc(r.w)}</h1>
${spell ? `${spell.html}\n` : ''}${factsHTML(r.w, r.z, dotsFromZ(r.z), d.dict)}
${r.e.map((e, i) => entryHTML(e, d.dict, r.w, r.e.length > 1 ? i + 1 : 0)).join('\n')}
${pure.length ? `<section class="rel"><h2>Rim på ${esc(r.w)}</h2>${wordLinks(pure.slice(0, 30), urlFor(d.dict))}<p class="more"><a href="${rimPage ? u(`/rim/${enc(r.w)}/`) : u(`/?m=rim&q=${enc(r.w)}${d.dict === 'nn' ? '&d=nn' : ''}`)}">Alle rim på «${esc(r.w)}» →</a></p></section>` : ''}
${ends.length ? `<section class="rel"><h2>Ord som slutter på «${esc(r.w)}»</h2>${wordLinks(ends, urlFor(d.dict))}</section>` : ''}
${starts.length ? `<section class="rel"><h2>Ord som starter på «${esc(r.w)}»</h2>${wordLinks(starts, urlFor(d.dict))}</section>` : ''}
${ana.length ? `<section class="rel"><h2>Ord med de samme bokstavene</h2>${wordLinks(ana, urlFor(d.dict))}</section>` : ''}
${o ? `<p class="other">Se også <a href="${o.s ? u(wordPath(other.dict, o.w)) : u(`/vis/?d=${other.dict}&w=${enc(o.w)}`)}">${esc(o.w)} på ${other.dict === 'nn' ? 'nynorsk' : 'bokmål'}</a>.</p>` : ''}
<p class="tools">Finn flere ord: <a href="${u(`/?m=starter&q=${enc(r.k)}`)}">starter på ${esc(r.k)}</a> · <a href="${u(`/?m=slutter&q=${enc(r.k)}`)}">slutter på ${esc(r.k)}</a> · <a href="${u(`/?m=bokstaver&q=${enc(r.k)}`)}">ord av bokstavene</a></p>`;
    const { title, desc } = wordMeta(r, first, sum, def, d.dict, spell);
    const thin = THIN_NOINDEX && thinWord(d, r, other, spell, rimPage);
    if (thin) thinPages++;
    pages.push({
      path: p,
      noindex: thin,
      html: layout({
        title,
        description: desc,
        canonical: p, body, noindex: thin,
        jsonld: [crumbs([['Forsiden', '/'], [r.w, p]]), { '@context': 'https://schema.org', '@type': 'DefinedTerm', name: r.w, description: def || sum || r.w, inLanguage: d.dict === 'nn' ? 'nn' : 'nb', inDefinedTermSet: { '@type': 'DefinedTermSet', name: d.dict === 'nn' ? 'Nynorskordboka' : 'Bokmålsordboka', url: 'https://ordbokene.no' } }],
      }),
    });
    wordPages++;
  }
}

// ---------- landingssider ----------
const bm = D.bm;
const lenLabel = (n) => `${n} bokstaver`;
const firstLetterLabel = (c) => c.toUpperCase();
const hub = { start: [], end: [], inc: [], len: [], rim: [] };

function landing({ p, title, h1, intro, desc, recs, groupBy, label, perGroup, form, extra = '', crumb }) {
  const body = `${crumbHTML([['Forsiden', '/'], ...(crumb ? [crumb] : []), [h1, p]])}
<h1>${esc(h1)}</h1>
<p class="lead">${intro}</p>
${searchForm(form)}
<h2 class="listh">${recs.length.toLocaleString('nb-NO')} ord – de vanligste først</h2>
${groupedLists(recs, { groupBy, label, perGroup })}
${extra}`;
  pages.push({
    path: p, html: layout({
      title, description: desc, canonical: p, body, wide: true,
      jsonld: crumbs([['Forsiden', '/'], ...(crumb ? [crumb] : []), [h1, p]]),
    }),
  });
}

const N = (n) => n.toLocaleString('nb-NO');
for (const c of LETTERS) {
  const recs = bm.recs.filter((r) => r.k.startsWith(c));
  if (!recs.length) continue;
  const C = c.toUpperCase();
  const note = PAGES.startNotes[c] ? ` ${PAGES.startNotes[c]}` : '';
  landing({
    p: `/starter-pa/${enc(c)}/`, title: `Ord som starter på ${C} – ${N(recs.length)} ord | Finnord`, h1: `Ord som starter på ${C}`,
    desc: `Liste over ${N(recs.length)} norske ord som starter på ${C}, sortert etter lengde og hvor vanlige de er. Med bøyning, rim og kryssordsøk.`,
    intro: `Her er norske ord som starter på ${C}, sortert etter lengde. De vanligste ordene står først i hver gruppe.${note} Bruk søket for å se alle ordene eller velge lengde.`,
    recs, groupBy: (r) => Math.min(r.k.length, 15), label: (n) => n === 15 ? '15 bokstaver eller flere' : lenLabel(n), perGroup: 36,
    form: { m: 'starter', q: c }, crumb: ['Oversikt', '/oversikt/'],
  });
  hub.start.push([C, `/starter-pa/${enc(c)}/`]);
}
for (const s of [...LETTERS, ...PAGES.suffixes.map((x) => x[0])]) {
  const recs = bm.recs.filter((r) => r.k.endsWith(s) && r.k !== s);
  if (recs.length < 10) continue;
  const S = s.length === 1 ? s.toUpperCase() : `-${s}`;
  const note = (PAGES.suffixes.find((x) => x[0] === s) || [])[1] || PAGES.endNotes[s] || '';
  landing({
    p: `/slutter-pa/${enc(s)}/`, title: `Ord som slutter på ${S} – ${N(recs.length)} ord | Finnord`, h1: `Ord som slutter på ${S}`,
    desc: `${N(recs.length)} norske ord som slutter på ${S}, sortert etter lengde og vanlighet. Finn rim, kryssordord og bøyning.`,
    intro: `Her er norske ord som slutter på ${S}, sortert etter lengde. De vanligste ordene står først.${note ? ` ${note}` : ''} Bruk søket for å se alle eller filtrere på lengde og ordklasse.`,
    recs, groupBy: (r) => Math.min(r.k.length, 15), label: (n) => n === 15 ? '15 bokstaver eller flere' : lenLabel(n), perGroup: 36,
    form: { m: 'slutter', q: s }, crumb: ['Oversikt', '/oversikt/'],
  });
  hub.end.push([S, `/slutter-pa/${enc(s)}/`]);
}
for (const [c, note] of PAGES.contains) {
  const recs = bm.recs.filter((r) => r.k.includes(c));
  const C = c.toUpperCase();
  landing({
    p: `/inneholder/${enc(c)}/`, title: `Ord med ${C} – ${N(recs.length)} norske ord som inneholder ${C} | Finnord`, h1: `Ord med ${C}`,
    desc: `${N(recs.length)} norske ord som inneholder bokstaven ${C}, sortert etter lengde og vanlighet. Nyttig i kryssord og ordspill.`,
    intro: `Her er norske ord som inneholder bokstaven ${C}. ${note} De vanligste ordene står først i hver gruppe.`,
    recs, groupBy: (r) => Math.min(r.k.length, 15), label: (n) => n === 15 ? '15 bokstaver eller flere' : lenLabel(n), perGroup: 36,
    form: { m: 'inneholder', q: c }, crumb: ['Oversikt', '/oversikt/'],
  });
  hub.inc.push([`Ord med ${C}`, `/inneholder/${enc(c)}/`]);
}
for (let n = 2; n <= 15; n++) {
  const recs = bm.recs.filter((r) => r.k.length === n);
  landing({
    p: `/bokstaver/${n}/`, title: `Ord på ${n} bokstaver – ${N(recs.length)} norske ord | Finnord`, h1: `Ord på ${n} bokstaver`,
    desc: `${N(recs.length)} norske ord på ${n} bokstaver, ordnet etter forbokstav og vanlighet. Bruk mønstersøk for kryssord, f.eks. ${'?'.repeat(n - 1)}e.`,
    intro: `Her er norske ord med nøyaktig ${n} bokstaver, ordnet etter forbokstav. De vanligste står først. Kjenner du noen av bokstavene, kan du skrive et mønster i søket, for eksempel <code>${'?'.repeat(Math.max(0, n - 2))}${n > 2 ? 'er' : 'e'}</code>, der ? står for en ukjent bokstav.`,
    recs, groupBy: (r) => r.k[0], label: firstLetterLabel, perGroup: n <= 3 ? 80 : 24,
    form: { m: 'monster', q: '?'.repeat(n), n }, crumb: ['Oversikt', '/oversikt/'],
  });
  hub.len.push([`${n} bokstaver`, `/bokstaver/${n}/`]);
}

for (const w of RIM_PAGES) {
  const r = bm.byWord.get(w);
  const { pure, comp } = rhymesOf(bm, r);
  const p = `/rim/${enc(w)}/`;
  const bySyl = groupedLists(pure, { groupBy: (x) => Math.min(syllables(x.w), 4), label: (n) => n === 4 ? '4 stavelser eller flere' : n === 1 ? '1 stavelse' : `${n} stavelser`, perGroup: 60 });
  const extra = comp.length ? `<h2 class="listh">Sammensatte ord som slutter på «${esc(w)}»</h2>${wordLinks(comp.slice(0, 60), urlFor('bm'))}` : '';
  const body = `${crumbHTML([['Forsiden', '/'], ['Rim', '/rim/'], [`Rim på ${w}`, p]])}
<h1>Rim på ${esc(w)}</h1>
<p class="lead">Ord som rimer på «${esc(w)}», sortert etter antall stavelser. De vanligste ordene står først. Rimene bygger på uttalen (østnorsk) fra NB Uttale i Språkbanken. Ord som mangler der, er tatt med etter stavemåten. Les rimet gjerne høyt før du bruker det i et vers.</p>
${searchForm({ m: 'rim', q: w })}
<h2 class="listh">${N(pure.length)} rim på «${esc(w)}»</h2>
${bySyl || '<p>Vi fant ingen rene rim. Prøv søket over.</p>'}
${extra}
<p class="other"><a href="${u(wordPath('bm', w))}">Bøyning og betydning av «${esc(w)}»</a>${(THEME_OF.get(w) || []).map((t) => ` · <a href="${u(themePath(t))}">${esc(t.h1)}</a>`).join('')}</p>`;
  pages.push({
    path: p, html: layout({
      title: fitTitle([`Hva rimer på ${w}? ${N(pure.length)} rim på ${w} | Finnord`, `Hva rimer på ${w}? ${N(pure.length)} rim`, `Rim på ${w} – ${N(pure.length)} rim`]),
      description: clip(`Ord som rimer på ${w}: ${pure.slice(0, 10).map((x) => x.w).join(', ')}${pure.length > 10 ? ` og ${N(pure.length - 10)} til` : ''}. Sortert etter stavelser, de vanligste først.`),
      canonical: p, body, wide: true, jsonld: crumbs([['Forsiden', '/'], ['Rim', '/rim/'], [`Rim på ${w}`, p]]),
    }),
  });
  hub.rim.push([w, p]);
}
const linkList = (items, cls = 'chips') => `<ul class="${cls}">${items.map(([t, p]) => `<li><a href="${u(p)}">${esc(t)}</a></li>`).join('')}</ul>`;
const topRim = [...RIM_PAGES].slice(0, 400).sort((a, b) => a.localeCompare(b, 'nb'));

// temasider: rimord til jul, nyttår, bursdag (ord + de vanligste rimene, lenke til hele rimsiden)
const themeLinks = PAGES.rimThemes.map((t) => [t.h1, themePath(t)]);
for (const t of PAGES.rimThemes) {
  const p = themePath(t);
  const sections = t.groups.map(([h, ws]) => {
    const rows = ws.filter((w) => RIM_PAGES.has(w)).map((w) => {
      const top = rhymesOf(bm, bm.byWord.get(w), 8).pure.slice(0, 8);
      return `<li><a class="tw" href="${u(`/rim/${enc(w)}/`)}">${esc(w)}</a> <span class="tr">${top.map((x) => `<a href="${urlFor('bm')(x)}">${esc(x.w)}</a>`).join(', ')}</span></li>`;
    });
    return rows.length ? `<h2 class="listh">${esc(h)}</h2>\n<ul class="themelist">${rows.join('')}</ul>` : '';
  }).join('\n');
  const others = themeLinks.filter(([, q]) => q !== p);
  const body = `${crumbHTML([['Forsiden', '/'], ['Rim', '/rim/'], [t.h1, p]])}
<h1>${esc(t.h1)}</h1>
<p class="lead">${t.intro}</p>
${searchForm({ m: 'rim', q: '' })}
${sections}
<p class="note">Rimene bygger på uttalen (østnorsk) fra NB Uttale i Språkbanken. Andre dialekter kan rime annerledes, så les rimet høyt før du bruker det.</p>
<h2>Flere rim</h2>${linkList(others)}`;
  pages.push({
    path: p, html: layout({
      title: t.title, description: t.description, canonical: p, body, wide: true,
      jsonld: crumbs([['Forsiden', '/'], ['Rim', '/rim/'], [t.h1, p]]),
    }),
  });
}

// samleside for skrivefeil
{
  const nFeil = FEIL_GRUPPER.reduce((a, g) => a + g.par.length, 0);
  const wl = (w, t = w) => `<a href="${u(wordPath('bm', w))}">${esc(t)}</a>`;
  const title = 'Vanlige skrivefeil – riktig skrivemåte, ord for ord';
  pages.push({
    path: SPELL_PAGE, html: layout({
      title: `${title} | Finnord`, canonical: SPELL_PAGE, wide: true,
      description: `${nFeil} ord mange skriver feil, med riktig skrivemåte: mottatt, snilt, færre, foreløpig og flere. Pluss ord der begge former er riktige, som besto og bestod.`,
      body: `${crumbHTML([['Forsiden', '/'], ['Vanlige skrivefeil', SPELL_PAGE]])}
<h1>Vanlige skrivefeil på norsk</h1>
<p class="lead">Her er ${nFeil} ord som ofte blir skrevet feil på bokmål. Den riktige skrivemåten står først, feilen står med strek over. Trykk på et ord for å se bøyning og betydning.</p>
<ul class="chips"><li><a href="#feil">Riktig og feil</a></li><li><a href="#begge">Begge er riktige</a></li><li><a href="#ulike">Ord som forveksles</a></li></ul>
<div id="feil">
${FEIL_GRUPPER.map((g) => `<h2 class="listh">${esc(g.h)}</h2>
<p>${esc(g.regel)}</p>
<ul class="feil">${[...g.par].sort((a, b) => a[1].localeCompare(b[1], 'nb')).map(([w, right, wrong]) => `<li>${wl(w, right)} <span class="vh">ikke</span> ${wrong.map((x) => `<s>${esc(x)}</s>`).join(', ')}</li>`).join('')}</ul>`).join('\n')}
</div>
<h2 class="listh" id="begge">Begge er riktige</h2>
<p>Disse ordene kan skrives på to måter på bokmål. Velg én av dem og bruk den i hele teksten.</p>
<ul class="feil">${BEGGE.map(([ws, forms]) => `<li>${forms.map((f) => ws.includes(f) ? wl(f) : ws.length === 1 && !ws.some((w) => forms.includes(w)) ? wl(ws[0], f) : esc(f)).join(' eller ')}</li>`).join('')}</ul>
<h2 class="listh" id="ulike">Ord som forveksles</h2>
<dl class="how">${ULIKE.map(([ws, h, text]) => `<dt>${esc(h)}</dt><dd>${text} ${ws.map((w) => wl(w)).join(' · ')}</dd>`).join('')}</dl>
<p class="note">Lista er laget for Finnord. Hvert ord er kontrollert mot Bokmålsordboka og Nynorskordboka: den riktige formen står der, og feilen finnes ikke i noen av dem. Feilstavinger som er et eget ord på bokmål eller nynorsk, er ikke tatt med som feil.</p>`,
      jsonld: crumbs([['Forsiden', '/'], ['Vanlige skrivefeil', SPELL_PAGE]]),
    }),
  });
}

// rim-hub
pages.push({
  path: '/rim/', html: layout({
    title: 'Rimordbok – finn ord som rimer | Finnord', canonical: '/rim/', wide: true,
    description: 'Gratis norsk rimordbok. Skriv et ord og få rim sortert etter stavelser og hvor vanlige ordene er. Til vers, kort, sanger og julegaverim.',
    body: `${crumbHTML([['Forsiden', '/'], ['Rim', '/rim/']])}
<h1>Finn ord som rimer</h1>
<p class="lead">Skriv et ord, så finner vi ord som rimer på det, sortert etter stavelser og hvor vanlige de er. Fint til julegaverim, bursdagsvers, kort og sanger.</p>
${searchForm({ m: 'rim', q: '' })}
<h2 class="listh">Rim til høytider og fester</h2>
${linkList(themeLinks)}
<h2 class="listh">Populære rim</h2>
${linkList(topRim.map((w) => [w, `/rim/${enc(w)}/`]), 'chips small')}
<p class="note">Rimene bygger på uttalen i NB Uttale fra Språkbanken (østnorsk), så «bord» rimer på «stor» og «god» på «tro». Ord som ikke finnes i uttaleleksikonet, er funnet ut fra stavemåten med enkle regler. Andre dialekter kan rime annerledes, så les rimet høyt før du bruker det.</p>`,
  }),
});

// oversikt
pages.push({
  path: '/oversikt/', html: layout({
    title: 'Alle ordlister – starter på, slutter på, lengde og rim | Finnord', canonical: '/oversikt/', wide: true,
    description: 'Oversikt over alle ordlistene på Finnord: ord som starter eller slutter på en bokstav, ord med C, Q, W, X og Z, ord på 2–15 bokstaver og rim.',
    body: `${crumbHTML([['Forsiden', '/'], ['Oversikt', '/oversikt/']])}
<h1>Alle ordlister</h1>
<h2>Ord som starter på</h2>${linkList(hub.start, 'chips letters')}
<h2>Ord som slutter på</h2>${linkList(hub.end, 'chips letters')}
<h2>Ord med sjeldne bokstaver</h2>${linkList(hub.inc)}
<h2>Ord etter lengde</h2>${linkList(hub.len)}
<h2>Skrivemåte</h2>${linkList([['Vanlige skrivefeil', SPELL_PAGE]])}
<h2>Rim til høytider og fester</h2>${linkList(themeLinks)}
<h2>Rim</h2>${linkList(topRim.map((w) => [w, `/rim/${enc(w)}/`]), 'chips small')}`,
  }),
});

// forside
const popular = PAGES.mustRhyme.slice(0, 14).filter((w) => RIM_PAGES.has(w));
pages.push({
  path: '/', html: layout({
    title: 'Finnord – kryssordhjelp, rim og ord som starter eller slutter på …',
    description: 'Finn norske ord raskt: ord som starter på, slutter på eller inneholder bokstaver, kryssordmønster (??k?e), ord av bokstavene og rim. Bokmål og nynorsk, med bøyning.',
    canonical: '/', wide: true,
    jsonld: [
      { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Finnord', url: BASE + '/', inLanguage: 'nb', potentialAction: { '@type': 'SearchAction', target: `${BASE}/?m=starter&q={search_term_string}`, 'query-input': 'required name=search_term_string' } },
      { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Finnord', url: BASE + '/', applicationCategory: 'ReferenceApplication', operatingSystem: 'Alle', inLanguage: 'nb', offers: { '@type': 'Offer', price: '0', priceCurrency: 'NOK' } },
    ],
    body: `<h1 class="home">Finn ord – raskt</h1>
<p class="lead">Kryssordhjelp, rim og ordlister på bokmål og nynorsk. Skriv bokstavene du har, og velg hva du leter etter.</p>
${searchForm({ m: 'starter', q: '', autorun: true })}
<section class="hubs" id="hubs">
<h2>Ord som starter på</h2>${linkList(hub.start, 'chips letters')}
<h2>Ord som slutter på</h2>${linkList(hub.end.filter(([t]) => t.startsWith('-')), 'chips')}
<h2>Ord på … bokstaver</h2>${linkList(hub.len.map(([t, p]) => [t.replace(' bokstaver', ''), p]), 'chips letters')}
<h2>Ord med sjeldne bokstaver</h2>${linkList(hub.inc)}
<h2>Populære rim</h2>${linkList([...themeLinks, ...popular.map((w) => [`rim på ${w}`, `/rim/${enc(w)}/`])])}
<h2>Skrivemåte</h2>${linkList([['Vanlige skrivefeil', SPELL_PAGE]])}
<h2>Slik bruker du Finnord</h2>
<dl class="how">
<dt>Kryssord</dt><dd>Velg <b>Mønster</b> og skriv ? for bokstaver du ikke vet: <code>??k?e</code> gir ord på fem bokstaver med k som tredje og e som femte bokstav. * står for flere bokstaver: <code>sol*</code>.</dd>
<dt>Ord av bokstavene</dt><dd>Skriv bokstavene du har, for eksempel <code>atsrel</code>. Du får alle ord som kan lages av dem, de lengste først. ? er joker.</dd>
<dt>Rim</dt><dd>Skriv et ord og få rim sortert etter stavelser, for eksempel <a href="${u('/rim/jul/')}">rim på jul</a>.</dd>
<dt>Ordsider</dt><dd>Trykk på et ord for å se bøyning, kort forklaring og rim.</dd>
</dl>
</section>`,
  }),
});

// statiske tekstsider
for (const sp of PAGES.textPages({ u, prepared: D.bm.prepared, counts: { bm: D.bm.recs.length, nn: D.nn.recs.length, words: wordPages, rim: RIM_PAGES.size } })) {
  pages.push({ path: sp.path, noindex: sp.noindex, html: layout({ ...sp, canonical: sp.path, body: sp.body }) });
}
// dynamisk ordside og 404
pages.push({ path: '/vis/', noindex: true, html: layout({ title: 'Ord | Finnord', description: 'Bøyning, forklaring og rim.', canonical: '/vis/', noindex: true, body: `<div id="vis" class="vis"><p class="loading">Henter ordet …</p></div>` }) });
const html404 = layout({ title: 'Fant ikke siden | Finnord', description: 'Siden finnes ikke.', canonical: '/404.html', noindex: true, body: `<h1>Fant ikke siden</h1><p class="lead">Kanskje ordet ikke har egen side ennå. Prøv søket:</p>${searchForm({ m: 'starter' })}` });

// ---------- skriv ----------
const manifest = {};
for (const pg of pages) {
  const f = fileFor(pg.path);
  await mkdir(path.dirname(f), { recursive: true });
  await writeFile(f, pg.html);
  if (!pg.noindex) manifest[pg.path] = createHash('md5').update(pg.html.replace(/data-v="[^"]+"|\?v=[0-9a-f]+/g, '')).digest('hex').slice(0, 10);
}
await writeFile(path.join(OUT, '404.html'), html404);
await writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(manifest));

// sitemaps (maks 40 000 adresser per fil)
const urls = Object.keys(manifest);
const today = new Date().toISOString().slice(0, 10);
const chunks = [];
for (let i = 0; i < urls.length; i += 40000) chunks.push(urls.slice(i, i + 40000));
for (const [i, ch] of chunks.entries()) {
  await writeFile(path.join(OUT, `sitemap-${i + 1}.xml`), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ch.map((p) => `<url><loc>${BASE}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
}
await writeFile(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${chunks.map((_, i) => `<sitemap><loc>${BASE}/sitemap-${i + 1}.xml</loc><lastmod>${today}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>\n`);
await writeFile(path.join(OUT, 'robots.txt'), NOINDEX ? 'User-agent: *\nAllow: /\n' : `User-agent: *\nAllow: /\nDisallow: /vis/\n\nSitemap: ${BASE}/sitemap.xml\n`);
if (process.env.SITE_DOMAIN && !BP) await writeFile(path.join(OUT, 'CNAME'), DOMAIN + '\n');
await writeFile(path.join(OUT, '.nojekyll'), '');

if (THIN_NOINDEX) console.log(`tynne ordsider med noindex: ${thinPages} av ${wordPages}`);
console.log(`ferdig: ${pages.length} sider (${wordPages} ordsider, ${RIM_PAGES.size} rimsider) på ${((Date.now() - t0) / 1000).toFixed(1)} s → ${OUT} (${BASE}${NOINDEX ? ', noindex' : ''})`);
