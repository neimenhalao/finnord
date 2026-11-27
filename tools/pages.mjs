// Tekster og utvalg for landingssider og faste sider. Alt er skrevet for Finnord.

export const PAGES = {
  startNotes: {
    c: 'Ord på C er nesten alltid lånord, og mange av dem skrives i dag med k eller s på norsk.',
    q: 'Q brukes nesten bare i lånord og navn, så lista er kort.',
    w: 'W finnes nesten bare i lånord fra engelsk og tysk.',
    x: 'X er sjelden i norske ord og brukes mest i lånord og fagord.',
    z: 'Z finnes mest i lånord, og mange av dem kan også skrives med s.',
    y: 'Mange ord på Y er gamle norske ord, som ytre, yngre og yrke.',
    æ: 'Det finnes ikke så mange ord som starter på Æ, men flere av dem er svært vanlige.',
    ø: 'Ø står først i mange vanlige ord, som øye, øke og ønske.',
    å: 'Å er både en egen bokstav og et eget ord, og mange ord starter med den.',
  },
  endNotes: {
    w: 'Ord som slutter på W er nesten alltid lånord.',
    c: 'Ord som slutter på C er stort sett lånord og forkortelser som har blitt vanlige ord.',
  },
  // [endelse, forklaring]
  suffixes: [
    ['else', 'Endelsen -else lager substantiv av verb, for eksempel forelske → forelskelse og bekrefte → bekreftelse.'],
    ['het', 'Endelsen -het lager substantiv av adjektiv, for eksempel kjærlig → kjærlighet og frisk → friskhet.'],
    ['ing', 'Endelsen -ing lager substantiv av verb, for eksempel regjere → regjering.'],
    ['ning', 'Endelsen -ning lager substantiv av verb, for eksempel bygge → bygning.'],
    ['sjon', 'Ord på -sjon er lånord, ofte fra latin eller fransk, som stasjon og informasjon.'],
    ['lig', 'Ord på -lig er som regel adjektiv, som vennlig, farlig og hyggelig.'],
    ['isk', 'Ord på -isk er som regel adjektiv, som teknisk, praktisk og politisk.'],
    ['skap', 'Endelsen -skap lager substantiv, som vennskap, kunnskap og selskap.'],
    ['dom', 'Endelsen -dom lager substantiv, som barndom, ungdom og sykdom.'],
    ['ere', 'Mange verb som slutter på -ere er lånord, som studere og reparere.'],
    ['ist', 'Ord på -ist betegner ofte en person, som turist, artist og pianist.'],
    ['eri', 'Ord på -eri betegner ofte et sted eller en virksomhet, som bakeri og fiskeri.'],
    ['tet', 'Ord på -tet er lånord, som kvalitet og universitet.'],
    ['ment', 'Ord på -ment er lånord, som dokument og parlament.'],
    ['ende', 'Mange ord på -ende er presens partisipp av verb, som gående og spennende.'],
    ['inne', 'Endelsen -inne lager ord for kvinner, som venninne og lærerinne.'],
    ['ig', 'Ord på -ig er som regel adjektiv, som viktig, ferdig og lykkelig.'],
    ['er', 'Mange ord på -er er personbetegnelser, som lærer, baker og løper.'],
  ],
  contains: [
    ['c', 'C finnes mest i lånord.'],
    ['q', 'Q er den sjeldneste bokstaven i norske ord.'],
    ['w', 'W finnes mest i lånord fra engelsk.'],
    ['x', 'X finnes mest i lånord og fagord.'],
    ['z', 'Z finnes mest i lånord, som pizza og jazz.'],
  ],
  // Ord vi alltid vil ha egen rimside for (høytider, kort og vers)
  mustRhyme: ['jul', 'dag', 'deg', 'meg', 'hus', 'sol', 'venn', 'gave', 'pakke', 'snø', 'nisse', 'hjerte', 'kjærlighet', 'bursdag', 'konfirmasjon',
    'sommer', 'vinter', 'høst', 'vår', 'natt', 'glad', 'fin', 'liv', 'tid', 'mor', 'far', 'barn', 'jente', 'gutt', 'stjerne', 'kake', 'fest', 'bryllup',
    'skole', 'mamma', 'pappa', 'tre', 'lys', 'fred', 'ferie', 'hei', 'god', 'år', 'nå', 'vei', 'land', 'sted', 'tusen', 'takk', 'ord'],

  // Temasider med rimord (ingen ferdigskrevne vers). Ord som mangler i ordlista eller har få rim, hoppes over i bygget.
  rimThemes: [
    {
      slug: 'jul', name: 'jul', h1: 'Rim til jul og julegaver',
      title: 'Rim til jul og julegaver – rimord til julegaverim | Finnord',
      description: 'Ord som rimer på jul, gave, pakke, nisse, snø, ribbe og andre juleord. Finn rimordene til julegaverimet, julekortet eller julesangen.',
      intro: 'Skal du skrive rim på julegaven eller et vers i julekortet? Her er juleord med de vanligste ordene som rimer på dem. Trykk på et ord for å se alle rimene. Et godt julegaverim hinter om hva som er i pakken uten å røpe det, så begynn gjerne med ordet for gaven og finn rim på det i søket.',
      groups: [
        ['Julen', ['jul', 'julaften', 'advent', 'kalender', 'nisse', 'engel', 'stjerne', 'lys', 'tre', 'gran', 'kirke', 'klokke', 'fred']],
        ['Gaven', ['gave', 'pakke', 'sokk', 'ønske', 'takk', 'glede', 'bok', 'lue', 'votter', 'skjerf']],
        ['Julematen', ['pinnekjøtt', 'grøt', 'mandel', 'kake', 'pepperkake', 'marsipan', 'mat', 'bord', 'sild']],
        ['Vinteren', ['snø', 'vinter', 'kald', 'frost', 'is', 'rein', 'slede', 'ski', 'natt', 'mørke']],
        ['Til den som får gaven', ['deg', 'meg', 'venn', 'mor', 'far', 'mamma', 'pappa', 'bestemor', 'bestefar', 'barn', 'hjerte', 'kos', 'glad', 'god']],
      ],
    },
    {
      slug: 'nyttar', name: 'nyttår', h1: 'Rim til nyttår',
      title: 'Rim til nyttår – ord som rimer på år, nytt, skål og rakett | Finnord',
      description: 'Rimord til nyttårstalen, nyttårshilsenen eller festkortet: ord som rimer på år, nytt, skål, rakett, midnatt, ønske og lykke.',
      intro: 'Nyttårshilsen, tale eller kort til nyttårsfesten? Her er ord som hører nyttåret til, med de vanligste rimene på hvert av dem. Trykk på et ord for å se alle rimene.',
      groups: [
        ['Nyttårsaften', ['nyttår', 'år', 'nytt', 'ny', 'gammel', 'midnatt', 'tolv', 'klokke', 'natt', 'rakett', 'skål', 'fest', 'kyss']],
        ['Ønsker for året', ['ønske', 'håp', 'lykke', 'start', 'tid', 'plan', 'fred', 'helse', 'glede', 'takk']],
      ],
    },
    {
      slug: 'bursdag', name: 'bursdag', h1: 'Rim til bursdag',
      title: 'Rim til bursdag – rimord til bursdagsvers og kort | Finnord',
      description: 'Ord som rimer på bursdag, kake, gave, år og alder. Finn rimordene til bursdagsverset, kortet eller sangen.',
      intro: 'Skal du skrive bursdagsvers, en hilsen i kortet eller en sang til festen? Her er bursdagsord og tall med de vanligste rimene. Trykk på et ord for å se alle rimene.',
      groups: [
        ['Bursdagen', ['bursdag', 'dag', 'fest', 'kake', 'lys', 'gave', 'pakke', 'sang', 'hurra', 'gratulere', 'feire', 'ballong']],
        ['Alder', ['år', 'gammel', 'ung', 'alder', 'ti', 'tjue']],
        ['Til bursdagsbarnet', ['deg', 'venn', 'mor', 'far', 'mamma', 'pappa', 'barn', 'jente', 'gutt', 'glad', 'god', 'fin', 'hjerte']],
      ],
    },
  ],

  textPages({ u, prepared, counts }) {
    const n = (x) => x.toLocaleString('nb-NO');
    return [
      {
        path: '/om/', title: 'Om Finnord – kilder, lisenser og metode | Finnord',
        description: 'Hvordan Finnord virker, hvor ordene kommer fra, hvordan vi sorterer etter vanlighet og finner rim, og hvilke lisenser dataene har.',
        body: `<h1>Om Finnord</h1>
<p class="lead">Finnord er en rask og ryddig ordfinner for norsk. Den er laget for kryssord, rim, ordspill, skolearbeid og alle som leter etter et ord.</p>
<h2>Hva du kan gjøre</h2>
<ul>
<li>Finne ord som starter på, slutter på eller inneholder bestemte bokstaver.</li>
<li>Løse kryssord med mønster: <code>??k?e</code>.</li>
<li>Finne ord som kan lages av bestemte bokstaver.</li>
<li>Finne rim, sortert etter stavelser og vanlighet.</li>
<li>Se bøyning og en kort forklaring av ordet, med lenke til hele artikkelen på ordbøkene.no.</li>
</ul>
<p>Søket skjer i nettleseren din. Ordlistene lastes ned i små biter første gang du søker, og etter det går søket uten ny kontakt med serveren.</p>
<h2>Kilder og lisenser</h2>
<ul>
<li><b>Ordliste og bøyning:</b> Norsk ordbank (Språkbanken ved Nasjonalbiblioteket, UiB og Språkrådet), <a href="https://creativecommons.org/licenses/by/4.0/deed.no">CC BY 4.0</a>. Vi henter ordbanken slik den brukes i Bokmålsordboka og Nynorskordboka.</li>
<li><b>Forklaringer:</b> Bokmålsordboka / Nynorskordboka, Universitetet i Bergen og Språkrådet, <a href="https://ordbokene.no">ordbøkene.no</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.no">CC BY 4.0</a>. Vi viser bare de første betydningene, og vi har forkortet lange forklaringer. Hele artikkelen finner du på ordbøkene.no.</li>
<li><b>Uttale og rim:</b> NB Uttale, Språkbanken ved Nasjonalbiblioteket, <a href="https://creativecommons.org/publicdomain/zero/1.0/deed.no">CC0</a>. Vi bruker den østnorske uttalen.</li>
<li><b>Vanlighet:</b> N-gram for bokmål og nynorsk fra Språkbanken (Norsk aviskorpus og NST), <a href="https://creativecommons.org/publicdomain/zero/1.0/deed.no">CC0</a>. Vi teller hvor ofte grunnformen og de bøyde formene som bare hører til ordet, står i avistekst.</li>
</ul>
<p>Finnord er ikke laget av eller godkjent av Universitetet i Bergen, Språkrådet eller Nasjonalbiblioteket. Feil i ordlistene eller på sidene er våre.</p>
<p>Datagrunnlaget er hentet ${prepared}. Det inneholder ${n(counts.bm)} ord på bokmål og ${n(counts.nn)} på nynorsk. ${n(counts.words)} vanlige ord har egen side, og ${n(counts.rim)} ord har egen rimside.</p>
<h2>Slik finner vi rim</h2>
<p>Rimene bygger på uttalen. Vi bruker <a href="https://www.nb.no/sprakbanken/ressurskatalog/oai-nb-no-sbr-79/">NB Uttale</a> fra Språkbanken, et uttaleleksikon med rundt 785 000 ordformer, og den østnorske uttalen der. To ord rimer når lydene er like fra vokalen med det siste trykket og ut ordet. Derfor rimer «bord» på «stor», «god» på «tro» og «juletre» på «tre».</p>
<p>Noen ord, særlig mange nynorske ord, finnes ikke i uttaleleksikonet. For dem finner vi rim ut fra stavemåten med enkle regler. Vi ser på vokalen i den siste trykktunge stavelsen og ut ordet, og vi regner med stum d («god»), at «eg» uttales «ei» og at «land» rimer på «mann». Sammensatte ord rimer på det siste leddet. Andre dialekter kan rime annerledes, så les rimet høyt.</p>
<h2>Hva som ikke er med</h2>
<p>Vi sjekker ikke om ord er gyldige i Wordfeud eller Scrabble. Egennavn, forkortelser og faste uttrykk er ikke med i søket.</p>
<h2>Kontakt</h2>
<p>Har du funnet en feil eller savner du noe? Skriv til oss på <a href="https://github.com/neimenhalao/finnord/issues">GitHub</a>.</p>`,
      },
      {
        path: '/personvern/', title: 'Personvern | Finnord',
        description: 'Finnord bruker ikke informasjonskapsler for sporing og samler ikke inn personopplysninger.',
        body: `<h1>Personvern</h1>
<p class="lead">Kort sagt: Finnord bruker ikke informasjonskapsler for sporing, har ingen innlogging og samler ikke inn personopplysninger om deg.</p>
<h2>Søk</h2>
<p>Søkene dine skjer i nettleseren din. Ordlistene lastes ned som vanlige filer, og det du skriver i søkefeltet sendes ikke til oss.</p>
<h2>Besøksstatistikk</h2>
<p>Vi kan bruke <a href="https://www.goatcounter.com/">GoatCounter</a> til å telle sidevisninger. GoatCounter bruker ikke informasjonskapsler og lagrer ikke IP-adresser. Vi ser bare samlede tall: hvilke sider som blir lest, hvilken søketype som brukes, omtrent hvor besøkende kommer fra (land, nettleser, skjermstørrelse) og hvilke nettsteder som lenker til oss. Når du søker etter vanlige bokstavkombinasjoner (for eksempel «ord som starter på sk»), kan vi telle søketypen og bokstavene, men aldri noe som knyttes til deg.</p>
<h2>Lagring i nettleseren</h2>
<p>Valget ditt mellom bokmål og nynorsk huskes i nettleserens lokale lagring på din enhet. Det sendes ikke til oss, og du kan slette det ved å tømme nettstedsdata i nettleseren.</p>
<h2>Drift</h2>
<p>Nettstedet ligger på GitHub Pages. GitHub kan behandle tekniske data som IP-adresse i serverlogger for sikkerhet og drift, se <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHubs personvernerklæring</a>.</p>
<h2>Annonser</h2>
<p>Det er ingen annonser på Finnord i dag. Hvis det kommer annonser senere, oppdaterer vi denne siden og spør om samtykke før det brukes informasjonskapsler.</p>`,
      },
    ];
  },
};
