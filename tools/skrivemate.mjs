// Skrivemåter folk søker på («mottatt eller motatt»). Listen er satt sammen for hånd for Finnord, ut fra søk i Search Console
// og kjente feilmønstre. tools/sjekk-skrivemate.mjs (kjøres også i bygget) kontrollerer den mot ordboksdataene.
//
// FEIL: [ordside, riktig form, [feil former], valg]. Feil form finnes verken på bokmål eller nynorsk, heller ikke bøyd.
// BEGGE: [ordsider, [former], valg]. Formene er likestilte: samme artikkel i Bokmålsordboka eller samme bøyningsform av ordet.
// ULIKE: [ordside(r), overskrift, forklaring]. Begge er ord, men betyr ikke det samme.
// valg: s = folk søker på spørsmålet, så tittelen på ordsiden stiller det også. nn = nynorske ordsider som får svaret.

export const FEIL_GRUPPER = [
  {
    h: 'Én konsonant foran -t',
    regel: 'Ord på dobbel konsonant mister som regel den ene når de får endelsen -t: snill blir snilt, og fylle blir fylt. Noen få ord beholder begge, for eksempel full, som blir fullt.',
    par: [
      ['snill', 'snilt', ['snillt'], { s: 1 }], ['fylle', 'fylt', ['fyllt'], { s: 1, nn: ['fylle'] }], ['vill', 'vilt', ['villt'], { s: 1, nn: ['vilt'] }],
      ['bestille', 'bestilt', ['bestillt'], { s: 1, nn: ['bestille'] }], ['falle', 'falt', ['fallt']], ['kalle', 'kalt', ['kallt']], ['trygg', 'trygt', ['tryggt']],
      ['grønn', 'grønt', ['grønnt']], ['spille', 'spilt', ['spillt']], ['stille', 'stilt', ['stillt']], ['skille', 'skilt', ['skillt']], ['sann', 'sant', ['sannt']],
      ['sunn', 'sunt', ['sunnt']], ['kjenne', 'kjent', ['kjennt']], ['all', 'alt', ['allt']], ['glemme', 'glemt', ['glemmt']], ['bestemme', 'bestemt', ['bestemmt']],
      ['dømme', 'dømt', ['dømmt']], ['begynne', 'begynt', ['begynnt']], ['trykke', 'trykt', ['trykkt']], ['spesiell', 'spesielt', ['spesiellt']], ['generell', 'generelt', ['generellt']],
      ['aktuell', 'aktuelt', ['aktuellt']], ['individuell', 'individuelt', ['individuellt']], ['reell', 'reelt', ['reellt']], ['eventuell', 'eventuelt', ['eventuellt']],
      ['proff', 'proft', ['profft'], { s: 1, nn: ['proff'] }],
    ],
  },
  {
    h: 'Husk dobbel konsonant',
    regel: 'Her mangler det ofte en konsonant. I sammensatte ord hjelper det å se på delene: mot + tatt, til + legg og unn + skyld.',
    par: [
      ['motta', 'mottatt', ['motatt'], { s: 1 }], ['alltid', 'alltid', ['altid'], { s: 1 }], ['videre', 'videre', ['vidre'], { s: 1 }], ['tillegg', 'tillegg', ['tilegg'], { s: 1 }],
      ['nettopp', 'nettopp', ['nettop']], ['stopp', 'stopp', ['stop']], ['parallell', 'parallell', ['parallel']], ['ressurs', 'ressurs', ['resurs']], ['korridor', 'korridor', ['koridor']],
      ['rapport', 'rapport', ['raport']], ['dessverre', 'dessverre', ['desverre']], ['dessuten', 'dessuten', ['desuten']], ['annonse', 'annonse', ['anonse']],
      ['abonnement', 'abonnement', ['abonement']], ['akkurat', 'akkurat', ['akurat']], ['appelsin', 'appelsin', ['apelsin']], ['ballong', 'ballong', ['balong']], ['billett', 'billett', ['bilett']],
      ['forresten', 'forresten', ['foresten']], ['fortsatt', 'fortsatt', ['forsatt']], ['grammatikk', 'grammatikk', ['gramatikk']], ['innom', 'innom', ['inom']], ['irritere', 'irritere', ['iritere']],
      ['karriere', 'karriere', ['kariere']], ['kommentar', 'kommentar', ['komentar']], ['konkurranse', 'konkurranse', ['konkuranse']], ['kollisjon', 'kollisjon', ['kolisjon']],
      ['kvittering', 'kvittering', ['kvitering']], ['plattform', 'plattform', ['platform']], ['program', 'programmet', ['programet']], ['sannsynlig', 'sannsynlig', ['sansynlig']],
      ['sannsynligvis', 'sannsynligvis', ['sansynligvis']], ['terrasse', 'terrasse', ['terasse']], ['tillatelse', 'tillatelse', ['tilatelse']], ['tillate', 'tillatt', ['tilatt']],
      ['unnskyld', 'unnskyld', ['unskyld']], ['unnskyldning', 'unnskyldning', ['unskyldning']], ['unntak', 'unntak', ['untak']], ['vennlig', 'vennlig', ['venlig']], ['pluss', 'pluss', ['plus']],
      ['fellesskap', 'fellesskap', ['felleskap']], ['inntrykk', 'inntrykk', ['intrykk']], ['overraske', 'overrasket', ['overasket']], ['overraskelse', 'overraskelse', ['overaskelse']],
      ['arrangement', 'arrangement', ['arangement']], ['arrangere', 'arrangere', ['arangere']], ['attraktiv', 'attraktiv', ['atraktiv']], ['effektiv', 'effektiv', ['efektiv']],
      ['kompromiss', 'kompromiss', ['kompromis']], ['tilstrekkelig', 'tilstrekkelig', ['tilstrekelig']], ['øyeblikk', 'øyeblikk', ['øyeblik', 'øyblikk']], ['opptatt', 'opptatt', ['optatt']],
      ['innlegg', 'innlegg', ['inlegg']], ['innhold', 'innhold', ['inhold']], ['litteratur', 'litteratur', ['literatur']], ['minutt', 'minutt', ['minut']], ['prinsipp', 'prinsipp', ['prinsip']],
      ['rekruttere', 'rekruttere', ['rekrutere']], ['intelligent', 'intelligent', ['inteligent']], ['intelligens', 'intelligens', ['inteligens']], ['assistent', 'assistent', ['asistent']],
      ['aggressiv', 'aggressiv', ['agressiv']], ['allergi', 'allergi', ['alergi']], ['allergisk', 'allergisk', ['alergisk']], ['allerede', 'allerede', ['alerede']], ['forskjell', 'forskjell', ['forskjel']],
      ['forskjellig', 'forskjellig', ['forskjelig']], ['kunnskap', 'kunnskap', ['kunskap']], ['kommunikasjon', 'kommunikasjon', ['komunikasjon']], ['kontroll', 'kontroll', ['kontrol']],
      ['korrekt', 'korrekt', ['korekt']], ['unngå', 'unngå', ['ungå']], ['dilemma', 'dilemma', ['dilema']], ['passasjer', 'passasjer', ['pasasjer']], ['regissør', 'regissør', ['regisør']],
      ['tallerken', 'tallerken', ['talerken']], ['millimeter', 'millimeter', ['milimeter']], ['rettssak', 'rettssak', ['rettsak']],
    ],
  },
  {
    h: 'Bare én konsonant',
    regel: 'Her blir det ofte skrevet en konsonant for mye.',
    par: [
      ['foran', 'foran', ['forran'], { s: 1 }], ['lærerik', 'lærerikt', ['lærerrikt']], ['tillit', 'tillit', ['tillitt']], ['takknemlig', 'takknemlig', ['takknemmelig']], ['nemlig', 'nemlig', ['nemmelig']], ['prosess', 'prosess', ['prossess']],
      ['medlemskap', 'medlemskap', ['medlemsskap']], ['adresse', 'adresse', ['addresse']], ['bagasje', 'bagasje', ['baggasje']], ['anledning', 'anledning', ['annledning']], ['balanse', 'balanse', ['ballanse']],
      ['helvete', 'helvete', ['helvette']], ['profesjonell', 'profesjonell', ['proffesjonell']], ['professor', 'professor', ['proffesor']], ['samarbeid', 'samarbeid', ['sammarbeid']], ['uansett', 'uansett', ['uannsett']],
      ['vanskelig', 'vanskelig', ['vannskelig']], ['moro', 'moro', ['morro']], ['komme', 'kom', ['komm']], ['igjen', 'igjen', ['igjenn']], ['intakt', 'intakt', ['inntakt']], ['vakker', 'vakre', ['vakkre']],
      ['bryllup', 'bryllupet', ['brylluppet']], ['renovere', 'renovere', ['rennovere']], ['disiplin', 'disiplin', ['dissiplin']], ['matematikk', 'matematikk', ['mattematikk']], ['overalt', 'overalt', ['overallt']],
      ['diskusjon', 'diskusjon', ['disskusjon']], ['diskutere', 'diskutere', ['disskutere']], ['misbruk', 'misbruk', ['missbruk']], ['misforståelse', 'misforståelse', ['missforståelse']], ['mislykkes', 'mislykkes', ['misslykkes']],
    ],
  },
  {
    h: 'Feil vokal eller æ',
    regel: 'Uttalen lurer mange til å skrive en annen vokal enn den riktige. Se på slektninger av ordet: færre hører sammen med få og færrest.',
    par: [
      ['færre', 'færre', ['ferre'], { s: 1, nn: ['færre'] }], ['herlig', 'herlig', ['hærlig'], { s: 1 }], ['nærmere', 'nærmere', ['nermere'], { s: 1 }], ['verre', 'verre', ['værre'], { s: 1 }], ['verst', 'verst', ['værst']], ['gjerne', 'gjerne', ['gjærne']],
      ['ærlig', 'ærlig', ['erlig']], ['særlig', 'særlig', ['serlig']], ['ærend', 'ærend', ['erend']], ['separat', 'separat', ['seperat']], ['reparasjon', 'reparasjon', ['reperasjon']], ['parentes', 'parentes', ['parantes']],
      ['offisiell', 'offisiell', ['offesiell']], ['spesifikk', 'spesifikk', ['spesefikk', 'spesifik']], ['inspirere', 'inspirere', ['insperere']], ['populær', 'populær', ['populer']], ['sjåfør', 'sjåfør', ['sjafør']],
      ['debut', 'debut', ['deby']], ['hjelpe', 'hjulpet', ['hjelpet']], ['stjele', 'stjålet', ['stjelt']],
    ],
  },
  {
    h: 'sj, skj og kj',
    regel: 'Lyden er nesten den samme i mange dialekter, så skrivemåten må læres ord for ord.',
    par: [
      ['sjelden', 'sjelden', ['skjelden']], ['sjef', 'sjef', ['skjef']], ['sjokolade', 'sjokolade', ['skjokolade']], ['kjedelig', 'kjedelig', ['skjedelig']], ['kjærlighet', 'kjærlighet', ['skjærlighet']],
      ['skjellsettende', 'skjellsettende', ['sjelsettende']], ['nysgjerrig', 'nysgjerrig', ['nyskjerrig', 'nysgjerig']],
    ],
  },
  {
    h: 'En bokstav for lite, for mye eller på feil plass',
    regel: 'Dette er ord der en lyd ikke høres godt, eller der et lignende ord smitter over.',
    par: [
      ['foreløpig', 'foreløpig', ['foreløbig'], { s: 1 }], ['annerledes', 'annerledes', ['anderledes'], { s: 1 }], ['hovedsakelig', 'hovedsakelig', ['hovedsaklig'], { s: 1 }], ['container', 'container', ['kontainer'], { s: 1 }],
      ['nummer', 'numrene', ['nummerene'], { s: 1 }], ['skikkelig', 'skikkelig', ['sikkelig']], ['trilogi', 'trilogi', ['triologi']], ['restaurant', 'restaurant', ['restaurang', 'resturant']], ['interessant', 'interessant', ['intressant', 'interresant']],
      ['interesse', 'interesse', ['intresse', 'interresse']], ['interessert', 'interessert', ['intressert', 'interresert']], ['apropos', 'apropos', ['apropo']], ['fremdeles', 'fremdeles', ['fremdels']], ['kanskje', 'kanskje', ['kansje']],
      ['kontingent', 'kontingent', ['kontigent']], ['selvfølgelig', 'selvfølgelig', ['selfølgelig']], ['temperatur', 'temperatur', ['tempratur']], ['gjøre', 'gjort', ['gjordt']], ['giftermål', 'giftermål', ['giftemål']],
      ['laboratorium', 'laboratorium', ['laboratorie']], ['kriterium', 'kriterium', ['kriterie']], ['territorium', 'territorium', ['territorie']], ['mysterium', 'mysterium', ['mysterie']], ['årevis', 'årevis', ['åresvis']], ['timevis', 'timevis', ['timesvis']],
      ['noenlunde', 'noenlunde', ['nogenlunde']], ['sinnssyk', 'sinnssyk', ['sinnsyk']], ['forståelig', 'forståelig', ['forstålig']], ['egen', 'egne', ['egene']], ['jubileum', 'jubileet', ['jubileumet']],
      ['uavhengig', 'uavhengig', ['uavhenig']], ['initiativ', 'initiativ', ['inisiativ']], ['imidlertid', 'imidlertid', ['imidlertidig']], ['original', 'original', ['orginal']], ['perspektiv', 'perspektiv', ['prespektiv']],
      ['prioritere', 'prioritere', ['priotere']], ['tilgjengelig', 'tilgjengelig', ['tilgjenglig']], ['koordinere', 'koordinere', ['kordinere']], ['konstatere', 'konstatere', ['konstantere']], ['religiøs', 'religiøs', ['religøs']],
      ['oversiktlig', 'oversiktlig', ['oversiktelig']], ['egentlig', 'egentlig', ['egentelig']], ['tydelig', 'tydelig', ['tydlig']], ['utenom', 'utenom', ['udenom']], ['unne', 'unt', ['undt']],
    ],
  },
];

export const BEGGE = [
  [['bestå'], ['besto', 'bestod'], { s: 1 }], [['forstå'], ['forsto', 'forstod'], { s: 1 }], [['misforstå'], ['misforsto', 'misforstod'], { s: 1 }], [['oppstå'], ['oppsto', 'oppstod']], [['fremstå'], ['fremsto', 'fremstod']], [['bistå'], ['bisto', 'bistod']],
  [['oppgi'], ['oppga', 'oppgav'], { s: 1 }], [['gi'], ['ga', 'gav']], [['atferd', 'adferd'], ['atferd', 'adferd'], { s: 1 }], [['deltaker', 'deltager'], ['deltaker', 'deltager'], { s: 1 }], [['mottaker', 'mottager'], ['mottaker', 'mottager']],
  [['oppfølging', 'oppfølgning'], ['oppfølging', 'oppfølgning'], { s: 1 }], [['tilby'], ['tilbød', 'tilbydde'], { s: 1 }], [['anse'], ['anses', 'ansees'], { s: 1 }], [['bygge'], ['bygde', 'bygget']], [['kollega'], ['kolleger', 'kollegaer']], [['konto'], ['kontoer', 'konti']],
  [['framtid', 'fremtid'], ['framtid', 'fremtid']], [['framgang', 'fremgang'], ['framgang', 'fremgang']], [['framgangsmåte', 'fremgangsmåte'], ['framgangsmåte', 'fremgangsmåte']], [['tape'], ['teip', 'tape']], [['adkomst'], ['atkomst', 'adkomst']], [['atskilt', 'adskilt'], ['atskilt', 'adskilt']],
  [['antakelse', 'antagelse'], ['antakelse', 'antagelse']], [['overtakelse', 'overtagelse'], ['overtakelse', 'overtagelse']], [['sein', 'sen'], ['sein', 'sen']], [['sykmeldt', 'sykemeldt'], ['sykmeldt', 'sykemeldt']], [['ferje', 'ferge'], ['ferje', 'ferge']], [['verken', 'hverken'], ['verken', 'hverken']],
  [['overvåking', 'overvåkning'], ['overvåking', 'overvåkning']], [['opprydding', 'opprydning'], ['opprydding', 'opprydning']], [['tilpasning'], ['tilpassing', 'tilpasning']], [['utskifting', 'utskiftning'], ['utskifting', 'utskiftning']], [['utforskning'], ['utforsking', 'utforskning']], [['sprengning'], ['sprenging', 'sprengning']],
  [['rådgivning'], ['rådgiving', 'rådgivning']], [['avgrensning'], ['avgrensing', 'avgrensning']], [['kobling'], ['kopling', 'kobling']], [['økning'], ['øking', 'økning']], [['liknende', 'lignende'], ['liknende', 'lignende']], [['hånd', 'hand'], ['hånd', 'hand']], [['håndball'], ['håndball', 'handball']],
  [['bein', 'ben'], ['bein', 'ben']], [['bru', 'bro'], ['bru', 'bro']], [['treg', 'treig'], ['treg', 'treig']], [['tunnel'], ['tunnel', 'tunell']], [['overfladisk', 'overflatisk'], ['overfladisk', 'overflatisk']], [['milepæl'], ['milepæl', 'milepel']], [['derfra', 'derifra'], ['derfra', 'derifra']], [['fascinere'], ['fascinere', 'fasinere']],
];

export const ULIKE = [
  [['vel', 'vell'], 'Vel eller vell?', 'Skriv <b>vel</b> når du mener «bra», «nok» eller «trolig»: alt vel, vel hjem. <b>Vell</b> er et substantiv og betyr en stor mengde: et vell av farger.', { s: ['vell'] }],
  [['tørr', 'tørre'], 'Tør eller tørr?', '<b>Tør</b> er presens av verbet <i>tørre</i> (våge): jeg tør ikke. <b>Tørr</b> er det motsatte av våt: en tørr klut.', { s: ['tørr', 'tørre'] }],
  [['hviske', 'viske'], 'Hviske eller viske?', 'Å <b>hviske</b> er å snakke lavt, uten stemme. Å <b>viske</b> er å fjerne noe ved å gni: viske ut en strek.', { s: ['hviske', 'viske'] }],
  [['nok'], 'Nok eller nokk?', 'Skriv <b>nok</b> når du mener «tilstrekkelig» eller «trolig»: det er nok mat. <b>Nokk</b> er et helt annet ord og betyr enden av en rundholt på et seilskip.', { s: ['nok'] }],
  [['love', 'låve'], 'Love eller låve?', 'Å <b>love</b> er å gi et løfte. En <b>låve</b> er en bygning på en gård.', { s: ['låve'] }],
  [['overhode', 'overhodet'], 'Overhode eller overhodet?', '<b>Overhodet</b> betyr «i det hele tatt»: det er overhodet ikke sant. Et <b>overhode</b> er en leder: familiens overhode.', { s: ['overhode', 'overhodet'] }],
  [['vant', 'vinne'], 'Vant eller vandt?', 'Skriv <b>vant</b> både i «vant til noe» og «vant kampen». Formen <b>vandt</b> hører til andre, sjeldne ord.', { s: ['vant'] }],
];
