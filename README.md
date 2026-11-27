# Finnord

Rask norsk ordfinner: ord som starter på, slutter på eller inneholder bokstaver, kryssordmønster (`??k?e`), ord av bokstavene, ord på N bokstaver og rim. Bokmål og nynorsk, med bøyning og kort forklaring.

- Nettsted: https://finnord.no (forhåndsvisning: https://neimenhalao.github.io/finnord/)
- Statisk side på GitHub Pages. Søket skjer i nettleseren mot oppdelte indeksfiler.
- Drift: se `DRIFT.md`. Inntekt: se `KOMMERSIALISERING.md`.

## Bygg
```
node tools/fetch-data.mjs   # rådata til data/raw (ikke i git), sjeldent
node tools/prepare.mjs      # data/bm.json.gz og data/nn.json.gz (i git)
node tools/build.mjs        # dist/  (OUT=<mappe> for å bygge et annet sted)
node tools/serve.mjs        # http://localhost:4330/finnord/
```

## Kilder og lisenser
- Norsk ordbank og Bokmålsordboka/Nynorskordboka (UiB og Språkrådet, ordbøkene.no), CC BY 4.0.
- N-gram for bokmål og nynorsk, Språkbanken (Nasjonalbiblioteket), CC0.

Koden er laget for Finnord. Ordlistene og forklaringene er bearbeidet fra kildene over.
