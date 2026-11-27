// Finnord: søk i nettleseren mot oppdelte indeksfiler, og dynamisk ordside (/vis/).
import { searchKey, rhymeKey, tailNorm, syllables, patternToRegExp, fromLetters } from './norsk.js';
import { esc, entryHTML, factsHTML, dotsFromZ, zc } from './render.js';

const BP = document.documentElement.dataset.base || '';
const V = document.documentElement.dataset.v || '';
const MAXLEN = 25;
const SHOW = 60;

// ---------- lasting ----------
const files = new Map();
function getText(p) {
  if (!files.has(p)) files.set(p, fetch(`${BP}${p}?v=${V}`).then((r) => (r.ok ? r.text() : '')).catch(() => ''));
  return files.get(p);
}
const parsed = new Map();
function parseLemma(line) {
  const [w, zc_, rk] = line.split('\t');
  const c = zc_.slice(2);
  return { w, k: searchKey(w), z: +zc_.slice(0, 2), l: c.toLowerCase(), s: c !== c.toLowerCase(), rk };
}
function parseForm(line) {
  const [w, z, lemma] = line.split('\t');
  return { w, k: searchKey(w), z: +z, l: '', s: false, lemma };
}
async function shard(p, parser) {
  if (!parsed.has(p)) parsed.set(p, getText(p).then((t) => (t ? t.split('\n').map(parser) : [])));
  return parsed.get(p);
}
async function loadLens(d, lens, forms) {
  const jobs = lens.map((n) => shard(`/idx/${d}/${n}.txt`, parseLemma));
  if (forms) for (const n of lens) jobs.push(shard(`/idx/${d}/f${n}.txt`, parseForm));
  return (await Promise.all(jobs)).flat();
}
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const enc = encodeURIComponent;
const href = (d, r) => {
  if (r.lemma) return `${BP}/vis/?d=${d}&w=${enc(r.lemma)}`;
  return r.s ? `${BP}${d === 'nn' ? '/nn' : ''}/ord/${enc(r.w)}/` : `${BP}/vis/?d=${d}&w=${enc(r.w)}`;
};

// ---------- søkeskjema ----------
const HINT = {
  starter: 'Ord som begynner med bokstavene du skriver.',
  slutter: 'Ord som slutter med bokstavene du skriver, for eksempel <code>het</code>.',
  inneholder: 'Ord som har bokstavene et sted i seg.',
  monster: 'Kryssord: skriv <code>?</code> for hver ukjent bokstav, for eksempel <code>??k?e</code>. <code>*</code> står for flere bokstaver: <code>sol*</code>.',
  bokstaver: 'Skriv bokstavene du har. Du får ord som kan lages av dem, de lengste først. <code>?</code> er joker.',
  rim: 'Skriv et ord, så finner vi ord som rimer på det.',
};
const form = document.getElementById('sok');
const out = document.getElementById('resultat');

function readState() {
  const f = new FormData(form);
  return {
    q: (f.get('q') || '').trim(), m: f.get('m') || 'starter', n: f.get('n') || '', wc: f.get('wc') || '',
    o: f.get('o') || '', d: f.get('d') || 'bm', bf: f.get('bf') === 'on',
  };
}
function writeState(st) {
  form.q.value = st.q || '';
  for (const r of form.querySelectorAll('input[name=m]')) r.checked = r.value === st.m;
  for (const r of form.querySelectorAll('input[name=d]')) r.checked = r.value === st.d;
  form.n.value = st.n || ''; form.wc.value = st.wc || ''; form.o.value = st.o || '';
  form.bf.checked = !!st.bf;
  if (st.n || st.wc || st.o || st.bf) form.querySelector('details').open = true;
}
function hint() {
  const m = readState().m;
  document.getElementById('hint').innerHTML = HINT[m] || '';
  form.q.placeholder = { monster: 'f.eks. ??k?e', bokstaver: 'f.eks. atsrel', rim: 'f.eks. dag', slutter: 'f.eks. het', inneholder: 'f.eks. w' }[m] || 'f.eks. sk';
}

let seq = 0, gcTimer = null;
async function run(push = true) {
  const st = readState();
  const my = ++seq;
  try { localStorage.setItem('finnord.d', st.d); } catch {}
  if (push) {
    const p = new URLSearchParams();
    if (st.q) { p.set('m', st.m); p.set('q', st.q); }
    if (st.n) p.set('n', st.n); if (st.wc) p.set('wc', st.wc); if (st.o) p.set('o', st.o);
    if (st.d !== 'bm') p.set('d', st.d); if (st.bf) p.set('bf', '1');
    const qs = p.toString();
    history.replaceState(null, '', location.pathname + (qs ? `?${qs}` : ''));
  }
  if (!st.q) { out.innerHTML = ''; out.hidden = true; document.body.classList.remove('has-results'); return; }
  out.hidden = false;
  out.innerHTML = '<p class="loading">Søker …</p>';
  const res = st.m === 'rim' ? await rhymeSearch(st) : await wordSearch(st);
  if (my !== seq) return;
  document.body.classList.add('has-results');
  out.innerHTML = res;
  clearTimeout(gcTimer);
  gcTimer = setTimeout(() => count(st), 1500);
}

function count(st) {
  if (!window.goatcounter || !window.goatcounter.count) return;
  const k = searchKey(st.q);
  const known = ['starter', 'slutter', 'inneholder', 'rim'].includes(st.m) && /^[a-zæøå]{1,8}$/.test(k);
  window.goatcounter.count({ path: `sok/${st.m}${known ? `/${k}` : ''}`, title: `Søk: ${st.m}`, event: true });
}

function filterSort(recs, st) {
  let r = recs;
  if (st.n) r = r.filter((x) => x.k.length === +st.n);
  if (st.wc) r = r.filter((x) => x.l === st.wc);
  return r;
}

async function wordSearch(st) {
  const raw = st.q.toLowerCase().replace(/\s+/g, '');
  let lens = range(2, MAXLEN), test, label;
  const qk = searchKey(raw.replace(/[?*._]/g, ''));
  if (st.m === 'bokstaver') {
    const lettersQ = searchKey(raw.replace(/\*/g, '?').replace(/[^a-zæøåéèêóòôü?]/g, ''));
    lens = range(2, Math.min(lettersQ.length, MAXLEN));
    test = (r) => fromLetters(r.k, lettersQ);
    label = `som kan lages av bokstavene «${esc(lettersQ)}»`;
  } else if (st.m === 'monster' || /[?*._]/.test(raw)) {
    const re = patternToRegExp(raw);
    const plain = raw.replace(/[._]/g, '?').replace(/[^a-zæøåéèêóòô?*]/g, '');
    if (!plain.includes('*')) lens = [Math.min(searchKey(plain.replace(/\?/g, 'a')).length, MAXLEN)];
    test = (r) => re.test(r.k);
    label = `som passer mønsteret «${esc(plain)}»`;
  } else if (st.m === 'starter') { test = (r) => r.k.startsWith(qk); label = `som starter på «${esc(qk)}»`; }
  else if (st.m === 'slutter') { test = (r) => r.k.endsWith(qk) && r.k !== qk; label = `som slutter på «${esc(qk)}»`; }
  else { test = (r) => r.k.includes(qk); label = `som inneholder «${esc(qk)}»`; }
  if (!qk && st.m !== 'monster') return '<p class="empty">Skriv minst én bokstav.</p>';
  if (st.n) lens = lens.filter((x) => x === Math.min(+st.n, MAXLEN));
  const recs = await loadLens(st.d, lens, st.bf);
  let hits = filterSort(recs.filter(test), st);
  if (st.wc) hits = hits.filter((x) => !x.lemma);
  const exact = recs.find((r) => r.k === qk && !r.lemma);
  const groups = new Map();
  for (const r of hits) { const g = r.k.length; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(r); }
  let keys = [...groups.keys()].sort((a, b) => a - b);
  if (st.m === 'bokstaver') keys.reverse();
  const head = `<p class="summary"><b>${hits.length.toLocaleString('nb-NO')}</b> ord ${label}${st.d === 'nn' ? ' (nynorsk)' : ''}${st.bf ? ', med bøyde former' : ''}.${exact ? ` <a class="exact" href="${href(st.d, exact)}">Se ordet «${esc(exact.w)}» →</a>` : ''}</p>`;
  if (!hits.length) return head + emptyTips(st);
  return head + legend() + keys.map((g) => groupHTML(`${g} bokstaver`, groups.get(g), st, st.m !== 'monster' ? markFn(st.m, qk) : null)).join('');
}

function emptyTips(st) {
  const tips = [];
  if (!st.bf) tips.push('Kryss av for <b>Ta med bøyde former</b> under Filtre.');
  if (st.n || st.wc) tips.push('Fjern filtrene for lengde eller ordklasse.');
  if (st.d === 'bm') tips.push('Prøv nynorsk.');
  return `<p class="empty">Fant ingen ord. ${tips.join(' ')}</p>`;
}
function legend() {
  return '<p class="legend"><span class="z3">fet</span> = vanlige ord · <span class="z1">grå</span> = sjeldne ord · de vanligste står først</p>';
}
function markFn(m, q) {
  if (!q) return null;
  return (r) => {
    if (r.w !== r.k) return esc(r.w);
    const i = m === 'starter' ? 0 : m === 'slutter' ? r.k.length - q.length : m === 'inneholder' ? r.k.indexOf(q) : -1;
    if (i < 0) return esc(r.w);
    return `${esc(r.w.slice(0, i))}<mark>${esc(r.w.slice(i, i + q.length))}</mark>${esc(r.w.slice(i + q.length))}`;
  };
}
let groupId = 0;
function groupHTML(title, list, st, mark) {
  const sorted = st.o === 'a' ? [...list].sort((a, b) => a.k.localeCompare(b.k, 'nb')) : [...list].sort((a, b) => b.z - a.z);
  const id = `g${++groupId}`;
  const li = (r, hide) => `<li${hide ? ' hidden' : ''}><a href="${href(st.d, r)}" class="z${zc(r.z)}"${r.lemma ? ` title="bøyd form av ${esc(r.lemma)}"` : ''}>${mark ? mark(r) : esc(r.w)}</a></li>`;
  return `<section class="group"><h3>${esc(title)} <span class="cnt">${list.length.toLocaleString('nb-NO')}</span></h3>
<ul class="words" id="${id}">${sorted.map((r, i) => li(r, i >= SHOW)).join('')}</ul>
${list.length > SHOW ? `<button type="button" class="showall" data-g="${id}">Vis alle ${list.length.toLocaleString('nb-NO')}</button>` : ''}</section>`;
}

// Rimfiler: s-<siste bokstav>.txt = «ord, vanlighet, stavemåte-nøkkel, uttale-nøkkel»,
// p-<siste fonem>.txt = «ord, vanlighet, uttale-nøkkel» (NB Uttale).
const parseS = (line) => { const r = parseLemma(line); r.sk = r.rk; r.pk = line.split('\t')[3] || ''; return r; };
const parseP = (line) => { const r = parseLemma(line); r.pk = r.rk; return r; };
async function rhymes(d, word) {
  const qk = searchKey(word);
  const recs = await shard(`/rim-idx/${d}/s-${enc(tailNorm(qk).slice(-1))}.txt`, parseS);
  const self = recs.find((r) => r.k === qk);
  const key = self ? self.sk : rhymeKey(word);
  let all;
  if (self && self.pk) {
    const P = await shard(`/rim-idx/${d}/p-${enc(self.pk.split(' ').pop())}.txt`, parseP);
    all = [...P.filter((r) => r.pk === self.pk), ...recs.filter((r) => !r.pk && r.sk === key)]
      .filter((r) => r.k !== qk).sort((a, b) => b.z - a.z);
  } else {
    all = recs.filter((r) => r.sk === key && r.k !== qk);
  }
  const isComp = (r) => r.k.endsWith(qk) && /[aeiouyæøå]/.test(r.k.slice(0, r.k.length - qk.length));
  const pure = all.filter((r) => !isComp(r));
  const comp = all.filter(isComp);
  let near = [];
  if (pure.length < 12 && qk.length >= 3) {
    const tail = qk.slice(-3);
    near = recs.filter((r) => r.k.endsWith(tail) && !all.includes(r) && r.k !== qk).slice(0, 120);
  }
  return { self, key, pure, comp, near };
}
async function rhymeSearch(st) {
  const word = st.q.toLowerCase().replace(/[^a-zæøåéèêóòôü-]/g, '');
  if (!word) return '<p class="empty">Skriv et ord.</p>';
  const { self, pure, comp, near } = await rhymes(st.d, word);
  const hits = filterSort(pure, st);
  const groups = new Map();
  for (const r of hits) { const g = Math.min(syllables(r.w), 4); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(r); }
  const keys = [...groups.keys()].sort((a, b) => a - b);
  let html = `<p class="summary"><b>${hits.length.toLocaleString('nb-NO')}</b> rim på «${esc(word)}»${st.d === 'nn' ? ' (nynorsk)' : ''}.${self ? ` <a class="exact" href="${href(st.d, self)}">Se ordet «${esc(self.w)}» →</a>` : ''}</p>`;
  html += legend();
  html += keys.map((g) => groupHTML(g === 4 ? '4 stavelser eller flere' : g === 1 ? '1 stavelse' : `${g} stavelser`, groups.get(g), st)).join('');
  const c = filterSort(comp, st);
  if (c.length) html += groupHTML(`Sammensatte ord som slutter på «${word}»`, c, st);
  const nr = filterSort(near, st);
  if (nr.length) html += groupHTML(`Nesten-rim: ord som slutter på «${searchKey(word).slice(-3)}»`, nr, st);
  if (!hits.length && !c.length && !nr.length) html += '<p class="empty">Fant ingen rim. Sjekk stavemåten, eller prøv en annen form av ordet.</p>';
  return html;
}

if (form) {
  hint();
  let tm = null;
  const later = () => { clearTimeout(tm); tm = setTimeout(() => run(), 140); };
  form.addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(tm); run(); form.q.blur(); });
  form.q.addEventListener('input', () => {
    const st = readState();
    if (/[?*]/.test(st.q) && ['starter', 'slutter', 'inneholder'].includes(st.m)) {
      form.querySelector('input[name=m][value=monster]').checked = true; hint();
    }
    later();
  });
  form.addEventListener('change', (e) => { if (e.target.name === 'm') hint(); if (e.target !== form.q) run(); });
  out.addEventListener('click', (e) => {
    const b = e.target.closest('.showall'); if (!b) return;
    for (const li of document.getElementById(b.dataset.g).querySelectorAll('li[hidden]')) li.hidden = false;
    b.remove();
  });
  // start: URL-parametre først, så forhåndsvalg fra siden
  const p = new URLSearchParams(location.search);
  let d = p.get('d');
  if (!d) { try { d = localStorage.getItem('finnord.d'); } catch {} }
  const st = {
    q: p.get('q') ?? form.dataset.q ?? '', m: p.get('m') || form.dataset.m || 'starter', n: p.get('n') || form.dataset.n || '',
    wc: p.get('wc') || '', o: p.get('o') || '', d: d === 'nn' ? 'nn' : 'bm', bf: p.get('bf') === '1',
  };
  writeState(st); hint();
  if (p.get('q')) run(false);
  else out.hidden = true;
}

// ---------- dynamisk ordside ----------
const vis = document.getElementById('vis');
if (vis) {
  const p = new URLSearchParams(location.search);
  const d = p.get('d') === 'nn' ? 'nn' : 'bm';
  const w = (p.get('w') || '').trim();
  const k = searchKey(w);
  (async () => {
    let obj = {};
    if (k.length >= 2) { try { obj = await (await fetch(`${BP}/w/${d}/${enc(k.slice(0, 2))}.json?v=${V}`)).json(); } catch {} }
    const word = obj[w] ? w : Object.keys(obj).find((x) => searchKey(x) === k);
    if (!word) {
      document.title = 'Fant ikke ordet | Finnord';
      vis.innerHTML = `<h1>Fant ikke «${esc(w)}»</h1><p class="lead">Ordet finnes ikke i ordlista vår${d === 'nn' ? ' for nynorsk' : ''}. Kanskje det er en bøyd form, et egennavn eller en skrivefeil?</p>
<p><a href="${BP}/?m=starter&q=${enc(k)}${d === 'nn' ? '&d=nn' : ''}">Ord som starter på «${esc(k)}»</a> · <a href="${BP}/?m=rim&q=${enc(k)}">Rim på «${esc(k)}»</a> · <a href="https://ordbokene.no/${d}/search?q=${enc(w)}">Søk på ordbøkene.no ↗</a></p>`;
      return;
    }
    const rec = obj[word];
    if (rec.s) { location.replace(`${BP}${d === 'nn' ? '/nn' : ''}/ord/${enc(word)}/`); return; }
    document.title = `${word} – bøyning, betydning og rim | Finnord`;
    const other = d === 'nn' ? 'bm' : 'nn';
    const r = await rhymes(d, word);
    const links = (list) => `<ul class="words">${list.map((x) => `<li><a href="${href(d, x)}" class="z${zc(x.z)}">${esc(x.w)}</a></li>`).join('')}</ul>`;
    vis.innerHTML = `<nav class="crumbs"><a href="${BP}/">Forsiden</a> › <span>${esc(word)}</span></nav>
<h1 class="word">${esc(word)}</h1>
${factsHTML(word, rec.z, dotsFromZ(rec.z), d)}
${rec.e.map((e, i) => entryHTML(e, d, word, rec.e.length > 1 ? i + 1 : 0)).join('')}
${r.pure.length ? `<section class="rel"><h2>Rim på ${esc(word)}</h2>${links(r.pure.slice(0, 30))}<p class="more"><a href="${BP}/?m=rim&q=${enc(word)}${d === 'nn' ? '&d=nn' : ''}">Alle rim →</a></p></section>` : ''}
${rec.o ? `<p class="other">Se også <a href="${rec.o === 2 ? `${BP}${other === 'nn' ? '/nn' : ''}/ord/${enc(word)}/` : `${BP}/vis/?d=${other}&w=${enc(word)}`}">${esc(word)} på ${other === 'nn' ? 'nynorsk' : 'bokmål'}</a>.</p>` : ''}
<p class="tools">Finn flere ord: <a href="${BP}/?m=starter&q=${enc(k)}">starter på ${esc(k)}</a> · <a href="${BP}/?m=slutter&q=${enc(k)}">slutter på ${esc(k)}</a> · <a href="${BP}/?m=bokstaver&q=${enc(k)}">ord av bokstavene</a></p>`;
  })();
}
