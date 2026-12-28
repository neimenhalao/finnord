# Driftshåndbok – Finnord (finnord.no)

Hukommelsen mellom øktene. Les den før hver økt og hold den oppdatert. Mandat og regler for hele porteføljen: `nettsteder/COO.md`.

## Mål og roller
- **Mål:** over 100 000 sidevisninger per måned organisk (SEO, deling, gjenbesøk), uten annonsebudsjett. Inntektsplan: `KOMMERSIALISERING.md`.
- **Eier** betaler domene og gjør bare innlogging, betaling og DNS. Be aldri eieren poste, dele eller sende e-post. All vekst er COO-ens og teamets ansvar.
- **Ikke kopier konkurrenter** (gratiskryssord.no, kryssord.org, synonymordboka.no, ordhjelp.no m.fl.): ingen tekst, design, URL-struktur, menyer, ordlister eller hint/svar-databaser derfra, og ingen skraping. Alt innhold kommer fra åpne kilder med sjekket lisens eller er vårt eget.
- Ingen AI-skrevet tekst per ordside. Menneskelig skrevne maltekster bare på navsider og landingssider (`tools/pages.mjs`).

## Systemet
- Kode: `C:\Users\DanErikLinde\OneDrive - AREALUTVIKLING AS\Dokumenter\Claude code\finnord`, repo `neimenhalao/finnord` (offentlig), gren `main`.
- Hosting: GitHub Pages via Actions (`.github/workflows/deploy.yml`), bygger ved hver push (ca. 3–5 min).
- Forhåndsvisning nå: https://neimenhalao.github.io/finnord/ (NOINDEX). Når domenet er koblet: https://finnord.no.
- Repo-variabler: `SITE_DOMAIN` (tom = github.io med `/finnord`-sti), `NOINDEX=1` (fjernes ved lansering), `GOATCOUNTER` (tom til kontoen finnes; sett til `finnord`).
- Statistikk: GoatCounter `finnord.goatcounter.com` (når opprettet). Hendelser: `sok/<type>` og `sok/<type>/<bokstaver>` for korte søk (viser hva folk leter etter – bruk det til å velge nye landingssider).
- Søk: Google Search Console (domeneegenskap `sc-domain:finnord.no` via TXT hos Domeneshop) + `sitemap.xml` (indeks over `sitemap-N.xml`). IndexNow: nøkkelfil `site/<32 hex>.txt`; byggejobben sammenligner `manifest.json` med publisert versjon og melder bare nye/endrede sider (maks 10 000 per bygg).
- Lokalt: bygg til en mappe utenfor OneDrive (30 000 filer synkes ellers):
  `OUT=<scratchpad>/dist node tools/build.mjs` og `OUT=<samme> node tools/serve.mjs` → http://localhost:4330/finnord/. Bygget tar 2–5 min på Windows, raskere i CI.

## Data og lisenser (sjekket 2026-11-27)
| Data | Kilde | Lisens | Bruk |
|---|---|---|---|
| Ord, bøyning, forklaring | ord.uib.no/bm/fil og /nn/fil `article.json.gz` (Bokmålsordboka/Nynorskordboka, bøyning fra Norsk ordbank) | CC BY 4.0 (UiB-lisensside 09.04.2026, lest via arkivkopi; gjelder også API og nedlasting) | Kreditering i bunntekst, på hver ordside og på /om/. Forklaringene er forkortet (står oppgitt). |
| Vanlighet | Språkbanken N-gram bokmål (sbr-12) og nynorsk (sbr-8), `1gram_*_f1_freq.zip` | CC0 | Sum av treff for grunnform + bøyde former som bare hører til ordet. Nynorsk skalert ×19,6. |
| Rim etter uttale | NB Uttale (sbr-79), `nb_uttale_leksika.zip`, fil `e_spoken_pronunciation_lexicon.csv` (østnorsk) | **CC0** (ressurskatalogen, bekreftet av COO 2026-11-27) | `tools/prepare-uttale.mjs` → `data/uttale.json.gz` (0,8 MB, ord → rimnøkkel). Dekker 80 % av bokmålsordene og 56 % av nynorskordene. Kreditert i bunntekst og på /om/. |
| Ikke brukt | NSF-ordlista (Wordfeud) | Krever tillatelse | Ingen Wordfeud-modus. |

Oppdatering av data (hvert kvartal holder; hver oppdatering legger ca. 12 MB til git-historikken):
1. `node tools/fetch-data.mjs` (fra PowerShell hvis Bash ikke når nettet). Henter 7 filer, ca. 220 MB, til `data/raw/` (ikke i git).
2. `node tools/prepare.mjs` → `data/bm.json.gz`, `data/nn.json.gz`, og `node tools/prepare-uttale.mjs` → `data/uttale.json.gz`.
3. Bygg lokalt, stikkprøv noen ordsider, commit + push.

## Hvordan siden er bygd
- `tools/build.mjs` lager alt i `dist/`:
  - **Ordsider** (`/ord/<ord>/`, `/nn/ord/<ord>/`) for vanlige ord: bokmål med minst 1 000 korpustreff, nynorsk med minst 5 000 (`STATIC_MIN`). Bøyning, kort forklaring, rim, ord som starter/slutter på ordet, anagrammer.
  - **Sjeldne ord** har ingen egen side; de vises på `/vis/?d=bm&w=<ord>` (noindex, lastes fra `w/<dict>/<2 bokstaver>.json`).
  - **Landingssider:** `/starter-pa/<x>/` (a–å), `/slutter-pa/<x>/` (bokstaver + 18 endelser), `/inneholder/<c|q|w|x|z>/`, `/bokstaver/<2–15>/`, `/rim/<ord>/` (ca. 700 vanlige ord med mange rim + faste høytidsord i `PAGES.mustRhyme`), `/rim/`, `/oversikt/`, `/skrivefeil/`.
  - **Søkeindekser:** `idx/<dict>/<lengde>.txt` (grunnformer, sortert etter vanlighet), `idx/<dict>/f<lengde>.txt` (bøyde former), `rim-idx/<dict>/s-<siste bokstav>.txt` (alle ord med stavemåte- og uttalenøkkel) og `rim-idx/<dict>/p-<siste fonem>.txt` (ord med uttalenøkkel).
- `site/js/norsk.js`: søkenøkkel, rimnøkkel (regelbasert etter stavemåte), mønster og «av bokstavene». Brukes både i bygget og i nettleseren.
- `site/js/render.js`: felles mal for ordsider (statisk og /vis/). `site/js/app.js`: søket.
- **Rim etter uttale (standard):** rimnøkkelen er fonemene (Nofabet) fra vokalen med siste trykk (hovedtrykk 1/2 eller bitrykk 3) og ut ordet, fra NB Uttale (østnorsk). Rim på et ord = ord med samme uttalenøkkel + ord uten uttale som har samme stavemåte-nøkkel. Sammensatte ord uten egen uttale arver uttalen til siste ledd.
- **Rim etter stavemåte (reserve)** for ord som mangler i NB Uttale og for ord brukeren skriver som ikke finnes i ordlista: vokalen i siste trykktunge stavelse og ut; trykksvake endelser skrelles (-e, -er, -else, -het, -lig …), fremmedordsendelser med trykk (-sjon, -ell, -ist …), stum d, eg=ei, ld/nd=ll/nn, sammensatte ord rimer på siste ledd.
- Kjent svakhet: der NB Uttale har flere uttaler, bruker vi den første (f.eks. «glad» med d). Bitrykk gjør at «kjærlighet» rimer på «het» og «vet».

## Daglig økt (COO, del av 16-økten)
1. Les dette dokumentet og `KOMMERSIALISERING.md`.
2. **Helse:** `gh run list -R neimenhalao/finnord --limit 3` (siste kjøring grønn). Sjekk at forsiden, én ordside (f.eks. `/ord/dag/`) og ett søk virker (PowerShell `Invoke-WebRequest`, eller nettleser).
3. **Tall (når GoatCounter/Search Console finnes):** sidevisninger i går / 7 dager / måned, mest leste sider, hendelser `sok/*` (hvilke søk folk gjør), henvisere. Search Console: klikk, visninger, indekserte sider, søkeord med mange visninger og lav posisjon. Bare les, ikke endre innstillinger.
4. **Vekst:** gjør 1–2 punkter fra backloggen (høyest effekt først). Test lokalt på mobil og desktop, publiser.
5. **Logg:** skriv `rapporter/ÅÅÅÅ-MM-DD.md` (tall, hva som ble gjort, neste steg), oppdater «Status» og backlogg her, commit + push.
6. **Til COO-rapporten:** 2–3 linjer: tall, hva som ble gjort, hva eieren eventuelt må gjøre (bare konto/betaling/DNS).

## Status
- **2026-11-27:** MVP bygd og publisert på https://neimenhalao.github.io/finnord/ med NOINDEX. Søk (starter, slutter, inneholder, mønster, av bokstavene, lengde, ordklasse, bøyde former, bokmål/nynorsk), rim, 28 531 ordsider (bokmål + nynorsk), 724 rimsider, 93 landingssider (starter på, slutter på, ord med C/Q/W/X/Z, ord på 2–15 bokstaver), /rim/, /oversikt/, /om/, /personvern/. Testet live på mobil (375 px) og desktop: full søkeindeks er 521 kB (gzip) og lastes på ca. 0,2 s; mønstersøk laster én fil. CI-bygg 13 s, publisering ca. 2 min. Venter på domene (eieren kjøper finnord.no) og GoatCounter-konto.
- **2026-11-27 (senere):** Rim etter uttale fra NB Uttale (CC0) er standard; stavemåte er reserve. Kreditering oppdatert i bunntekst og på /om/. Fortsatt NOINDEX.
- **2026-11-27 (kveld):** finnord.no ikke delegert ennå (NS pendingdelegation.dnshost.net, A 127.0.0.1) – ikke lansert. GoatCounter-kontoen `finnord` finnes og `GOATCOUNTER=finnord` er satt; teller fra dagens bygg. Nye temasider `/rim-til/jul/`, `/rim-til/nyttar/`, `/rim-til/bursdag/` (temaord med de vanligste rimene, lenket fra forside, /rim/, /oversikt/ og rimsidene). Tall: ikke målt ennå.
- Repo-variabler: `NOINDEX=1` og `GOATCOUNTER=finnord` er satt. GitHub tillater ikke tomme variabler, så `SITE_DOMAIN` og `GOATCOUNTER` er ikke opprettet (tilsvarer tomme). Commits gjøres som `neimenhalao <neimenhalao@users.noreply.github.com>` så eierens navn ikke står i det offentlige repoet.

## ⚠ Fall i Google 13.12 (COO, 2026-12-16): gjelder foran alt under
- **Hva skjedde:** visninger 12 000–30 000 per dag (snittplass 11–14) → 289 (13.12, plass 53) og 233 (14.12, plass 42). Klikk 12–20 → 0–1. Besøk i GoatCounter 25/dag → 4–8.
- **Ikke fjernet fra Google:** `site:finnord.no` viser fortsatt ca. 9 500 sider. Sidene er rangert ned over hele nettstedet, særlig ordsidene (`/ord/`, `/nn/ord/`), nå på plass 40–100. På «hva rimer på hus» er vi ikke på side 1, mens rimord.com, Ordkongen og Ordnett er det.
- **Ikke teknisk feil:** 200, ingen noindex, riktig canonical og robots.txt, ingen manuelle tiltak.
- **Trolig årsak:** Google kjørte «December 2026 spam update» 8.–9.12 (globalt, alle språk), og en «December 2026 core update» er varslet for desember. Spamoppdateringer rammer «innhold laget i stor skala» som ikke gir nok egenverdi. finnord har ca. 29 000 automatisk lagde ordsider. familytreeof (ca. 4 000 indekserbare personsider) falt samtidig. De små nettstedene med få, håndlagde sider (skrivutark, playinany, patterngrids) holder seg eller stiger.
- **Kan ha bidratt:** titlene på alle ordsidene ble byttet 10.12 (bb2d9d0). Dette er tre dager før fallet. Det er ikke trolig hovedårsaken, men ikke utelukket.
- **Regler fra nå:**
  1. Ingen nye automatisk lagde sider og ingen flere masseendringer i titler før dette er avklart. Målingen av titlene 21.12 er ikke lenger mulig å tolke og utgår.
  2. ✅ **Gjort 17.12** (se «Analyse 17.12» under). **Torsdag 17.12:** bare analyse, ingen publisering. (a) Sider-rapporten i Search Console: indeksert, «gjennomsøkt, ikke indeksert», endring siden 12.12. (b) Hvilke sider og sidetyper som har beholdt plassering. (c) Hvor mange ordsider som er tynne: bare bøyning, ingen betydning, ingen rim, få søk. (d) Et forslag med tall om å sette `noindex` på de tynne ordsidene og bare beholde ordsider med reelt innhold (betydning, rim, skrivemåte) pluss samlesidene. Skriv forslaget her.
  3. **Mandag 21.12:** se 7 dager med data. Har det ikke snudd, gjennomfør forslaget fra torsdag. **Eieren sa ja 2026-12-16 til at dette gjøres uten å spørre først.** Meld i rapporten samme dag hva som ble skjult (antall sider per type). Gjenoppretting etter spam- eller kjerneoppdateringer tar vanligvis måneder, til neste oppdatering.

### Analyse 17.12 (punkt 2)
- **(a) Search Console** (Sider-rapporten sist oppdatert 14.12): 12 400 indeksert, 17 700 ikke indeksert (5 årsaker). Ytelse per dag: 12.12: 14 klikk / 12 069 visninger / plass 14,4 · 13.12: 1 / 289 / 53,1 · 14.12: 0 / 233 / 41,9 · 15.12: 0 / 204 / 44,9. GoatCounter 16.12: 0 besøk. **Indeksen er ikke tømt, det er rangeringen som falt** – passer med en kvalitetsvurdering av hele nettstedet (spam-/kjerneoppdatering), ikke en teknisk feil.
- **(b) Hvilke sidetyper som holdt plassering:** ikke lest i dag (Chrome-utvidelsen var ikke tilkoblet for agenten). Ta med mandag 21.12: Ytelse → Sider, sammenlign 7 dager før/etter 13.12 for /ord/, /nn/ord/, /rim/, /starter-pa/, /skrivefeil/.
- **(c) Tynne ordsider** (talt fra `data/*.json.gz` med samme logikk som `tools/build.mjs`): 28 531 statiske ordsider, 20 805 bokmål (`/ord/`) og 7 726 nynorsk (`/nn/ord/`).
  | | bokmål | nynorsk |
  |---|---|---|
  | Bare bøyning: ingen betydning, ingen rim, ingen skrivemåte | **8** | **5** |
  | Ingen betydning (bøyning + rim/ordlister) | 267 | 68 |
  | Betydning, men ingen rim | 742 | 318 |
  | Bare én kort betydning (1 forklaring) | 11 887 | 3 082 |
  | Samme ord har også egen bokmålsside (nesten duplikat) | – | 5 499 |
  | Skrivemåte-svar | 296 | 5 |
  | Korpustreff ≥ 20 000 («mange søk»-mål, SC-tall per side mangler) | 3 374 | 3 204 |
  - **Konklusjon:** etter den strenge definisjonen er nesten ingen sider tynne (13), fordi så å si alle har en forkortet betydning fra ordbøkene.no og en rimliste. Problemet er derfor ikke tomme sider, men **mengden**: 28 500 maler der det eneste innholdet er en forkortet kopi av ordbøkene.no (som rangerer over oss) pluss automatiske lister. Det er nettopp «innhold laget i stor skala». `noindex` på bare de 13 vil ikke merkes.
- ✅ **Gjort 2026-12-23** (eieren godkjente 16.12, økten 21.12 var på pause): visningene har ikke snudd (7–40 om dagen 17.–21.12), så `THIN_NOINDEX` er **PÅ** (repo-variabel = 1). **23 659 av 28 531 ordsider** har `noindex` og er ute av sitemap (16 883 bokmål, 6 776 nynorsk). 4 872 ordsider beholdes, inkludert 871 fra `data/behold-ord.txt` (minst 1 klikk eller 50 visninger 15.11.–12.12). Sitemap 29 397 → 5 738. Kontrollert: ingen samlesider berørt, alle på beholdlista er indekserbare, `npm test` grønn. Slås av med `gh variable delete THIN_NOINDEX` og nytt bygg.
- **Trolig årsak til fallet (23.12, ikke bevist):** Google rullet ut spam-oppdateringen 8.–9.12 og kjerneoppdateringen 2.–18.12 (status.search.google.com). Fallet 12.–13.12 ligger midt i kjerneoppdateringen. Google har varslet ny kjerneoppdatering i januar 2027; det er der en eventuell bedring kan vise seg. Ikke gjør flere store endringer før den er ferdig.
- **(d) Forslag (gjennomføres tidligst mandag 21.12 av COO, se regel 3):** behold som indekserbare ordsider bare dem med reelt eget innhold eller etterspørsel, og sett `noindex` (og ta ut av sitemap) på resten:
  - **Beholdes:** skrivemåte-svar (296 + 5), bokmålsord med egen rimside (ca. 690), bokmålsord med ≥ 20 000 korpustreff (2 502), nynorske ord som ikke har bokmålsside og har ≥ 20 000 treff (790), og alle sider i `data/behold-ord.txt` (fyll inn fra Search Console før påslag: alle ordsider med ≥ 1 klikk eller ≥ 50 visninger i 28 dager før 12.12, f.eks. /ord/velskrevet/). Samlesidene (/rim/, /rim/…/, /rim-til/, /starter-pa/, /slutter-pa/, /skrivefeil/, /oversikt/ osv.) røres ikke.
  - **Får noindex:** ingen betydning (266 + 68), nynorske sider der samme ord har bokmålsside (5 441), og resten under 20 000 treff (ca. 17 050 bokmål + 1 422 nynorsk).
  - **Tall:** beholdes **3 483 bokmål + 795 nynorsk = 4 278**; skjules **17 322 bokmål + 6 931 nynorsk = 24 253** (fasit fra prøvebygg med flagget på 17.12, før unntakslista). Sitemap går fra 29 397 til 5 144 adresser. Mindre hardt alternativ: grense 10 000 gir 5 317 + 1 325 beholdt (15 488 + 6 401 skjult); 5 000 gir 8 117 + 2 217 beholdt.
  - **Sidene slettes ikke:** de finnes på samme adresse, lenkes som før og har `noindex` (følg-lenker). Ingen URL-endring, ingen redirect, lett å snu.
  - **Kode (lagt inn 17.12, AV):** `tools/build.mjs`, konstanten `THIN_NOINDEX` (env `THIN_NOINDEX=1`), grensen `THIN_MIN = 20000`, unntakslista `THIN_KEEP_FILE = data/behold-ord.txt` og funksjonen `thinWord()` som brukes i ordside-løkka (`noindex` på siden + ute av `manifest.json` → ute av sitemap og IndexNow). `deploy.yml` sender repo-variabelen videre. Kontrollert 17.12: bygg uten variabelen gir identisk `manifest.json`, sitemap og robots.txt som før endringen; `npm test` grønn. Merk: /ord/velskrevet/ (vår beste side) får noindex uten unntakslista, så den må fylles først.
  - **Slå på mandag:** (1) lag `data/behold-ord.txt` fra Search Console-eksporten og commit, (2) bygg lokalt med `THIN_NOINDEX=1` og sjekk tallet i loggen («tynne ordsider med noindex: …») og et par sider, (3) `gh variable set THIN_NOINDEX -b 1 -R neimenhalao/finnord`, kjør workflow på nytt, (4) send inn sitemap på nytt i Search Console og meld antall per type i rapporten.

## Kamp om synlighet
Neste mottrekk (øverst = først). **Venter til fallet over er avklart.**
- **2026-12-21: mål effekten** av nye ordside-titler (CTR per sidetype i Search Console, 7 dager før/etter 10.12). Hvis CTR fortsatt er under 0,5 %: test tittel med ordklasse og første betydning («drivstoff – brennstoff i en motor»).
- ~~**Skrivemåte-søk**~~ (gjort 2026-12-14, commit a6a7ef3, se «Skrivemåte» under). Mål samtidig med titlene, men hver for seg.
- **Nynorske ordsider rangerer på bokmålssøk** (/nn/ord/interessert/, /nn/ord/forresten/): lenk tydelig til bokmålssiden øverst, og vurder hreflang/kanonisk-avklaring uten å endre indeksering.

### 2026-12-28
Search Console siste 7 dager (20.–26.12). Google søkt 28.12 uten personlig tilpasning (norske søk fra Bergen, engelske med gl=us). Snittplass 41,6. 0–9 visninger om dagen: fallet holder seg.
| Søk | Visn. / klikk (7 d) | Plass (SC) | Plass i Google 28.12 | Over oss |
|---|---|---|---|---|
| finnord | 3 / 1 | 2,3 | ikke søkt | – |
| skippertak kryssord | 1 / 0 | 35,0 | ikke blant de 9 første | gratiskryssord.no, synonym.no, kryssordkongen.no, kryssord.org, kryssordkjempen.no |
- **Hva de gjør bedre:** kryssordnettstedene har egne sider per ord med løsninger sortert etter lengde («10 svar sortert etter lengde»).
- **Målingene fra 21.12 (titler) og 28.12 («eller»-søk) kan ikke gjøres:** nesten ingen visninger etter fallet 13.12. Ta dem opp igjen hvis nettstedet kommer tilbake.

### Skrivemåte (2026-12-14, commit a6a7ef3)
- Svar øverst på ordsiden («Riktig skrivemåte: **snilt**») og samlesiden `/skrivefeil/` (lenket fra forsiden, /oversikt/ og svarboksene). 209 feilstavinger, 50 par der begge former er riktige, 7 forvekslinger. Listen er laget for hånd i `tools/skrivemate.mjs`.
- **Kontroll:** `npm test` (også i hvert bygg, som stopper ved feil): riktig form må være en form av ordet på siden, og feil form må ikke finnes på bokmål eller nynorsk, heller ikke bøyd. 14.12 ble alle i tillegg slått opp på ordbøkene.no uten treff på noen feil form.
- **Fallgruver:** tunell, fasinere, milepel, overflatisk, derifra, tilbydde og ansees er gyldige. Nokk, vandt, tokk, skjekke og følgt finnes som ord eller nynorske former. Derfor står de ikke som feil. Særskriving (i blant, til slutt, vel fortjent) kan ikke sjekkes mot dataene og er utelatt.
- **Hold utenfor tittelmålingen 21.12** (ny tittel og beskrivelse 14.12): /ord/: snill, fylle, vill, bestille, proff, motta, alltid, videre, tillegg, foran, færre, herlig, nærmere, verre, foreløpig, annerledes, hovedsakelig, container, nummer, bestå, forstå, misforstå, oppgi, atferd, adferd, deltaker, deltager, oppfølging, oppfølgning, tilby, anse, vell, tørr, tørre, hviske, viske, nok, låve, overhode, overhodet, vant. /nn/ord/: fylle, vilt, bestille, proff, færre.
- Disse fikk bare svarboksen, med uendret tittel og beskrivelse: falle, kalle, trygg, grønn, spille, stille, skille, sann, sunn, kjenne, all, glemme, bestemme, dømme, begynne, trykke, spesiell, generell, aktuell, individuell, reell, eventuell, nettopp, stopp, parallell, ressurs, korridor, rapport, dessverre, dessuten, annonse, abonnement, akkurat, appelsin, ballong, billett, forresten, fortsatt, grammatikk, innom, irritere, karriere, kommentar, konkurranse, kollisjon, kvittering, plattform, program, sannsynlig, sannsynligvis, terrasse, tillatelse, tillate, unnskyld, unnskyldning, unntak, vennlig, pluss, fellesskap, inntrykk, overraske, overraskelse, arrangement, arrangere, attraktiv, effektiv, kompromiss, tilstrekkelig, øyeblikk, opptatt, innlegg, innhold, litteratur, minutt, prinsipp, rekruttere, intelligent, intelligens, assistent, aggressiv, allergi, allergisk, allerede, forskjell, forskjellig, kunnskap, kommunikasjon, kontroll, korrekt, unngå, dilemma, passasjer, regissør, tallerken, millimeter, rettssak, lærerik, tillit, takknemlig, nemlig, prosess, medlemskap, adresse, bagasje, anledning, balanse, helvete, profesjonell, professor, samarbeid, uansett, vanskelig, moro, komme, igjen, intakt, vakker, bryllup, renovere, disiplin, matematikk, overalt, diskusjon, diskutere, misbruk, misforståelse, mislykkes, verst, gjerne, ærlig, særlig, ærend, separat, reparasjon, parentes, offisiell, spesifikk, inspirere, populær, sjåfør, debut, hjelpe, stjele, sjelden, sjef, sjokolade, kjedelig, kjærlighet, skjellsettende, nysgjerrig, skikkelig, trilogi, restaurant, interessant, interesse, interessert, apropos, fremdeles, kanskje, kontingent, selvfølgelig, temperatur, gjøre, giftermål, laboratorium, kriterium, territorium, mysterium, årevis, timevis, noenlunde, sinnssyk, forståelig, egen, jubileum, uavhengig, initiativ, imidlertid, original, perspektiv, prioritere, tilgjengelig, koordinere, konstatere, religiøs, oversiktlig, egentlig, tydelig, utenom, unne, oppstå, fremstå, bistå, gi, mottaker, mottager, bygge, kollega, konto, framtid, fremtid, framgang, fremgang, framgangsmåte, fremgangsmåte, tape, adkomst, atskilt, adskilt, antakelse, antagelse, overtakelse, overtagelse, sein, sen, sykmeldt, sykemeldt, ferje, ferge, verken, hverken, overvåking, overvåkning, opprydding, opprydning, tilpasning, utskifting, utskiftning, utforskning, sprengning, rådgivning, avgrensning, kobling, økning, liknende, lignende, hånd, hand, håndball, bein, ben, bru, bro, treg, treig, tunnel, overfladisk, overflatisk, milepæl, derfra, derifra, fascinere, vel, love, vinne.
- **Mål 2026-12-28:** søk med « eller » i Search Console (før: ca. 1 600 visninger, 0 klikk blant de 1 000 øverste søkene, plass 7–10).

### 2026-12-14
Search Console 28 dager (data til 12.12). Google søkt 14.12 uten personlig tilpasning, fra Bergen. Snittplass siste 7 dager 14,2 (12,3 forrige mandag).
| Søk | Visn. / klikk | Plass (SC) | Plass i Google 14.12 | Over oss |
|---|---|---|---|---|
| hvordan | 1 006 / 0 | 9,0 | ikke blant de 7 første | NAOB, ordbokene.no, Wiktionary |
| drivstoff | 612 / 0 | 8,5 | ikke blant de 9 første | nyheter og drivstoffpriser: søket handler ikke om ordet |
| færre eller ferre | 166 / 0 | 7,7 | ikke blant de 8 første | NAOB, ordbokene.no, norsk-ordbok.no, Wiktionary, Språkrådet |
- **Hva de gjør bedre:** NAOB og ordbokene.no er autoriteter på enkeltord. Enkeltord alene er ikke verdt å jage.
- **Her kan vi vinne:** ingen av de 8 øverste på «færre eller ferre» svarer på selve spørsmålet i tittelen. Derfor går skrivemåte-søkene først.
- **Her slår vi dem:** «velskrevet kryssord» (643 visninger, 12 klikk) og «serveringsløyve kryssord» (67, 5 klikk). Ikke rør kryssord-delen av beskrivelsen.

### 2026-12-10
- **Tall (Search Console, 28 dager, data til 07.12):** 99 klikk, 133 000 visninger, CTR 0,1 %, snittplass 12,6. Sidetyper (topp 1 000 sider, 48 900 visninger): bokmål-ordsider 36 500 visninger / 57 klikk (0,16 %, plass 10,9), nynorsk-ordsider 9 500 / 20 (0,21 %, plass 11,6), rimsider 1 000 / 5 (0,5 %, plass 8,3), /rim/ 560 / 4, starter-på 845 / 6. Søk (topp 1 000): enkeltord alene 15 200 visninger / 14 klikk (plass 17), «X betydning/betyr» 2 300 / 1 (plass 9,9), «X eller Y» (skrivemåte) 1 600 / 0, «X kryssord» 1 000 / 15 (1,5 %, beste CTR), bøyning («bygge preteritum») 310 / 0, rim 270 / 2. Mest viste sider: /ord/velskrevet/ (652, 15 klikk), /ord/drivstoff/ (614, 0), /rim/ (560), /ord/hvordan/ (491, 0).
- **Endret:** ordside-titler gir svaret: verb «bygge: bygde, har bygd – bøyning og betydning», andre ord «Hva betyr X? Betydning, bøyning og rim» (nynorsk «Kva tyder X?»), alle under 60 tegn. Beskrivelsen starter med betydningen (verb: bøyningen), så bøyning og antall bokstaver (kryssord). Rimsider: «Hva rimer på X? N rim på X» og 10 eksempelrim. URL-er, indeksering og strukturerte data (DefinedTerm + BreadcrumbList fantes) uendret. Commit: bb2d9d0 (Actions grønn, live sjekket: 200 og ny tittel på /ord/bygge/, /ord/drivstoff/, /rim/venn/).
- **Mål effekten 2026-12-21.**

## Lansering på finnord.no (gjør i denne rekkefølgen)
1. Eieren: DNS hos Domeneshop for finnord.no – A-poster `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`; AAAA `2606:50c0:8000::153`, `…8001::153`, `…8002::153`, `…8003::153`; `www` CNAME `neimenhalao.github.io.`
2. Team/COO: `gh api -X PUT repos/neimenhalao/finnord/pages -f cname=finnord.no` og vent på sertifikat (`gh api repos/neimenhalao/finnord/pages` → `https_certificate.state: approved`), deretter `-F https_enforced=true`.
3. `gh variable set SITE_DOMAIN -b finnord.no -R neimenhalao/finnord`, `gh variable delete NOINDEX -R neimenhalao/finnord`, og `GOATCOUNTER=finnord` når kontoen finnes. Kjør workflow på nytt.
4. Eieren: Search Console domeneegenskap (TXT-post hos Domeneshop), send inn `https://finnord.no/sitemap.xml`. Opprett GoatCounter-kontoen `finnord`.
5. Sjekk at IndexNow-jobben gir 200/202, og at `https://finnord.no/ord/blå/` (æøå i adressen) virker.

## Backlogg (vekst, prioritert)
1. **Lansering på eget domene** (over). Ingenting rangerer før NOINDEX er borte.
2. ~~Rim etter uttale med NB Uttale~~ (gjort 2026-11-27). Videre: velg den vanligste uttalen når det finnes flere, vurder valg av dialekt (vestnorsk, trøndersk, nordnorsk finnes i NB Uttale), og nynorske uttaler for ord som bare finnes på nynorsk.
3. **Landingssider ut fra faktiske søk:** les `sok/*`-hendelser og Search Console, lag sider bare for mønstre med etterspørsel (f.eks. «ord på 5 bokstaver som starter på s», «ord som slutter på -maske»). Ingen masseproduksjon.
4. **Sesong:** ~~jul, nyttår, bursdag~~ (gjort 2026-11-27, temaene ligger i `PAGES.rimThemes`). Videre: konfirmasjon, 17. mai og bryllup før april, påske før mars. Ingen ferdigskrevne vers. Kjent svakhet: tallord som «tretti», «førti» får feil rim (trykk), derfor ikke med.
5. **Nynorske landingssider** (`/nn/starter-pa/…`) hvis Search Console viser nynorsk etterspørsel.
6. **Fart og bruk:** service worker som gjør søket brukbart uten nett (PWA), «nylige søk» lokalt, tastatursnarveier, del-lenke for søk.
7. **Synonymer** fra åpne kilder (f.eks. Norwegian WordNet, sjekk lisens) – «annet ord for» har stort volum, men AI-svar-risiko.
8. **Utskrift:** utskriftsvennlige ordlister (staveord, ord med dobbel konsonant) – samarbeid med skrivutark.no.
9. **Kvalitet:** rapporter rare rim/ord fra brukere via GitHub-issues; finjuster `STRESSED`/`UNSTRESSED` i `norsk.js`.
10. **Wordfeud-modus** bare hvis NSF gir tillatelse (e-post via eieren).
