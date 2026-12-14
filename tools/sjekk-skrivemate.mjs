// Kontrollerer tools/skrivemate.mjs mot ordboksdataene. Kjøres i bygget (stopper ved feil) og alene: node tools/sjekk-skrivemate.mjs
import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { FEIL_GRUPPER, BEGGE, ULIKE } from './skrivemate.mjs';

// words: rå ordliste [[ord, frekvens, artikler]], med alle bøyde former (før bygget filtrerer dem).
export function checkSpelling(words, staticMin) {
  const errors = [];
  const ix = {};
  for (const d of ['bm', 'nn']) {
    const lemma = new Map(), all = new Set();
    for (const [w, f, e] of words[d]) {
      const forms = new Set([w]);
      for (const x of e) for (const p of x.p) for (const [, g] of p.f) forms.add(g);
      lemma.set(w, { f, e, forms });
      for (const g of forms) all.add(g.toLowerCase());
    }
    ix[d] = { lemma, all };
  }
  const page = (d, w, ctx) => {
    const r = ix[d].lemma.get(w);
    if (!r || r.f < staticMin[d]) errors.push(`${ctx}: ingen ordside for «${w}» (${d})`);
    return r;
  };
  const seen = new Set();
  const once = (d, w, ctx) => { const k = `${d}:${w}`; if (seen.has(k)) errors.push(`${ctx}: ordsiden ${k} har allerede et svar`); seen.add(k); };
  for (const g of FEIL_GRUPPER) for (const [w, right, wrong, o = {}] of g.par) {
    const ctx = `${right}/${wrong.join('/')}`;
    for (const [d, x] of [['bm', w], ...(o.nn || []).map((y) => ['nn', y])]) {
      once(d, x, ctx);
      const r = page(d, x, ctx);
      if (r && !r.forms.has(right)) errors.push(`${ctx}: «${right}» er ikke en form av «${x}» (${d})`);
    }
    for (const b of wrong) for (const d of ['bm', 'nn']) if (ix[d].all.has(b)) errors.push(`${ctx}: «${b}» er et gyldig ord (${d})`);
  }
  for (const [ws, forms] of BEGGE) {
    const ctx = forms.join('/');
    const rs = ws.map((w) => { once('bm', w, ctx); return page('bm', w, ctx); }).filter(Boolean);
    // Likestilt: samme bøyningsform i én artikkel, eller oppslagsord i samme artikkel.
    const ok = rs.some((r) => r.e.some((e) => {
      const slots = new Map();
      for (const p of e.p) for (const [t, f] of p.f) { if (!slots.has(t)) slots.set(t, new Set()); slots.get(t).add(f); }
      return [...slots.values()].some((s) => forms.every((f) => s.has(f)));
    })) || (() => {
      const ids = forms.map((f) => new Set((ix.bm.lemma.get(f)?.e || []).map((e) => e.a)));
      return [...ids[0]].some((a) => ids.every((s) => s.has(a)));
    })();
    if (!ok) errors.push(`${ctx}: ikke likestilte former i dataene`);
  }
  for (const [ws, h] of ULIKE) for (const w of ws) { once('bm', w, h); page('bm', w, h); }
  return errors;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const words = {};
  for (const d of ['bm', 'nn']) words[d] = JSON.parse(gunzipSync(await readFile(`data/${d}.json.gz`))).words;
  const errors = checkSpelling(words, { bm: 1000, nn: 5000 });
  const n = FEIL_GRUPPER.reduce((s, g) => s + g.par.length, 0);
  console.log(`${n} feilstavinger, ${BEGGE.length} med to riktige former, ${ULIKE.length} forvekslinger`);
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log('Alt stemmer med ordboksdataene.');
}
