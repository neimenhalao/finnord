// Felles språkregler for bygg (Node) og nettleser. Ingen avhengigheter.

const VOWEL = /[aeiouyæøå]/;

// Søkenøkkel: små bokstaver, uten bindestrek, aksenter fjernet (men æ, ø, å beholdes).
export function searchKey(w) {
  return w.toLowerCase().replace(/-/g, '')
    .replace(/[éèê]/g, 'e').replace(/[óòô]/g, 'o').replace(/[àá]/g, 'a')
    .replace(/ü/g, 'u').replace(/ä/g, 'æ').replace(/ö/g, 'ø').replace(/ç/g, 'c');
}

// Enkle uttaleregler for slutten av ordet (stum d, «eg» som «ei», ld/nd som ll/nn).
export function tailNorm(s) {
  return s
    .replace(/([aeiouyæøå])d$/, '$1')
    .replace(/eg$/, 'ei')
    .replace(/ld$/, 'll')
    .replace(/nd$/, 'nn');
}

const DIPH = new Set(['ei', 'øy', 'au', 'ai', 'oi', 'ui', 'eu', 'ou']);
// Startposisjonen til hver stavelseskjerne (vokal eller diftong). «ferie» = fe-ri-e.
function vowelGroups(s) {
  const g = []; let i = 0;
  while (i < s.length) {
    if (VOWEL.test(s[i])) { g.push(i); i += DIPH.has(s.slice(i, i + 2)) ? 2 : 1; } else i++;
  }
  return g;
}

export function syllables(w) {
  return Math.max(1, vowelGroups(searchKey(w)).length);
}

// Endelser som har trykket (mest fremmedord): [endelse, minste antall stavelser i ordet, trykk på siste vokalgruppe?]
const STRESSED = [
  ['asjon', 2], ['isjon', 2], ['usjon', 2], ['sjon', 2], ['logi', 3, true], ['sofi', 3, true], ['grafi', 3, true],
  ['eri', 3, true], ['ori', 3, true], ['itet', 3], ['tet', 3], ['isme', 2], ['ere', 3], ['ist', 2], ['ikk', 2],
  ['ent', 2], ['ens', 2], ['ell', 2], ['ør', 2], ['ant', 2], ['anse', 2], ['ense', 2], ['ess', 2], ['esse', 2],
  ['ett', 2], ['ette', 2], ['al', 2], ['at', 2], ['ur', 2], ['on', 2], ['in', 2], ['ast', 3], ['iv', 3], ['e', 2, true, /[éè]$/],
];
// Trykksvake endelser som skrelles av bakfra.
const UNSTRESSED = ['else', 'ende', 'erne', 'ene', 'ning', 'ling', 'skap', 'het', 'heit', 'lig', 'leg', 'ing', 'isk', 'dom', 'sel', 'nad', 'ane', 'ast', 'ar', 'en', 'er', 'et', 'el', 'em', 'ig', 'e', 'a'];
// Etter første endelse skrelles bare avledningsendelser (lykke-lig-het), ikke -er/-en (regjer-ing).
const DERIV = ['lig', 'leg', 'het', 'heit', 'skap', 'else', 'isk', 'ig', 'e'];

// Rimnøkkel etter stavemåte: fra vokalen i siste trykktunge stavelse og ut ordet.
export function rhymeKey(word) {
  const raw = word.toLowerCase();
  const s = tailNorm(searchKey(word));
  const g = vowelGroups(s);
  if (g.length === 0) return s;
  if (g.length === 1) return s.slice(g[0]);
  for (const [suf, min, last, re] of STRESSED) {
    if (re ? !re.test(raw) : !s.endsWith(suf)) continue;
    if (g.length < min) continue;
    const start = s.length - suf.length;
    if (last) return s.slice(g[g.length - 1]);
    const gi = g.find((x) => x >= start);
    if (gi != null) return s.slice(gi);
  }
  let end = s.length;
  for (let guard = 0; guard < 4; guard++) {
    const part = s.slice(0, end);
    const list = guard === 0 ? UNSTRESSED : DERIV;
    const suf = list.find((u) => part.endsWith(u) && vowelGroups(part.slice(0, part.length - u.length)).length > 0);
    if (!suf) break;
    end -= suf.length;
  }
  const inPart = g.filter((x) => x < end);
  let k = inPart.length - 1;
  // fe-ri-e, fa-mi-li-e, hi-sto-ri-e: trykket ligger før «i» foran endelsen
  if (end < s.length && k > 0 && end === inPart[k] + 1 && s[inPart[k]] === 'i') k--;
  return s.slice(inPart[k]);
}

// Bøtte for rimfiler: siste bokstav etter uttalereglene.
export function rhymeBucket(word) {
  const s = tailNorm(searchKey(word));
  return s.slice(-1) || '_';
}

// Vanlighet 0–9 ut fra antall treff i korpuset (bokmål ca. 1,2 mrd. ord).
export function freqClass(n) {
  return n < 1 ? 0 : Math.min(9, 1 + Math.floor(Math.log10(n)));
}
// 0–5 prikker
export function dots(z) {
  return z <= 0 ? 0 : z <= 2 ? 1 : z === 3 ? 2 : z === 4 ? 3 : z === 5 ? 4 : 5;
}

export const WC_LETTER = { NOUN: 's', VERB: 'v', ADJ: 'a', ADV: 'd', PRON: 'p', DET: 'p', ADP: 'p', CCONJ: 'p', SCONJ: 'p', INTJ: 'i' };
export const WC_NAME = {
  bm: { s: 'substantiv', v: 'verb', a: 'adjektiv', d: 'adverb', p: 'småord', i: 'interjeksjon' },
  nn: { s: 'substantiv', v: 'verb', a: 'adjektiv', d: 'adverb', p: 'småord', i: 'interjeksjon' },
};

// Sjekk om ordet (søkenøkkel) passer et mønster med ? (én bokstav) og * (null eller flere).
export function patternToRegExp(p) {
  const esc = searchKey(p).replace(/[.]/g, '?').replace(/_/g, '?')
    .replace(/[^a-zæøå?*]/g, '');
  return new RegExp('^' + esc.replace(/\?/g, '.').replace(/\*/g, '.*') + '$');
}

// Kan ordet bygges av bokstavene? ? i bokstavene er joker.
export function fromLetters(word, letters) {
  const cnt = {}; let jokers = 0;
  for (const c of letters) { if (c === '?') jokers++; else cnt[c] = (cnt[c] || 0) + 1; }
  for (const c of word) {
    if (cnt[c] > 0) cnt[c]--; else if (jokers > 0) jokers--; else return false;
  }
  return true;
}
