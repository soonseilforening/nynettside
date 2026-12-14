// Central place for external links and content data.
// Swap these URLs for the real Manage2Sail / Rubic links when ready.

export const siteConfig = {
  name: 'Soon Seilforening',
  shortName: 'Soon SF',
  email: 'kontoret@soonsf.no',
  bryggeEmail: 'brygge@soonsf.no',
  address: 'Storgata 29B, 1555 Son',
  profileColor: '#0C1C8C',
  // Sett til false ved lansering (se docs/lansering.md)
  underConstruction: true,
};

export const externalLinks = {
  rubicLogin: 'https://rubic.no/',
  rubicMembership: 'https://rubic.no/',
  rubicSignup:
    'https://app.rubic.no/Account/Signup?organizationID=47373',
  manage2sail: 'https://www.manage2sail.com/',
  weatherWindy: 'https://www.windy.com/?59.524,10.687,10',
  weatherYr: 'https://www.yr.no/nb/v%C3%A6rvarsel/daglig-tabell/1-60234/Norge/Akershus/Vestby/Son',
};

export type NavLink = {
  label: string;
  path: string;
  children?: { label: string; path: string }[];
};

export const navLinks: NavLink[] = [
  { label: 'Hjem', path: '/' },
  {
    label: 'Aktiviteter',
    path: '/aktiviteter',
    children: [
      { label: 'Årshjul', path: '/aktiviteter/arshjul' },
      { label: 'Seilkurs', path: '/aktiviteter/seilkurs' },
    ],
  },
  { label: 'Utleielokale', path: '/utleielokale' },
  { label: 'Gjestebrygge', path: '/gjestebrygge' },
  { label: 'Medlemskap', path: '/medlemskap' },
  { label: 'Nyheter', path: '/nyheter' },
  {
    label: 'Om oss',
    path: '/om-oss',
    children: [
      { label: 'Styret og kontoret', path: '/om-oss/styret' },
      { label: 'Jolle', path: '/om-oss/jolle' },
      { label: 'Kjølbåt-Sport', path: '/om-oss/kjolbat-sport' },
      { label: 'Ladies Sailing', path: '/om-oss/ladies-sailing' },
      { label: 'Drake', path: '/om-oss/drake' },
      { label: 'Årsmøtedokumenter', path: '/om-oss/arsmotedokumenter' },
    ],
  },
];

export type GroupContact = {
  role: string;
  name: string;
  email: string;
};

export type GroupInfo = {
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  targetGroup: string;
  schedule: string;
  location: string;
  contactName: string;
  contactEmail: string;
  contacts?: GroupContact[];
  sportsboatText?: string;
  sportsboatExample?: boolean;
  heroImage?: string;
  heroAlt?: string;
  heroPosition?: string;
  sportsboatImage?: string;
  sportsboatImageAlt?: string;
  rubicGroupIds?: string[];
  example?: boolean;
};

export const groups: GroupInfo[] = [
  {
    slug: 'jolle',
    heroImage: '/bilder/grupper/jolle.jpg',
    heroPosition: '70% 90%',
    heroAlt: 'Optimistjoller på rekke under trening, med hvite seil og seilnumre',
    name: 'Jolle',
    shortDescription:
      'Seiling for barn og ungdom fra 7 til 16 år i Optimist og ILCA – fra første tur i båten til regatta.',
    description:
      'Jollegruppen er for barn og ungdom som vil lære å seile, eller bli enda bedre. Vi har fire treningsgrupper: Optimist nybegynner, Optimist viderekommende, ILCA nybegynner/rekrutt og ILCA viderekommende. Om sommeren trener vi på sjøen, og om vinteren holder vi formen ved like med svømmetrening, slik at alle er trygge i vannet.',
    targetGroup:
      'Barn og ungdom fra 7 til 16 år. Du trenger ingen erfaring for å begynne – nybegynnere er hjertelig velkomne.',
    schedule:
      'Seiltrening: mandag og onsdag kl. 17:30–20:00, april–oktober.\nSvømmetrening: torsdag kl. 16:30–18:00, oktober–april.',
    location: 'Seiltrening ved Seilforeningens brygge. Svømmetrening i Grevlingen svømmehall.',
    contactName: 'Ola Sillerud',
    contactEmail: 'jolle@soonsf.no',
    rubicGroupIds: ['jolle'],
  },
  {
    slug: 'kjolbat-sport',
    heroImage: '/bilder/grupper/kjolbat.jpg',
    heroPosition: '70% 40%',
    heroAlt: 'Kjølbåt i krengning med mannskap i seilerdress i frisk vind',
    sportsboatImage: '/bilder/grupper/sportsbat.jpg',
    sportsboatImageAlt: 'J70-båter med gennaker rundt merket under regatta',
    name: 'Kjølbåt-Sport',
    shortDescription:
      'Onsdagsregattaer vår og høst, medlemsmøter i vinterhalvåret og turer med et sosialt tilsnitt.',
    description:
      'Kjølbåtgruppen arrangerer onsdagsregattaer vår og høst, medlemsmøter i vinterhalvåret og turer med et sosialt tilsnitt.',
    targetGroup:
      'Har du som voksen lyst til å lære deg å seile, er det alltid plass som mannskap under onsdagsregattaen.',
    schedule:
      'Møt opp på brygga til seilforeningen en onsdag klokken 17:30, så får du plass om bord i en av båtene og en praktisk innføring i seiling.',
    location: 'Seilforeningens brygge',
    contactName: 'Mads Francke',
    contactEmail: 'kjolbaat@soonsf.no',
    contacts: [
      { role: 'Leder, kjølbåt', name: 'Mads Francke', email: 'kjolbaat@soonsf.no' },
      { role: 'Leder, sportsbåt', name: 'Jonas Sørlie', email: 'sport@soonsf.no' },
    ],
    rubicGroupIds: ['kjolbat', 'sportsbat'],
    sportsboatText:
      'Sportsbåtgruppen er for seilere i alle aldre som trener i J70 for å delta i regattaer. Gruppen passer for alle fra 16 år og oppover som har lyst til å konkurrere. Vi trener mandag og onsdag kl. 17:30–20:00 fra Seilforeningens brygge.',
  },
  {
    slug: 'ladies-sailing',
    heroImage: '/bilder/grupper/ladies-sailing.jpg',
    heroPosition: '85% 40%',
    heroAlt: 'J70 med Ladies Sailing-mannskap på kryss i frisk bris',
    name: 'Ladies Sailing',
    shortDescription:
      'Seiling for damer i alle aldre og på alle nivåer – på sjøen om sommeren, teori og hygge om vinteren.',
    description:
      'I Ladies Sailing seiler vi SonaR og J70 og trener for å bli trygge og gode seilere. Utenfor sesongen lærer vi mer seilteori og har det hyggelig sammen. Her er det plass både for deg som aldri har seilt og for deg som vil bli bedre.',
    targetGroup: 'Damer i alle aldre og på alle nivåer. Du må være medlem av Soon Seilforening for å delta.',
    schedule: 'Tirsdager kl. 17:30–20:30 i sommerhalvåret.',
    location: 'Seilforeningens brygge',
    contactName: 'Janne Frich Aschjem',
    contactEmail: 'ladies@soonsf.no',
    rubicGroupIds: ['ladies'],
  },
  {
    slug: 'drake',
    heroImage: '/bilder/grupper/drake.jpg',
    heroPosition: '30% 100%',
    heroAlt: 'Drakebåter med fargerike spinnakere under regatta, med bratt skogkledd berg bak',
    name: 'Drake',
    shortDescription:
      'For seilere i alle aldre som vil seile den klassiske Drake-båten – regatta om sommeren, klubbkvelder om vinteren.',
    description:
      'Drake-gruppen er den gruppen i foreningen som har vokst raskest de to siste årene. I sommerhalvåret trener vi og seiler regattaer. Om vinteren har vi klubbkvelder med vedlikehold av båtene og sosialt samvær i vårt flotte lokale, der båtene står oppstilt.',
    targetGroup: 'Alle som er interessert i å seile Drake og ha det moro på regattabanen.',
    schedule:
      'Trening og regattaer i sommerhalvåret, klubbkvelder med vedlikehold om vinteren. Tidspunkter for neste sesong kommer.',
    location: 'Seilforeningen i Son',
    contactName: 'Lars Even Nilssen',
    contactEmail: 'drake@soonsf.no',
    rubicGroupIds: [],
  },
];

export type BoardMember = {
  role: string;
  name: string;
  email: string;
  image: string;
};

export const boardIntro =
  'Soon Seilforening drives av et frivillig styre som dekker foreningens virkeområder og den daglige driften. I tillegg har foreningen en fast ansatt kontormedarbeider i deltidsstilling, som har plass på kontoret på Neptun.';

export const boardMembers: BoardMember[] = [
  { role: 'Styreleder', name: 'Lars Even Nilssen', email: 'leder@soonsf.no', image: '/bilder/styret/styreleder.jpg' },
  { role: 'Nestleder', name: 'Ola Sillerud', email: 'nestleder@soonsf.no', image: '/bilder/styret/nestleder.jpg' },
  { role: 'Styremedlem – Hus', name: 'Dan Richard Isdahl-Engh', email: 'hus@soonsf.no', image: '/bilder/styret/styremedlem-hus.jpg' },
  { role: 'Styremedlem – Brygge', name: 'Torgeir Moringen', email: 'brygge@soonsf.no', image: '/bilder/styret/styremedlem-brygge.jpg' },
  { role: 'Styremedlem – Materiell', name: 'Are Nodland', email: 'materiell@soonsf.no', image: '/bilder/styret/styremedlem-materiell.jpg' },
  { role: 'Styremedlem – Sportsbåt', name: 'Jonas Alexander Sørlie', email: 'sport@soonsf.no', image: '/bilder/styret/styremedlem-sportsbat.jpg' },
  { role: 'Styremedlem – Kjølbåt', name: 'Mads Francke', email: 'kjolbaat@soonsf.no', image: '/bilder/styret/styremedlem-kjolbat.jpg' },
  { role: 'Styremedlem – Ladies Sailing', name: 'Janne Frich Aschjem', email: 'ladies@soonsf.no', image: '/bilder/styret/styremedlem-ladies-sailing.jpg' },
  { role: 'Styremedlem – Økonomi', name: 'Jan Fredrik Håvie', email: 'okonomi@soonsf.no', image: '/bilder/styret/styremedlem-okonomi.jpg' },
  { role: 'Styremedlem', name: 'Siv Marie Stornes', email: 'styremedlem1@soonsf.no', image: '/bilder/styret/styremedlem.jpg' },
  { role: 'Kontormedarbeider', name: 'Ketil Haugland', email: 'kontoret@soonsf.no', image: '/bilder/styret/kontormedarbeider.jpg' },
];

export type QuickLink = {
  id: string;
  label: string;
  description: string;
  icon: 'Trophy' | 'Anchor' | 'ClipboardList' | 'FolderArchive';
  href: string;
};

// Første boks i raden er webkameraet (WebcamCard), de tre andre er lenkene under.
export const quickLinks: QuickLink[] = [
  {
    id: 'gjestebrygge',
    label: 'Gjestebrygge',
    description: 'Informasjon for besøkende båter.',
    icon: 'Anchor',
    href: '/gjestebrygge',
  },
  {
    id: 'medlemskap',
    label: 'Medlemskap',
    description: ' Kontingent, innmelding og utmelding.',
    icon: 'ClipboardList',
    href: '/medlemskap',
  },
  {
    id: 'dokumentarkiv',
    label: 'Om oss',
    description: 'Om foreningen, styret og vedtekter.',
    icon: 'FolderArchive',
    href: '/om-oss',
  },
];

export type CourseItem = {
  id: string;
  title: string;
  level: string;
  description: string;
  duration: string;
  price: string;
  // Påmeldingslenke (f.eks. Rubic). Knappen «Meld deg på kurs» vises bare når denne er satt.
  signupUrl?: string;
  example?: boolean;
};

export const courses: CourseItem[] = [
  {
    id: 'optimist-nybegynner',
    title: 'Nybegynnerkurs Optimist',
    level: 'Barn 7–15 år',
    description:
      'Fra skolestart i august til høstferien trener vi ute på vannet. Etter høstferien er det svømmetrening i Grevlingen flerbrukshall hver torsdag, og etter påske er vi ute på vannet igjen. Vi legger ut informasjon om påmelding til nybegynnerkurset her og i Rubic.',
    duration: 'Mandager og onsdager kl. 17.30–20.00',
    price: '2 000 kr inkl. leie av båt (med forbehold om endring)',
  },
  {
    id: 'peiling-pa-seiling',
    title: 'Peiling på seiling – sommerseilskole',
    level: 'Barn, nybegynnere og viderekommende',
    description:
      'Peiling på seiling er en sommerseilskole som bygger på et godt gjennomarbeidet program fra Norges Seilforbund. Vi tilpasser uken både for barn som prøver seiling for første gang og for dem som har seilt før, og i løpet av uken lærer alle å håndtere en Optimistjolle. Hver dag har sine egne mål, så kunnskapen om seiling og båtliv vokser gjennom uken. Etter en uke med Peiling på seiling er barnet godt rustet til å begynne på seilkurs til høsten.',
    duration: 'Én uke om sommeren: uke 26 eller uke 33',
    price: 'Mer info og påmelding kommer til våren',
  },
  {
    id: 'seilkurs-voksne',
    title: 'Seilkurs for voksne',
    level: 'Voksne, ingen forkunnskaper',
    description:
      'Kurset gir deg grunnleggende kompetanse i å bemanne og håndtere en seilbåt på en trygg måte. Du lærer både praktiske ferdigheter og grunnleggende teori, og vi avslutter med en seiltur der vi øver på det vi har gått gjennom. Kurset er også en sosial arena. Du får en introduksjon til Soon Seilforening og hva du kan gjøre videre, enten du vil seile lengre turer eller være med på regatta. Undervisningen er rolig og grundig, så kurset passer også om du kjenner litt på usikkerhet eller engstelse. Du trenger ingen forkunnskaper.',
    duration: 'Til våren',
    price: 'Mer info og påmelding legges ut i januar',
  },
];

export type VenuePriceRow = {
  label: string;
  price: string;
};

export type VenueGalleryImage = {
  src: string;
  alt: string;
};

export type VenueInfo = {
  name: string;
  intro: string[];
  aboutParagraphs: string[];
  capacity: string[];
  equipment: string[];
  tableware: string[];
  kitchenInfo: string;
  ageLimit: string;
  priceRows: VenuePriceRow[];
  priceNote: string;
  memberDiscount: string;
  timing: string;
  cancellation: string[];
  bookingWindow: string;
  contactEmail: string;
  galleryImages: VenueGalleryImage[];
  heroImage: string;
};

export const venueInfo: VenueInfo = {
  name: 'Neptun',
  intro: [
    'Vårt lokale Neptun leies ut til selskaper, møter og konferanser. Foreningen bruker lokalet selv et par helger i året, men ellers er det tilgjengelig for utleie. Det store og åpne lokalet ble totalrenovert i januar 2021 og ligger på bryggen med flott utsikt utover havnen.',
    'Hos oss kan du tilberede mat og ha med egen drikke.',
    'Et stort og moderne kjøkken hører til lokalet og ble pusset opp i 2020. Send oss en forespørsel via skjemaet nedenfor, så svarer vi om ønsket dato er ledig.',
    'Kontoret er kun bemannet én dag per uke. Det kan derfor ta noen dager før din forespørsel blir besvart.',
  ],
  aboutParagraphs: [
    'Selskapslokalet Neptun består av et stort rom som kan deles av med skillevegg. Det er et tilhørende stort, lyst og moderne kjøkken med egen inngang fra festlokalet og med serveringsluke i veggen mellom rommene.',
    'Lokalet egner seg godt til selskaper og store begivenheter som dåp, konfirmasjon eller bryllup. Det er også godt egnet til møter og konferanser.',
    'Selskapslokalet ligger i andre etasje i huset og har egen veranda ut mot bryggen med fantastisk utsikt over fjorden.',
    'Det er direkte tilgang til lokalet fra bakkeplan. Lokalet er universelt utformet og har HC-toalett.',
  ],
  capacity: [
    'Maks 80 personer (pga. plass)',
    'Kinooppsett: 90 personer',
  ],
  equipment: [
    '19 bord, 75 x 122 cm',
    '80 konferansestoler',
    'Projektor',
    'Lerret',
    'Lydanlegg',
    'Dimbar belysning med tre ulike fargetoner',
  ],
  tableware: [
    'Små tallerkener',
    'Store middagstallerkener',
    'Dype skåler',
    'Vannglass',
    'Champagneglass',
    'Hvitvinsglass',
    'Rødvinsglass',
    'Bestikk',
  ],
  kitchenInfo:
    'Kjøkkenet er utstyrt med en stekeovn med induksjonsplate og en industrioppvaskmaskin med bakker. Det finnes diverse kjøkkenutstyr som kjeler, sleiver, former, serveringsfat og serveringsbestikk.',
  ageLimit:
    'Vi leier ikke ut til grupper der alderen på deltakerne generelt er under 25 år (unntatt barnedåp og konfirmasjoner).',
  priceRows: [
    { label: 'Mandag–torsdag', price: '5 800 kr' },
    { label: 'Mandag–torsdag, halv dag uten kjøkken', price: '3 900 kr' },
    { label: 'Helg, én dag', price: '8 400 kr' },
    { label: 'Helg, to dager', price: '11 000 kr' },
    { label: 'Helg, tre dager', price: '13 600 kr' },
  ],
  priceNote: 'Alle priser er inkludert utvask.',
  memberDiscount:
    'Medlemmer av Soon Seilforening har 1 000 kr i rabatt ved leie til privat arrangement (selskap, konfirmasjon osv.).',
  timing:
    'Leietaker har tilgang til lokalet fra klokken 11:00 den dagen de skal leie og frem til klokken 09:00 neste dag, om ikke annet er avtalt. Det er ikke tillatt å oppholde seg i lokalet mellom klokken 02:00 og 06:00.',
  // Samme regler brukes i e-posten ved avbestilling (apps-script/neptun-foresporsel.gs, AVBESTILLING_FRIST_DAGER)
  cancellation: [
    'Avbestilling 14 dager eller mer før leiedato: du får tilbake hele leiesummen.',
    'Avbestilling senere enn 14 dager før leiedato: du får tilbake 50 % av leiesummen.',
    'Dersom foreningen må avlyse, betaler vi tilbake hele leiesummen.',
    'Avbestilling gjøres skriftlig på e-post til kontoret@soonsf.no. Oppgi referansen fra e-posten du har fått fra oss.',
  ],
  // Oppdateres hvert år sammen med LAST_BOOKABLE_DATE og OPEN_BOOKING_UNTIL i src/lib/rental.ts (se docs/utleie.md)
  bookingWindow:
    'Vi tar imot forespørsler for hele 2027. Du kan også sende forespørsel for 2028, men de settes på venteliste. Booking for 2028 åpner i desember 2027, etter at foreningens egne arrangementer for 2028 er fastsatt.',
  contactEmail: 'kontoret@soonsf.no',
  heroImage: '/bilder/utleielokale/utleielokale-neptun-04.jpg',
  galleryImages: [
    { src: '/bilder/utleielokale/utleielokale-neptun-01.jpg', alt: 'Langbord dekket til selskap, med oransje tulipaner i forgrunnen' },
    { src: '/bilder/utleielokale/utleielokale-neptun-02.jpg', alt: 'Lokalet med enkeltbord og lerret, møteoppsett' },
    { src: '/bilder/utleielokale/utleielokale-neptun-03.jpg', alt: 'Stoler i rader foran lerretet, kinooppsett' },
    { src: '/bilder/utleielokale/utleielokale-neptun-04.jpg', alt: 'Hesteskobord dekket til middag' },
    { src: '/bilder/utleielokale/utleielokale-neptun-05.jpg', alt: 'Langt, dekket bord med blomster og stearinlys' },
    { src: '/bilder/utleielokale/utleielokale-neptun-06.jpg', alt: 'Nærbilde av vinglass og tallerken med Soon Seilforening-logo' },
    { src: '/bilder/utleielokale/utleielokale-neptun-07.jpg', alt: 'Kollasje av kjøkkenet: komfyr, oppvaskbenk og kjøkkenbenk' },
    { src: '/bilder/utleielokale/utleielokale-neptun-08.jpg', alt: 'Skipsklokke på veggen i lokalet' },
    { src: '/bilder/utleielokale/utleielokale-neptun-09.jpg', alt: 'Verandaen mot havnen i solnedgang' },
    { src: '/bilder/utleielokale/utleielokale-neptun-10.jpg', alt: 'Lokalet pyntet til bryllup eller stort selskap' },
  ],
};

export type GuestBerthInfo = {
  heroImage: string;
  heroAlt: string;
  guestIntro: string;
  guestWelcome: string;
  greenSign: string;
  redSign: string;
  greenSignDate: string;
  guestPlacement: string;
  paymentIntro: string;
  vippsNumber: string;
  goMarinaName: string;
  paymentNote: string;
  priceNote: string;
  electricity: string;
  rules: string[];
  responsibility: string;
  memberIntro: string;
  memberPurpose: string;
  memberCriteria: string[];
  winterMooring: string;
  mooringIntro: string;
  mooringRules: string[];
  mooringFigure: string;
  mooringFigureAlt: string;
  contactEmail: string;
};

export const guestBerthInfo: GuestBerthInfo = {
  heroImage: '/bilder/gjestebrygge/gjestebrygge-01.jpg',
  heroAlt:
    'Seilbåter fortøyd ved Soon Seilforenings brygge en solrik dag, med Son i bakgrunnen',
  guestIntro:
    'Soon Seilforening har egen brygge utenfor klubbhuset, der medlemmer har faste bryggeplasser. Når medlemmene er ute på tur, leies disse ut som gjesteplasser. I tillegg er det 140 meter med longside-plasser for gjester på sørsiden av bølgebryteren.',
  guestWelcome:
    'Denne bryggen eies og drives av Soon Seilforening på dugnad. Vi håper du vil trives her og bidra til at anlegget vårt er et hyggelig sted å være. Vi har noen enkle kjøreregler:',
  greenSign: 'Plassen er ledig til neste morgen.',
  redSign: 'Du kan ikke ligge der.',
  greenSignDate:
    'Står det en dato under det grønne skiltet, kan du ikke ligge lenger enn til morgenen den datoen som er skrevet.',
  guestPlacement:
    'Gjester kan også ligge longside på utsiden av bryggen eller på enden. Båsene er reservert for dem som skal overnatte. Båter på dagbesøk kan ligge longside eller bruke den kommunale gjestehavnen, med mindre man blir tildelt en plass av havneverten.',
  paymentIntro:
    'Det koster å drive en brygge. Alle gjester må være med på dugnaden ved å betale for å ligge her. Blir det et overskudd, går det til arbeidet for å trygge barn og unge i vann og på sjøen, og til aktiviteten i jollegruppen vår.',
  vippsNumber: '609056',
  goMarinaName: 'Soon Seilforening Gjestebrygge',
  paymentNote:
    'Billettene fra automaten til Vestby kommune er ikke gyldige her. De gjelder bare for den kommunale gjestehavnen lenger inn.',
  priceNote: 'Prisene står oppslått på bryggen.',
  electricity:
    'Strøm er inkludert i leieprisen. Du kan fylle vann fra slangene på strømstolpene. Søppel kastes i søppelkassene ved landgangen.',
  rules: [
    'Det skal være ro i havnen fra kl. 23:00.',
    'Hunder skal holdes i bånd, også snille hunder.',
    'Det er ikke lov å fiske på bryggen. Fiskesøl tiltrekker seg måker, og kroker som fester seg i bryggefortøyningen, gjør vedlikeholdet vanskeligere for oss. For at det skal være enkelt for alle, gjør vi ingen unntak.',
  ],
  responsibility: 'All tillegging og fortøyning skjer på eget ansvar.',
  memberIntro:
    'Soon Seilforenings bryggeanlegg har som formål å bidra til utøvelse av idrett og fremme seilsportinteressen i Soon, jf. SSFs lover § 1.',
  memberPurpose:
    'SSF har som ambisjon at bryggeanlegget skal brukes av båter som eies av aktive medlemmer i foreningen. Bryggeanlegget skal fungere som et aktivitetssenter der aktive medlemmer møtes for trening, erfaringsutveksling, konkurranse, andre seilsportrelaterte aktiviteter og sosialt samvær.',
  memberCriteria: [
    'Er aktiv regattaseiler, enten i foreningens onsdagsseilaser, i andre regattaer på OAS eller NSFs terminliste, eller i internasjonale mesterskap',
    'Har et verv i foreningen',
    'Deltar som frivillig på minst to av SSFs arrangementer',
  ],
  winterMooring:
    'Leietaker i sommersesongen har fortrinnsrett til den samme plassen i vintersesongen, og må varsle bryggekomiteen innen 15. september om han eller hun ønsker vinterplass. Hvis ikke, kan bryggekomiteen leie ut plassen til andre for vintersesongen. I vintersesongen kan bryggekomiteen fravike kravene over for å fylle plassene.',
  mooringIntro:
    'Havna ligger utsatt til for vær og vind. Det er derfor viktig at alle fortøyer båtene slik at vi unngår skader. Eieren er ansvarlig for skader på anlegget og andre båter som skyldes utilstrekkelig fortøyning.',
  mooringRules: [
    'Alle båter skal fortøyes i henhold til figuren, med minst 2 fortøyninger i baug og akter, i tillegg til 4 spring.',
    'Alle fortøyninger skal dimensjoneres for verst tenkelige vær (over 25 m/s), minimum 14 mm.',
    'Alle tau skal ha strekkavlastere i gummi.',
    'Alle båter over 1 tonn skal bruke spring begge veier. Disse skal festes i «padlock» direkte i betongen der de er montert.',
    'Alle tau skal ha dynamiske egenskaper som egner seg til fortøyning. Gamle fall og skjøter egner seg IKKE til fortøyning.',
    'Alle båter skal bruke fendere av riktig størrelse.',
    'Båter skal ikke forlates i lengre tid med akterenden inn mot bryggen. Ved uvær skal alle båter ligge med baugen mot bryggen (sør).',
    'Kontroller båt og fortøyning før varslet uvær. Er det meldt skikkelig uvær, kan det være lurt å ha dobbelt opp med fortøyninger.',
  ],
  mooringFigure: '/bilder/gjestebrygge/fortoyning-figur.jpg',
  mooringFigureAlt:
    'Figur som viser riktig fortøyning i bås: to fortøyninger i baug og akter, og fire spring',
  contactEmail: 'brygge@soonsf.no',
};

// Content from content/tekster/om-oss.txt
export const aboutText = {
  paragraphs: [
    'Soon Seilforening er en frivillig ideell organisasjon. Foreningens formål er å drive idrett og fritidstilbud (seiling) for barn, ungdom og voksne. Soon Seilforening er organisert i Norges idrettsforbund og olympiske og paralympiske komité (NIF).',
    'Soon Seilforening ble stiftet 18. februar 1919. Foreningens klubbhus var i mange år det kjente utestedet Klubben i Son. I 1986 ble det nybygde klubbhuset Neptun tatt i bruk, med tilhørende nybygd bryggeanlegg. Foreningen har i dag ca 300 medlemmer.',
    'Aktiviteter i foreningen spenner fra jolleseiling for barn, til havseiling med store seilbåter. Foreningen har arrangert og arrangerer jevnlig større arrangementer som Norgesmesterskap, Norgescuper og Hollænderen.',
    'Soon Seilforening har seilere på alle nivåer og foreningen er inndelt i ulike undergrupper. Soon Seilforening arrangerer egne nybegynnerkurs for barn og unge som har lyst til å begynne å seile og vi har seiltrening med instruktør for viderekommende og regattaseilere. Soon Seilforening har egen damesatsing med LadiesSailing hvor damer i alle aldre kommer sammen for å lære praktisk seiling og teori.',
    'Hver onsdag gjennom sesongen arrangeres foreningens egne onsdagsseilas for medlemmer med kjølbåt.',
    'Foreningen har også fostret flere berømte seilere, som f.eks Espen og Thomas Guttormsen, Siren og Christopher Sundby, m.fl. Soon Seilforening er tilknyttet og underlagt Norges Seilforbund, NSF.',
  ],
};

// Content from content/tekster/medlemskap.md
export const membershipContent = {
  intro: [
    'Som aktiv seiler eller leietaker hos oss er det en forutsetning at du er medlem. Som i alle idrettslag kreves det at man er medlem av foreningen for å kunne delta på treninger i regi av foreningen. Medlemsavgift til foreningen kommer i tillegg til treningsavgiften.',
    'Medlemskontingent blir fastsatt ved foregående års årsmøte. SSF benytter Rubic medlemssystem.',
  ],
  yearTitle: 'Årskontingent for 2026',
  yearItems: [
    'Familiemedlemskap: kr 1000,- for hele familien',
    'Enkeltmedlem junior: kr 570,- (0–20 år)',
    'Enkeltmedlem senior: kr 800,-',
    'Studentmedlemskap: kr 570,- (21–25 år. Studentbevis må kunne fremvises – ta kontakt med kontoret hvis du ønsker studentmedlemskap)',
  ],
  yearNote:
    'Det aller triveligste er å la hele familien være en del av fellesskapet. Kontingenten er den samme, uansett antall familiemedlemmer. Obs: gjelder familiemedlemmer i rett opp- og nedadstigende retning.',
  yearNote2: 'Medlemmer som melder seg inn etter 1. august betaler halv pris.',
  signupTitle: 'Innmelding',
  signupUrl:
    'https://app.rubic.no/Account/Signup?organizationID=47373',
  signupItems: [
    'Skjemaet brukes til nye medlemmer, både enkeltmedlem (junior, student, senior) og familiemedlemskap.',
    'Vi bruker Rubic medlemssystem – du må akseptere deres personvernpolicy for å bli medlem hos oss. Det er Soon Seilforening som styrer kommunikasjonen mot deg, og du kan selv påvirke hvor mye informasjon du vil ha fra oss.',
    'Du kan også selv endre medlemskapet ditt gjennom skjemaet.',
    'Velger du feil type medlemskap vil vi kunne hjelpe deg etterpå.',
  ],
  signupNote: 'Ved spørsmål til skjemaet kontakt kontoret@soonsf.no.',
  exitTitle: 'Utmelding',
  exitText:
    'Utmelding må skje skriftlig på e-post til kontoret@soonsf.no. Utmelding kan også skje direkte gjennom MinSide i Rubic.',
};

// Treningsavgift – hentet fra dagens side soonseilforening.no/treningsavgift-1 (26.11.2026).
// Oppdateres hver sesong: endre tittel, tekst og priser under.
export type FeeRow = { label: string; price: string };
export type FeeGroup = { name: string; rows: FeeRow[] };

export const trainingFeeInfo: { title: string; paragraphs: string[]; groups: FeeGroup[] } = {
  title: 'Treningsavgift 2026',
  paragraphs: [
    'Treningsavgiften for høstsesongen blir denne gangen fakturert, og ikke betalt ved påmelding som i vår.',
    'Gruppelederne oppdaterer medlemslistene for sine grupper i Rubic. Fakturaene sendes på e-post ut fra disse listene, og utsendelsen er i gang.',
    'Treningsavgiften kommer i tillegg til medlemskontingenten. Spørsmål om faktura kan sendes til kontoret@soonsf.no.',
  ],
  groups: [
    {
      name: 'Jolle',
      rows: [
        { label: 'Nybegynner høst 2026/vår 2027 inkl. båtleie', price: 'kr 2 000' },
        { label: 'Viderekommende høst 2026 inkl. båtleie', price: 'kr 1 350' },
        { label: 'Viderekommende høst 2026 ekskl. båtleie', price: 'kr 600' },
      ],
    },
    {
      name: 'Sportsbåt',
      rows: [
        { label: 'J70 ungdom høst 2026', price: 'kr 600' },
        { label: 'J70 voksen høst 2026', price: 'kr 1 700' },
        { label: 'Trening J70 + tirsdagstrening Ladies', price: 'kr 2 300' },
      ],
    },
    {
      name: 'Ladies',
      rows: [{ label: 'Tirsdagstrening høst 2026', price: 'kr 1 700' }],
    },
  ],
};

// Årsmøtedokumenter – vises på /om-oss/arsmotedokumenter. Nyeste årsmøte øverst.
// Slik legger du til et nytt år: kopier en blokk, endre år, dato og dokumenter.
// PDF-ene legges i public/dokumenter/arsmote/ og lenkes som '/dokumenter/arsmote/<filnavn>.pdf'.
// NB: Lenkene til wixstatic/soonseilforening.no/_files slutter å virke når domenet flyttes fra Wix.
// Se docs/lansering.md.
export type MeetingDocument = { label: string; url: string };
export type AnnualMeeting = { year: number; date: string; documents: MeetingDocument[] };

export const annualMeetingsIntro =
  'Her finner du dokumentene til årsmøtene i Soon Seilforening. Sakspapirene legges ut i forkant av hvert årsmøte, og referatet legges ut etterpå.';

export const annualMeetings: AnnualMeeting[] = [
  {
    year: 2025,
    date: '10. februar 2025',
    documents: [
      { label: 'Årsmelding 2024', url: 'https://www.soonseilforening.no/_files/ugd/5f0a4c_3a899df5a2c3474aa2f1d03eab67d612.pdf' },
      { label: 'Referat årsmøte 2025', url: 'https://www.soonseilforening.no/_files/ugd/5f0a4c_4f50391b79c048f1967387eac7c68d47.pdf' },
    ],
  },
  {
    year: 2024,
    date: '15. februar 2024',
    documents: [
      { label: 'Årsmelding 2023', url: 'https://www.soonseilforening.no/_files/ugd/5f0a4c_8cec170f30ab4ae1ad5cd1a3ddaa8cef.pdf' },
      { label: 'Referat årsmøte 2024', url: 'https://www.soonseilforening.no/_files/ugd/5f0a4c_ccea081d81a041dab8c4f8dfc4147919.pdf' },
    ],
  },
  {
    year: 2023,
    date: '2. mars 2023',
    documents: [
      { label: 'Årsmelding 2022', url: 'https://www.soonseilforening.no/_files/ugd/5f0a4c_be256b525fc9430fb1947f54c75ef8e3.pdf' },
      { label: 'Referat årsmøte 2023', url: 'https://www.soonseilforening.no/_files/ugd/5f0a4c_7486af4b2a4f4c8f9a35ae4dfd9e3397.pdf' },
    ],
  },
  {
    year: 2022,
    date: '17. mars 2022',
    documents: [
      { label: 'Årsmelding 2021', url: 'https://www.soonseilforening.no/_files/ugd/5f0a4c_5a5752c0fdd746ae8b7adc551d6ff236.pdf' },
      { label: 'Referat årsmøte 2022', url: 'https://www.soonseilforening.no/_files/ugd/5f0a4c_9abe68111b084a138d4b06b87eb0e562.pdf' },
    ],
  },
];
