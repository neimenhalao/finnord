// Henter rådata én gang (skånsomt, én fil om gangen) til data/raw/. Kjøres lokalt, ikke i CI.
// Bruk: node tools/fetch-data.mjs   (kjør fra PowerShell hvis Bash-sandkassen ikke når nettet)
import { mkdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const files = [
  // Bokmålsordboka og Nynorskordboka (UiB og Språkrådet), CC BY 4.0. Bøyning fra Norsk ordbank.
  ['https://ord.uib.no/bm/fil/article.json.gz', 'bm-article.json.gz'],
  ['https://ord.uib.no/nn/fil/article.json.gz', 'nn-article.json.gz'],
  ['https://ord.uib.no/bm/concepts.json', 'bm-concepts.json'],
  ['https://ord.uib.no/nn/concepts.json', 'nn-concepts.json'],
  // Språkbanken (Nasjonalbiblioteket), N-gram bokmål/nynorsk, ordfrekvenser (unigram), CC0.
  ['https://www.nb.no/sbfil/tekst/1gram_nob_f1_freq.zip', '1gram_nob_f1_freq.zip'],
  ['https://www.nb.no/sbfil/tekst/1gram_nno_f1_freq.zip', '1gram_nno_f1_freq.zip'],
  // Språkbanken, NB Uttale (uttaleleksikon, 165 MB), CC0. Brukes til rim etter uttale.
  ['https://www.nb.no/sbfil/uttaleleksikon/nb_uttale_leksika.zip', 'nb_uttale_leksika.zip'],
];

await mkdir('data/raw/x', { recursive: true });
for (const [url, name] of files) {
  const res = await fetch(url, { headers: { 'User-Agent': 'finnord-datapipeline' } });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(`data/raw/${name}`, buf);
  console.log(`${name}: ${(buf.length / 1e6).toFixed(1)} MB`);
  await new Promise((r) => setTimeout(r, 1000));
}
for (const z of ['1gram_nob_f1_freq.zip', '1gram_nno_f1_freq.zip']) execFileSync('tar', ['-xf', `data/raw/${z}`, '-C', 'data/raw/x']);
execFileSync('tar', ['-xf', 'data/raw/nb_uttale_leksika.zip', '-C', 'data/raw/x', '--strip-components=1', 'nb_uttale_leksika/e_spoken_pronunciation_lexicon.csv']);
console.log('Ferdig. Kjør så: node tools/prepare.mjs && node tools/prepare-uttale.mjs');
