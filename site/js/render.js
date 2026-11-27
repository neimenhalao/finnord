// Felles HTML-maler for ordsider. Brukes av byggeskriptet (statiske sider) og i nettleseren (/vis/).
import { searchKey, syllables } from './norsk.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const L = {
  bm: {
    sg: 'Entall', pl: 'Flertall', ind: 'Ubestemt', def: 'Bestemt',
    m: 'hankjønn', f: 'hunkjønn', n: 'intetkjønn', art: { m: 'en', f: 'ei', n: 'et' },
    mf: 'Hankjønn og hunkjønn', masc: 'Hankjønn', fem: 'Hunkjønn', neut: 'Intetkjønn', defForm: 'Bestemt form', plur: 'Flertall',
    sup2: 'Superlativ, bestemt form', or: 'eller',
    wc: { NOUN: 'substantiv', VERB: 'verb', ADJ: 'adjektiv', ADV: 'adverb', PRON: 'pronomen', DET: 'determinativ', ADP: 'preposisjon', CCONJ: 'konjunksjon', SCONJ: 'subjunksjon', INTJ: 'interjeksjon' },
    dict: 'Bokmålsordboka', lang: 'bokmål',
  },
  nn: {
    sg: 'Eintal', pl: 'Fleirtal', ind: 'Ubunden', def: 'Bunden',
    m: 'hankjønn', f: 'hokjønn', n: 'inkjekjønn', art: { m: 'ein', f: 'ei', n: 'eit' },
    mf: 'Hankjønn og hokjønn', masc: 'Hankjønn', fem: 'Hokjønn', neut: 'Inkjekjønn', defForm: 'Bunden form', plur: 'Fleirtal',
    sup2: 'Superlativ, bunden form', or: 'eller',
    wc: { NOUN: 'substantiv', VERB: 'verb', ADJ: 'adjektiv', ADV: 'adverb', PRON: 'pronomen', DET: 'determinativ', ADP: 'preposisjon', CCONJ: 'konjunksjon', SCONJ: 'subjunksjon', INTJ: 'interjeksjon' },
    dict: 'Nynorskordboka', lang: 'nynorsk',
  },
};

// Bøyningsformene vi viser. Andre (passiv i presens, partisipp som adjektiv) tas bort for å holde sidene korte.
export const SHOW_SLOTS = new Set([
  'Sing Ind', 'Sing Def', 'Plur Ind', 'Plur Def',
  'Inf', 'Pres', 'Past', '<PerfPart>', 'Imp', 'Adj <PresPart>', 'Inf Pass',
  'Pos Masc/Fem Ind Sing', 'Pos Masc Ind Sing', 'Pos Fem Ind Sing', 'Pos Neuter Ind Sing', 'Pos Def Sing', 'Pos Plur', 'Cmp', 'Sup Ind', 'Sup Def', 'Pos', 'Sup',
  'Masc Ind Sing', 'Fem Ind Sing', 'Neuter Ind Sing', 'Def Sing', 'Plur', 'Nom', 'Acc', 'Masc Sing', 'Fem Sing', 'Neuter Sing',
]);

function slots(entry) {
  const m = new Map();
  for (const p of entry.p) for (const [t, f] of p.f) {
    if (!m.has(t)) m.set(t, []);
    if (!m.get(t).includes(f)) m.get(t).push(f);
  }
  return m;
}
const j = (arr, or) => (arr || []).map(esc).join(` <span class="alt">${or}</span> `);

export function genders(entry) {
  const g = [];
  for (const p of entry.p) for (const t of p.t) {
    const k = t === 'Masc' ? 'm' : t === 'Fem' ? 'f' : t === 'Neuter' ? 'n' : null;
    if (k && !g.includes(k)) g.push(k);
  }
  return g;
}

// Kort sammendrag: «en dag – dagen – dager – dagene»
export function summary(entry, dict) {
  const l = L[dict]; const s = slots(entry); const one = (t) => (s.get(t) || [])[0];
  if (entry.c === 'NOUN') {
    const g = genders(entry); const art = g.map((x) => l.art[x]).filter((v, i, a) => a.indexOf(v) === i).join('/');
    return [art && `${art} ${one('Sing Ind') || ''}`, one('Sing Def'), one('Plur Ind'), one('Plur Def')].filter(Boolean).join(' – ');
  }
  if (entry.c === 'VERB') return [one('Inf') && `å ${one('Inf')}`, one('Pres'), one('Past'), one('<PerfPart>') && `har ${one('<PerfPart>')}`].filter(Boolean).join(' – ');
  if (entry.c === 'ADJ') return [one('Pos Masc/Fem Ind Sing') || one('Pos Masc Ind Sing'), one('Pos Neuter Ind Sing'), one('Pos Plur'), one('Cmp'), one('Sup Ind')].filter(Boolean).join(' – ');
  return '';
}

export function inflectionHTML(entry, dict) {
  const l = L[dict]; const s = slots(entry); const g = (t) => s.get(t);
  const row = (label, forms, pre = '') => forms && forms.length ? `<tr><th scope="row">${label}</th><td>${pre}${j(forms, l.or)}</td></tr>` : '';
  if (entry.c === 'NOUN' && (g('Sing Ind') || g('Plur Ind'))) {
    return `<table class="infl noun"><thead><tr><td></td><th scope="col">${l.ind}</th><th scope="col">${l.def}</th></tr></thead><tbody>
<tr><th scope="row">${l.sg}</th><td>${j(g('Sing Ind'), l.or) || '–'}</td><td>${j(g('Sing Def'), l.or) || '–'}</td></tr>
<tr><th scope="row">${l.pl}</th><td>${j(g('Plur Ind'), l.or) || '–'}</td><td>${j(g('Plur Def'), l.or) || '–'}</td></tr></tbody></table>`;
  }
  if (entry.c === 'VERB') {
    const pp = g('<PerfPart>');
    return `<table class="infl"><tbody>${row('Infinitiv', g('Inf'), 'å ')}${row('Presens', g('Pres'))}${row('Preteritum', g('Past'))}${pp ? `<tr><th scope="row">Presens perfektum</th><td>har ${j(pp, l.or)}</td></tr>` : ''}${row('Imperativ', g('Imp'))}${row('Presens partisipp', g('Adj <PresPart>'))}${row('Passiv', g('Inf Pass'))}</tbody></table>`;
  }
  if (entry.c === 'ADJ' || entry.c === 'ADV') {
    const rows = [
      [l.mf, 'Pos Masc/Fem Ind Sing'], [l.masc, 'Pos Masc Ind Sing'], [l.fem, 'Pos Fem Ind Sing'], [l.neut, 'Pos Neuter Ind Sing'],
      [l.defForm, 'Pos Def Sing'], [l.plur, 'Pos Plur'], ['Positiv', 'Pos'], ['Komparativ', 'Cmp'], ['Superlativ', 'Sup Ind'], ['Superlativ', 'Sup'], [l.sup2, 'Sup Def'],
    ];
    const body = rows.map(([lab, t]) => row(lab, g(t))).join('');
    return body ? `<table class="infl"><tbody>${body}</tbody></table>` : '';
  }
  const all = [...new Set([...s.values()].flat())];
  return all.length > 1 ? `<p class="forms">Former: ${all.map(esc).join(', ')}</p>` : '';
}

export function entryHTML(entry, dict, word, n) {
  const l = L[dict];
  const g = entry.c === 'NOUN' ? genders(entry).map((x) => l[x]).join(` ${l.or} `) : '';
  const sum = summary(entry, dict);
  const defs = entry.d && entry.d.length
    ? `<ol class="defs">${entry.d.map((d) => `<li>${esc(d)}</li>`).join('')}</ol>`
    : '';
  return `<section class="entry">
<h2>${esc(word)}${n ? ` <span class="hg">${n}</span>` : ''} <span class="wc">${esc(l.wc[entry.c] || entry.c.toLowerCase())}${g ? `, ${esc(g)}` : ''}</span></h2>
${sum ? `<p class="sum">${esc(sum)}</p>` : ''}
${inflectionHTML(entry, dict)}
${defs ? `<h3>Betydning</h3>${defs}` : ''}
<p class="src">${defs ? `Kort forklaring fra ${l.dict} (UiB og Språkrådet), <a href="https://ordbokene.no">ordbøkene.no</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.no" rel="license">CC BY 4.0</a>, forkortet. ` : ''}<a href="https://ordbokene.no/${dict}/${entry.a}" rel="noopener">Les hele artikkelen på ordbøkene.no&nbsp;↗</a></p>
</section>`;
}

export function factsHTML(word, z, dots, dict) {
  const k = searchKey(word);
  const d = '●'.repeat(dots) + '○'.repeat(5 - dots);
  const vanlig = ['ukjent', 'sjelden', 'nokså sjelden', 'middels vanlig', 'vanlig', 'svært vanlig'][dots];
  return `<ul class="facts">
<li><b>${k.length}</b> bokstaver</li>
<li><b>${syllables(word)}</b> ${syllables(word) === 1 ? 'stavelse' : 'stavelser'}</li>
<li><span class="dots" aria-hidden="true">${d}</span> ${vanlig}</li>
<li>${dict === 'nn' ? 'nynorsk' : 'bokmål'}</li>
</ul>`;
}

// Liste med ordlenker. items: [{w, z, s(static), d(dict)}]
export function wordLinks(items, urlFor, cls = 'words') {
  return `<ul class="${cls}">${items.map((it) => `<li><a href="${urlFor(it)}" class="z${zc(it.z)}">${esc(it.w)}</a></li>`).join('')}</ul>`;
}
// Vanlighetsklasse for styling: 1 (sjelden) – 3 (vanlig)
export function zc(z) { return z >= 35 ? 3 : z >= 15 ? 2 : 1; }
export function dotsFromZ(z) { return z <= 0 ? 0 : z < 10 ? 1 : z < 25 ? 2 : z < 35 ? 3 : z < 45 ? 4 : 5; }
