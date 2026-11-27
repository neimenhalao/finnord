# Kommersialisering – Finnord (finnord.no)

Mål: tjene penger når siden har over 100 000 sidevisninger i måneden, uten at den blir en rotete annonseside. Det er det som skiller oss fra markedslederen. Alt står personlig på eieren til det kommer inntekter (se `nettsteder/COO.md`).

## Utgangspunkt
- **Publikum:** voksne kryssordløsere (mange 50+), ordspillere, elever og lærere, og folk som skriver vers og kort (topp i desember og mai).
- **Atferd:** mange søk per besøk. Hvert søk på en landingsside eller ordside er en sidevisning, men søk i selve søkefeltet er det ikke (det skjer i nettleseren). Ved behov kan vi telle søk som virtuelle sidevisninger i GoatCounter (gjøres allerede som hendelser), men annonsenettverk teller bare ekte sidevisninger.
- **Lisenser:** Norsk ordbank, ordbøkene.no (CC BY 4.0) og Språkbanken (CC0) tillater kommersiell bruk med kreditering. Krediteringen må stå også i en betalt versjon.

## 1. Annonser ved volum (hovedvei)
- **Når:** fra rundt 30 000–50 000 sidevisninger i måneden. Under det gir annonser lite og skader opplevelsen.
- **Hvordan:**
  1. Google AdSense først (krever eget domene, personvernside og samtykkeløsning, IAB TCF v2.2 CMP for EØS). Bruk Googles egen CMP eller en gratis sertifisert CMP.
  2. Ved over 100 000 sidevisninger: søk om et premium-nettverk med norsk etterspørsel (f.eks. Adnami/Schibsted-partnere, Ezoic eller tilsvarende header bidding). Velg det som gir best RPM uten å gjøre siden treg.
- **Plassering (maks 2–3 per side):** én enhet under søkeresultatene, én i ordlistene etter første gruppe, og én «sticky» nederst på mobil bare på landingssider. Ingen annonser over søkefeltet, ingen pop-ups og ingen automatiske videoer.
- **Anslag:** norsk RPM for denne typen innhold er grovt 30–80 kr per 1 000 sidevisninger med samtykke (lavere uten). Ved 100 000 sidevisninger blir det rundt 3 000–8 000 kr i måneden, og beløpet skalerer lineært. Desember og påske gir høyere RPM.
- **Krav før start:** oppdater `/personvern/`, legg inn CMP, mål at Core Web Vitals holder seg grønne, og test på mobil.

## 2. Annonsefri premium (tilleggsvei)
- **Tilbud:** «Finnord uten annonser» til 29 kr per måned eller 249 kr per år. Med: ingen annonser, lagrede søk og favorittlister, utskrift av ordlister, og eventuelle ekstrafunksjoner (se under).
- **Teknikk:** Stripe Checkout eller Vipps (eierens konto) og en liten server (Cloudflare Worker eller Vercel) som gir en lisensnøkkel som lagres i nettleseren. Ingen innlogging nødvendig i første versjon.
- **Når:** først etter at annonser er på, ellers er det ingenting å betale seg bort fra. Gratisversjonen skal alltid ha alle søk.

## 3. Andre veier
- **Wordfeud/Scrabble-modus** med NSF-ordlista hvis Norsk Scrabbleforbund gir tillatelse (e-post fra eieren). Kan være en premiumfunksjon, men bare hvis lisensen tillater det.
- **Rim etter uttale:** NB Uttale står nå oppført som CC0 i Språkbankens ressurskatalog (sjekket 2026-11-27). Det gir bedre rim enn konkurrentene. Det er ikke en inntektskilde i seg selv, men gjør siden mer verdt å komme tilbake til. Tas inn når COO har godkjent lisensen.
- **Sesongsponsor:** én tydelig merket sponsor på rim-sidene i desember (gavebutikk, kortprodusent) og på konfirmasjonsrim i april–mai. Bare én om gangen, med fast pris per uke.
- **Skole:** utskriftsvennlige ordlister (staveord, ord med dobbel konsonant) som et samarbeid med skrivutark.no i porteføljen. Gir krysslenking og muligens lærerabonnement der.
- **Lisens/API:** frekvenssorterte ordlister og rimnøkler som en enkel betalt API for apputviklere. Rådataene er åpne, så verdien ligger i bearbeidingen og driften. Lite volum, lav prioritet.
- **Ikke aktuelt:** affiliate med lav relevans, salg av data om brukere og «Bli medlem»-press i gratisversjonen.

## Rekkefølge
1. Nå til 30k sidevisninger: ingen inntekt. Bygg trafikk, mål hvilke sider som virker.
2. 30–50k: AdSense med CMP, 1–2 plasseringer.
3. Over 100k: premium-nettverk, annonsefri premium og sesongsponsor i desember.
4. Når det kommer inntekter: flytt eierskap til selskap (eierens beslutning).
