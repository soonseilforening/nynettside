/**
 * Apps Script for regnearket «Neptun forespørsel» (eies av kontoret@soonsf.no).
 * Dette er en kopi av skriptet som ligger i regnearket (Utvidelser → Apps Script).
 * Endres skriptet der, skal denne filen oppdateres også. Se docs/utleie.md.
 *
 * Kolonner i «Ark 1»:
 *  A Mottatt i ark   B Ønsket dato (fra)   C Navn   D Adresse   E E-post   F Telefon
 *  G Formål          H Antall deltakere    I Medlem?  J Status  K Referanse
 *  L Leietype        M Til dato            N Kalender-ID (fylles ut av skriptet, ikke rør)
 *  O Avbestilt dato  P Refusjon            (O og P fylles ut av skriptet ved avbestilling)
 *  Q Pris            R Spesiell avtale     (brukes i kontrakten)
 *  S Foreningsarrangement (avkrysningsboks): lokalet brukes av foreningen selv. Ingen leie, kontrakt,
 *    faktura eller e-post til leietaker. Har ingenting med medlemsrabatt å gjøre.
 *  T Kontrakt sendt  U Godtatt   V Kontrakt-nøkkel (ikke rør)   W Kontrakt (lenke til PDF)
 *  X Fakturagrunnlag laget        Y Fakturagrunnlag (lenke til PDF)
 *  Z Avvisning sendt (fylles ut av skriptet når status Avvist har gitt e-post til kunden)
 *
 * Kontrakt: admin velger raden og Neptun → Send kontrakt (valgt rad). Kunden godtar via lenken i e-posten,
 * og status blir Signert. Se «Kontrakt» nederst i skriptet og docs/utleie.md.
 *
 * Status: Ny → Reservert / Venteliste → Godkjent → Signert → Fakturert. «Ledig» brukes av admin ved behov.
 * Reservert, Godkjent og Signert sperrer datoene: de vises som opptatt på nettsiden og legges i utleiekalenderen.
 * Avbestilt (kunden avbestiller) og Avlyst (foreningen avlyser) frigjør datoen og sender e-post til kunden.
 * Avvist (forespørselen kan ikke innfris, f.eks. fordi datoen brukes av foreningen) gir en høflig e-post til kunden.
 *
 * Skriptegenskaper (Prosjektinnstillinger → Skriptegenskaper), aldri i koden:
 *  NETTSIDE_SECRET     Samme verdi som APPS_SCRIPT_SECRET i Netlify.
 *  UTLEIEKALENDER_ID   Kalender-ID til utleiekalenderen (Google Kalender → Innstillinger for kalenderen
 *                      → Integrer kalender → Kalender-ID). Mangler den, oppdateres ingen kalender.
 *
 *  TESTMODUS           «av» = e-post sendes som vanlig. Alt annet (også tom) = testmodus: all e-post
 *                      går bare til TEST_EPOST. Se sendEpost.
 *  TEST_EPOST          Adressen som får all e-post i testmodus.
 *  KLARGJORT           Settes av skriptet første gang. Ikke rør.
 *  SHEET_ID            Bare i en testkopi: ID-en til kopien. Mangler den, brukes det ekte regnearket.
 *  KONTRAKTSMAL_ID     ID-en til kontraktsmalen (Google-dokument) i Google Disk.
 *  KONTRAKT_MAPPE_ID   Mappen i Google Disk der kontrakt-PDF-ene lagres.
 *  PRAKTISK_INFO_ID    ID-en til «Neptun praktisk info.pdf» i Google Disk. Sendes som vedlegg sammen med kontrakten.
 *  UTLEIER_NAVN        Navnet som står som utleier i kontrakten.
 *  UTLEIEANSVARLIG_NAVN Navnet i signaturen i e-postene til kunden. Mangler den, står bare «Utleieansvarlig».
 *  LOGO_ID             ID-en til logoen (bildefil) i Google Disk. Vises øverst i e-postene til kunden. Valgfri.
 *  NETTSIDE_URL        Adressen til nettsiden, uten / til slutt (lenken kunden godtar kontrakten på).
 *  FAKTURA_MAPPE_ID    Mappen «Faktura Neptun» i Google Disk. Mangler den, letes det etter en mappe med det navnet.
 *  FAKTURA_EPOST       Får beskjed når et fakturagrunnlag er laget (f.eks. okonomi@soonsf.no). Valgfri.
 *
 * Første gang: velg Neptun → Slå på automatisk kalender én gang og godkjenn tilgangen.
 */

// Regnearket skriptet jobber mot. I en testkopi settes skriptegenskapen SHEET_ID til kopiens ID.
var SHEET_ID = PropertiesService.getScriptProperties().getProperty('SHEET_ID') || '1zM-yr03H1kWHxnGNC2DznF36az6hvbSe-oIC5u_A2m4';
var SHEET_NAME = 'Ark 1';
var ADMIN_EPOST = 'kontoret@soonseilforening.no'; // Midlertidig: soonsf.no går til Office 365 til Google Workspace er i full drift
var BCC_EPOST = 'kontoret@soonsf.no';
var AVSENDER_ALIAS = 'utleie@soonseilforening.no';
// Navnet på utleieansvarlig står i skriptegenskapen UTLEIEANSVARLIG_NAVN (ikke i koden). Mangler den, står bare tittelen.
var UTLEIEANSVARLIG_NAVN = String(PropertiesService.getScriptProperties().getProperty('UTLEIEANSVARLIG_NAVN') || '').trim();
var SIGNATUR = '\n\nVennlig hilsen\n' + (UTLEIEANSVARLIG_NAVN ? UTLEIEANSVARLIG_NAVN + '\n' : '') + 'Utleieansvarlig\nSoon Seilforening';
var VISNING_TEKST = 'Ønsker du å se lokalet før leien, kan du sende en e-post til ' + BCC_EPOST + ', så avtaler vi en tid.';

// Statuser som sperrer en dato for andre leietakere
var SPERRENDE_STATUSER = ['reservert', 'godkjent', 'signert', 'fakturert'];

// Kolonnenumre (1 = A)
var KOL_FRA = 2;
var KOL_STATUS = 10;
var KOL_TIL = 13;
var KOL_KALENDER_ID = 14;
var KOL_AVBESTILT_DATO = 15;
var KOL_REFUSJON = 16;
var KOL_PRIS = 17;
var KOL_SPESIELL_AVTALE = 18;
var KOL_FORENINGSARRANGEMENT = 19;
var KOL_KONTRAKT_SENDT = 20;
var KOL_GODTATT = 21;
var KOL_KONTRAKT_NOKKEL = 22;
var KOL_KONTRAKT_LENKE = 23;
var KOL_FAKTURA_LAGET = 24;
var KOL_FAKTURA_LENKE = 25;
var KOL_AVVIST_SENDT = 26;

// Fakturagrunnlag lages automatisk når kontrakten er signert og det er så mange dager eller færre
// til første leiedag (kontrakten sier at faktura sendes ca. tre uker før leiedato).
var FAKTURA_DAGER_FOR = 21;
// Antall dager kunden har på å svare JA etter e-posten om Reservert. Datoen frigjøres ikke automatisk.
var SVARFRIST_DAGER = 10;
// Foreslått forfall i fakturagrunnlaget: så mange dager etter at grunnlaget er laget, men aldri etter leiedagen.
var FORFALL_DAGER = 14;
var FAKTURA_MAPPE_NAVN = 'Faktura Neptun';

// Forespørsler for perioder som slutter etter denne datoen, settes automatisk på venteliste av
// «Sjekk og oppdater status». Neste års booking åpner i desember, når foreningens arrangementer er satt opp.
// Samme dato som OPEN_BOOKING_UNTIL i src/lib/rental.ts. Endres hvert år (se docs/utleie.md).
var VENTELISTE_ETTER = '2027-12-31';

// Standardpriser per leietype. Samme priser som src/lib/rental.ts. Endres prisene, må begge oppdateres.
// Medlemsrabatt (privat arrangement) trekkes fra for hånd i kolonne Q.
var PRISER = {
  'ukedag, hel dag': 5800,
  'ukedag, halv dag (uten kjøkken)': 3900,
  'helg, 1 dag': 8400,
  'helg, 2 dager': 11000,
  'helg, 3 dager': 13600,
};

// Er raden et foreningsarrangement? Godtar avkrysningsboks (TRUE) og skrevet «true», «ja» eller «x».
function erForeningsarrangement(rad) {
  var v = rad[KOL_FORENINGSARRANGEMENT - 1];
  if (v === true) return true;
  return ['true', 'ja', 'x'].indexOf(String(v || '').trim().toLowerCase()) !== -1;
}

/* ---------- E-post og testmodus ----------
 * All e-post går gjennom sendTilKunde og sendTilAdmin.
 * Testmodus er PÅ med mindre skriptegenskapen TESTMODUS er satt til «av».
 * I testmodus sendes ALL e-post (også til admin) bare til TEST_EPOST, med opprinnelig mottaker i emnet.
 * Mangler TEST_EPOST, sendes ingenting. E-posten logges bare (Apps Script → Kjøringer).
 */
function iTestmodus() {
  var v = String(PropertiesService.getScriptProperties().getProperty('TESTMODUS') || '').trim().toLowerCase();
  return v !== 'av';
}

/* ---------- Logo i e-post til kunden ----------
 * E-poster til kunden får logoen øverst. Logoen ligger i Google Disk (skriptegenskapen LOGO_ID)
 * og legges inn i selve e-posten (inline-bilde), så den vises uten at mottakeren må «vise bilder».
 * Teksten sendes også som ren tekst, for e-postprogrammer som ikke viser HTML.
 * Mangler LOGO_ID, eller kan filen ikke leses, sendes e-posten som ren tekst slik som før.
 */
function hentLogo() {
  var id = String(PropertiesService.getScriptProperties().getProperty('LOGO_ID') || '').trim();
  if (!id) return null;
  try {
    return DriveApp.getFileById(id).getBlob().setName('logo.jpg');
  } catch (feil) {
    Logger.log('Fant ikke logoen (LOGO_ID). E-posten sendes uten logo. ' + feil);
    return null;
  }
}

function tekstTilHtml(tekst) {
  var html = String(tekst)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>')
    .replace(/\n/g, '<br>');
  return '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1a1a1a;">' +
    '<p style="margin:0 0 20px 0;"><img src="cid:logo" alt="Soon Seilforening" width="180" ' +
    'style="display:block;width:180px;height:auto;border:0;"></p>' +
    html + '</div>';
}

function leggTilLogo(ekstra, tekst) {
  var logo = hentLogo();
  if (!logo) return ekstra;
  return Object.assign({}, ekstra, { htmlBody: tekstTilHtml(tekst), inlineImages: { logo: logo } });
}

function sendEpost(til, tittel, tekst, kunde, vedlegg) {
  var ekstra = vedlegg ? { attachments: vedlegg } : {};
  if (kunde) ekstra = leggTilLogo(ekstra, tekst);
  if (iTestmodus()) {
    var testEpost = PropertiesService.getScriptProperties().getProperty('TEST_EPOST');
    var testTittel = '[TEST – skulle gått til ' + til + '] ' + tittel;
    if (!testEpost) {
      Logger.log('TESTMODUS, ikke sendt: ' + testTittel + '\n' + tekst);
      return;
    }
    MailApp.sendEmail(testEpost, testTittel, tekst, ekstra);
    return;
  }
  if (!kunde) {
    MailApp.sendEmail(til, tittel, tekst, ekstra);
    return;
  }
  try {
    GmailApp.sendEmail(til, tittel, tekst, Object.assign({ from: AVSENDER_ALIAS, bcc: BCC_EPOST }, ekstra));
  } catch (feil) {
    // Hvis aliaset ikke er verifisert i Gmail ennå, sendes fra standardadressen
    GmailApp.sendEmail(til, tittel, tekst, Object.assign({ bcc: BCC_EPOST }, ekstra));
  }
}

function sendTilKunde(til, tittel, tekst, vedlegg) {
  sendEpost(til, tittel, tekst, true, vedlegg);
}

function sendTilAdmin(tittel, tekst) {
  sendEpost(ADMIN_EPOST, tittel, tekst, false);
}

/**
 * Kjøres automatisk første gang automatikken slås på (installerTriggere), og aldri igjen.
 * Rader som allerede har status Avbestilt eller Avlyst fra før, merkes som behandlet i kolonne O,
 * og rader med Avvist merkes i kolonne Z, så de ikke får e-post når det nye systemet tas i bruk.
 */
function klargjorEksisterendeRader() {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('KLARGJORT')) return 0;
  var sheet = hentArk();
  var data = sheet.getDataRange().getValues();
  var antall = 0;
  for (var i = 1; i < data.length; i++) {
    var status = String(data[i][KOL_STATUS - 1] || '').trim().toLowerCase();
    if ((status === 'avbestilt' || status === 'avlyst') && !data[i][KOL_AVBESTILT_DATO - 1]) {
      sheet.getRange(i + 1, KOL_AVBESTILT_DATO).setValue('Før nytt system');
      antall++;
    }
    // Avvist før det nye skriptet: ingen automatisk e-post. Tøm Z senere for å sende avvisningen likevel.
    if (status === 'avvist' && !data[i][KOL_AVVIST_SENDT - 1]) {
      sheet.getRange(i + 1, KOL_AVVIST_SENDT).setValue('Før nytt system');
      antall++;
    }
  }
  props.setProperty('KLARGJORT', new Date().toISOString());
  return antall;
}

// Avbestillingsregler. Samme regler står på nettsiden (src/siteConfig.ts, venueInfo.cancellation).
// Avbestilt minst så mange dager før første leiedag: full refusjon. Senere: REDUSERT_REFUSJON.
var AVBESTILLING_FRIST_DAGER = 14;
var REDUSERT_REFUSJON = '50 %';

// Navn i kalenderhendelsen? Av hensyn til personvern står bare status og referanse der som standard.
// Sett til true hvis kalenderen bare deles med styret/utleieansvarlig.
var VIS_NAVN_I_KALENDER = false;

function hentArk() {
  return SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
}

/**
 * Legger en ny rad rett under den siste raden som har noe i kolonne A (Mottatt i ark).
 * appendRow kan ikke brukes: den legger raden under den siste raden med innhold i NOEN kolonne,
 * og avkrysningsbokser (kolonne S) teller som innhold helt ned. Da havner nye rader langt nede.
 */
function leggTilRad(sheet, verdier) {
  var kolonneA = sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 1), 1).getValues();
  var sist = 0;
  for (var i = kolonneA.length - 1; i >= 0; i--) {
    if (kolonneA[i][0] !== '' && kolonneA[i][0] !== null) {
      sist = i + 1;
      break;
    }
  }
  var radnr = sist + 1;
  if (radnr > sheet.getMaxRows()) sheet.insertRowAfter(sheet.getMaxRows());
  sheet.getRange(radnr, 1, 1, verdier.length).setValues([verdier]);
  return radnr;
}

function svar(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Tar imot forespørsler. Støtter to formater:
 *  - Den nye nettsiden (source = "nettside"), sendt fra Netlify-funksjonen med hemmelig nøkkel.
 *  - Wix-skjemaet (data.submissions), til Wix-siden stenges ved lansering. Fjern da wix-delen.
 */
function doPost(e) {
  try {
    var json = JSON.parse(e.postData.contents);
    var rad;

    if (json.source === 'nettside') {
      var forventet = PropertiesService.getScriptProperties().getProperty('NETTSIDE_SECRET');
      if (!forventet || json.secret !== forventet) {
        return svar({ status: 'avvist' });
      }
      // Nettsiden spør hvilke datoer som er opptatt. Svaret har bare datoer, ingen personopplysninger.
      if (json.action === 'ledighet') {
        return svar({ status: 'suksess', opptatt: opptattePerioder() });
      }
      // Kunden åpner lenken for å godta kontrakten (via Netlify-funksjonen /api/utleie-godta)
      if (json.action === 'kontraktinfo') return svar(kontraktInfo(json.ref, json.token));
      if (json.action === 'godta') return svar(godtaKontrakt(json.ref, json.token));
      rad = {
        dato: json.startDate || '',
        tilDato: json.endDate || '',
        leietype: json.rentalType || '',
        navn: json.name || '',
        adresse: json.address || '',
        epost: json.email || '',
        telefon: json.phone || '',
        formal: json.purpose || '',
        deltakere: json.participants || '',
        medlem: json.isMember || '',
      };
    } else {
      // Wix-formatet
      var felter = {};
      (json.data && json.data.submissions ? json.data.submissions : []).forEach(function (felt) {
        if (felt.label && felt.value) felter[felt.label.trim()] = felt.value;
      });
      rad = {
        dato: felter['Velg en dato'] || '',
        tilDato: '',
        leietype: '',
        navn: ((felter['Fornavn'] || '') + ' ' + (felter['Etternavn'] || '')).trim(),
        adresse: felter['Adresse'] || '',
        epost: felter['E-post'] || '',
        telefon: felter['Telefon'] || '',
        formal: felter['Hva skal lokalet brukes til?'] || '',
        deltakere: felter['Antall deltakere'] || '',
        medlem: felter['Medlem av Soon Seilforening?'] || '',
      };
    }

    // Nettsiden stopper datoer som allerede er opptatt. Endelig sjekk skjer når admin kjører «Sjekk og oppdater status».
    leggTilRad(hentArk(), [
      new Date(), rad.dato, rad.navn, rad.adresse, rad.epost, rad.telefon,
      rad.formal, rad.deltakere, rad.medlem, 'Ny', '', rad.leietype, rad.tilDato,
    ]);

    var periode = rad.tilDato && rad.tilDato !== rad.dato ? rad.dato + ' – ' + rad.tilDato : rad.dato;
    sendTilAdmin(
      'NY UTLEIEFORESPØRSEL: ' + rad.navn + ' (' + periode + ')',
      'En ny forespørsel om leie av Neptun har kommet inn.\n\n' +
        'Periode: ' + periode + '\n' +
        (rad.leietype ? 'Leietype: ' + rad.leietype + '\n' : '') +
        'Navn: ' + rad.navn + '\n' +
        'E-post: ' + rad.epost + '\n\n' +
        'Åpne regnearket og velg Neptun → Sjekk og oppdater status.'
    );

    return svar({ status: 'suksess' });
  } catch (error) {
    leggTilRad(hentArk(), [new Date(), 'FEIL', error.toString()]);
    return svar({ status: 'feil', message: error.toString() });
  }
}

/**
 * Perioder som sperrer lokalet fra i dag og framover (status Reservert eller Godkjent).
 * Brukes av nettsiden (/api/ledighet). Returnerer [{ fra: 'yyyy-MM-dd', til: 'yyyy-MM-dd' }].
 */
function opptattePerioder() {
  var spreadsheet = SpreadsheetApp.openById(SHEET_ID);
  var data = spreadsheet.getSheetByName(SHEET_NAME).getDataRange().getValues();
  var tz = spreadsheet.getSpreadsheetTimeZone();
  var idag = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  var perioder = [];
  for (var i = 1; i < data.length; i++) {
    var status = String(data[i][KOL_STATUS - 1] || '').trim().toLowerCase();
    if (SPERRENDE_STATUSER.indexOf(status) === -1) continue;
    var p = periode(data[i], tz);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.fra) || !/^\d{4}-\d{2}-\d{2}$/.test(p.til)) continue;
    if (p.til < idag) continue;
    perioder.push({ fra: p.fra, til: p.til });
  }
  return perioder;
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu(iTestmodus() ? 'Neptun (TESTMODUS)' : 'Neptun')
    .addItem('Sjekk og oppdater status', 'behandleNyeForesporsler')
    .addItem('Oppdater utleiekalender', 'synkroniserKalender')
    .addItem('Behandle avbestillinger og avvisninger', 'behandleAvbestillingerOgAvvisninger')
    .addItem('Send kontrakt (valgt rad)', 'sendKontraktValgtRad')
    .addItem('Kontrakt uten lenke, svar på e-post (valgt rad)', 'kontraktUtenLenkeValgtRad')
    .addItem('Lag fakturagrunnlag (valgt rad)', 'lagFakturagrunnlagValgtRad')
    .addSeparator()
    .addItem('Sjekk vedlegget praktisk info', 'sjekkPraktiskInfo')
    .addItem('Slå på automatisk kalender (én gang)', 'installerTriggere')
    .addToUi();
}

/**
 * Går gjennom alle rader med status «Ny»:
 *  - Overlapper perioden med en rad som er Reservert eller Godkjent → Venteliste
 *  - Ellers → Reservert, eller Godkjent hvis Foreningsarrangement (kolonne S) er krysset av
 * Foreningsarrangementer får ingen e-post.
 * Lager referanse og sender e-post til kunden.
 */
// Tidspunkt fra kolonne A (Date, «dd.MM.yyyy kl. HH.mm.ss» eller ISO) som millisekunder. Ukjent = sist.
function mottattTid(verdi) {
  if (verdi instanceof Date) return verdi.getTime();
  var s = String(verdi || '').trim();
  var m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:\s*kl\.?\s*(\d{1,2})[.:](\d{2})(?:[.:](\d{2}))?)?/);
  if (m) return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0)).getTime();
  var t = Date.parse(s);
  return isNaN(t) ? Number.MAX_SAFE_INTEGER : t;
}

function behandleNyeForesporsler() {
  var spreadsheet = SpreadsheetApp.openById(SHEET_ID);
  var sheet = spreadsheet.getSheetByName(SHEET_NAME);
  var data = sheet.getDataRange().getValues();
  var tz = spreadsheet.getSpreadsheetTimeZone();

  // Behandle i den rekkefølgen forespørslene kom inn (kolonne A), ikke i rekkefølgen i arket.
  // Da får den som spurte først plassen, også når eldre forespørsler er lagt inn nederst (f.eks. ved import).
  var rekkefolge = [];
  for (var r = 1; r < data.length; r++) {
    if (String(data[r][9] || '').trim().toLowerCase() === 'ny') rekkefolge.push(r);
  }
  rekkefolge.sort(function (a, b) {
    return mottattTid(data[a][0]) - mottattTid(data[b][0]) || a - b;
  });

  for (var n = 0; n < rekkefolge.length; n++) {
    var i = rekkefolge[n];

    var periodeI = periode(data[i], tz);
    if (!periodeI.fra) continue; // Rader uten dato (f.eks. feilrader) hoppes over

    var opptatt = false;
    for (var j = 1; j < data.length; j++) {
      if (i === j) continue;
      var statusJ = String(data[j][9] || '').trim().toLowerCase();
      if (SPERRENDE_STATUSER.indexOf(statusJ) === -1) continue;
      var periodeJ = periode(data[j], tz);
      // To perioder overlapper hvis den ene starter før den andre slutter
      if (periodeJ.fra && periodeI.fra <= periodeJ.til && periodeJ.fra <= periodeI.til) {
        opptatt = true;
        break;
      }
    }

    // Neste års forespørsler venter til bookingen for det året åpner (gjelder ikke foreningsarrangementer)
    var nesteAar = !erForeningsarrangement(data[i]) && periodeI.til > VENTELISTE_ETTER;
    if (nesteAar) opptatt = true;

    var referanse = genererRandomStreng(8);
    // Foreningsarrangement (kolonne S krysset av før kjøringen): godkjennes direkte, og ingen e-post sendes.
    var forening = erForeningsarrangement(data[i]);
    var nyStatus = opptatt ? 'Venteliste' : forening ? 'Godkjent' : 'Reservert';
    var navn = String(data[i][2] || '').trim() || 'deg';
    var epost = data[i][4];
    var leietype = String(data[i][11] || '').trim();
    var visning = periodeI.fra === periodeI.til
      ? formaterVisning(periodeI.fra)
      : formaterVisning(periodeI.fra) + '–' + formaterVisning(periodeI.til);
    var hva = leietype ? leietype.toLowerCase() + ', ' + visning : visning;

    var aar = Number(VENTELISTE_ETTER.slice(0, 4)) + 1;
    // Svarfrist ved Reservert: utsendingsdato + SVARFRIST_DAGER. Fristen håndheves ikke automatisk.
    var svarfrist = formaterVisning(leggTilDager(Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd'), SVARFRIST_DAGER));
    var tekst = nesteAar
      ? 'Hei ' + navn + ',\n\nTakk for forespørselen om leie av Neptun (' + hva + ').\n\n' +
        'Booking for ' + aar + ' åpner i desember ' + (aar - 1) + ', etter at foreningens egne arrangementer for ' + aar + ' er satt opp. ' +
        'Fram til da står du på venteliste, og vi gir deg beskjed i desember ' + (aar - 1) + ' om lokalet er ledig på ønsket dato.' + SIGNATUR
      : opptatt
      ? 'Hei ' + navn + ',\n\nPerioden du forespør (' + hva + ') er dessverre opptatt, men du er foreløpig satt opp på en venteliste. ' +
        'Hvis du fortsatt ønsker å stå på ventelisten, svar JA på denne e-posten.' + SIGNATUR
      : 'Hei ' + navn + ',\n\nTakk for at du vil leie Neptun!\n\n' +
        'Vi har reservert lokalet for deg (' + hva + ').\n\n' +
        'For at reservasjonen skal gjelde, må du svare JA på denne e-posten innen ' + svarfrist + '. ' +
        'Hører vi ikke fra deg innen da, kan datoen bli gitt til andre.\n\n' +
        'Når vi har fått svaret ditt, sender vi deg en kontrakt som du signerer. Der står pris og vilkår.\n\n' +
        'Lurer du på noe, kan du bare svare på denne e-posten.' + SIGNATUR;

    data[i][9] = nyStatus; // Oppdaterer i minnet, så neste rad ser endringen
    sheet.getRange(i + 1, 10).setValue(nyStatus);
    sheet.getRange(i + 1, 11).setValue(referanse);

    if (epost && !forening) {
      sendTilKunde(epost, 'Forespørsel om leie av Neptun. REF: ' + referanse, tekst);
    }
  }

  synkroniserKalender();
}

/**
 * Holder utleiekalenderen lik regnearket:
 *  - Reservert / Godkjent: hendelse for hele perioden lages, eller flyttes hvis datoene er endret.
 *  - Alle andre statuser (Ny, Venteliste, Ledig, Avbestilt …): hendelsen slettes.
 * Kalender-ID-en til hver hendelse lagres i kolonne N, så skriptet finner den igjen.
 */
function synkroniserKalender() {
  // Hindrer at to kjøringer samtidig lager doble hendelser
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  try {
    synkroniserKalenderUtenLaas();
  } finally {
    lock.releaseLock();
  }
}

// Selve synkroniseringen. Kalles bare når låsen allerede er tatt (synkroniserKalender, godtaKontrakt).
function synkroniserKalenderUtenLaas() {
  var feilRader = [];
  var kalenderId = PropertiesService.getScriptProperties().getProperty('UTLEIEKALENDER_ID');
  if (!kalenderId) {
    Logger.log('UTLEIEKALENDER_ID mangler i skriptegenskapene. Kalenderen oppdateres ikke.');
    return;
  }
  var kalender = CalendarApp.getCalendarById(kalenderId);
  if (!kalender) throw new Error('Fant ikke utleiekalenderen. Sjekk UTLEIEKALENDER_ID og at kontoen har tilgang.');

  var spreadsheet = SpreadsheetApp.openById(SHEET_ID);
  var sheet = spreadsheet.getSheetByName(SHEET_NAME);
  var data = sheet.getDataRange().getValues();
  var tz = spreadsheet.getSpreadsheetTimeZone();

  for (var i = 1; i < data.length; i++) {
    try {
      var rad = data[i];
      var status = String(rad[KOL_STATUS - 1] || '').trim();
      var sperrer = SPERRENDE_STATUSER.indexOf(status.toLowerCase()) !== -1;
      var hendelseId = String(rad[KOL_KALENDER_ID - 1] || '').trim();
      var hendelse = hendelseId ? hentHendelse(kalender, hendelseId) : null;
      var p = periode(rad, tz);
      var gyldigPeriode = /^\d{4}-\d{2}-\d{2}$/.test(p.fra) && /^\d{4}-\d{2}-\d{2}$/.test(p.til);

      // Gamle perioder (sluttet før i dag) får ingen ny hendelse. Eksisterende hendelser beholdes som de er.
      if (sperrer && gyldigPeriode && !hendelse && p.til < Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd')) continue;

      if (!sperrer || !gyldigPeriode) {
        if (hendelse) hendelse.deleteEvent();
        if (hendelseId) sheet.getRange(i + 1, KOL_KALENDER_ID).setValue('');
        continue;
      }

      var start = tilDato(p.fra);
      var sluttEksklusiv = tilDato(p.til);
      sluttEksklusiv.setDate(sluttEksklusiv.getDate() + 1); // Heldagshendelser slutter dagen etter
      var tittel = kalenderTittel(rad, status);
      var beskrivelse = kalenderBeskrivelse(rad);

      if (!hendelse) {
        hendelse = kalender.createAllDayEvent(tittel, start, sluttEksklusiv, { description: beskrivelse });
        sheet.getRange(i + 1, KOL_KALENDER_ID).setValue(hendelse.getId());
        continue;
      }
      if (hendelse.getTitle() !== tittel) hendelse.setTitle(tittel);
      if (hendelse.getDescription() !== beskrivelse) hendelse.setDescription(beskrivelse);
      var gammelStart = Utilities.formatDate(hendelse.getAllDayStartDate(), tz, 'yyyy-MM-dd');
      var gammelSlutt = Utilities.formatDate(hendelse.getAllDayEndDate(), tz, 'yyyy-MM-dd');
      var nySlutt = Utilities.formatDate(sluttEksklusiv, tz, 'yyyy-MM-dd');
      if (gammelStart !== p.fra || gammelSlutt !== nySlutt) hendelse.setAllDayDates(start, sluttEksklusiv);
    } catch (feil) {
      // En rad med feil (f.eks. ugyldig dato) skal ikke stoppe de andre radene
      Logger.log('Kalender: rad ' + (i + 1) + ' ble hoppet over: ' + feil.message);
      feilRader.push(i + 1);
    }
  }
  // Varsle admin bare når listen over rader med feil endrer seg (ikke hver time)
  var props = PropertiesService.getScriptProperties();
  var forrige = props.getProperty('KALENDER_FEIL') || '';
  var naa = feilRader.join(',');
  if (naa !== forrige) props.setProperty('KALENDER_FEIL', naa);
  if (feilRader.length && naa !== forrige) {
    sendTilAdmin('Utleiekalender: rader med feil', 'Disse radene i «Neptun forespørsel» kom ikke i kalenderen fordi noe er galt med datoene: ' +
      feilRader.join(', ') + '. Sjekk Ønsket dato (B) og Til dato (M). Detaljer står i Apps Script → Kjøringer.');
  }
}

function hentHendelse(kalender, id) {
  try {
    return kalender.getEventById(id); // null hvis hendelsen er slettet i kalenderen
  } catch (feil) {
    return null;
  }
}

function kalenderTittel(rad, status) {
  if (erForeningsarrangement(rad)) {
    var formal = String(rad[6] || '').trim();
    return 'Neptun – Foreningsarrangement' + (formal ? ': ' + formal : '');
  }
  var referanse = String(rad[10] || '').trim();
  var navn = VIS_NAVN_I_KALENDER ? String(rad[2] || '').trim() : '';
  return 'Neptun utleid – ' + status + (navn ? ' – ' + navn : '') + (referanse ? ' (REF ' + referanse + ')' : '');
}

function kalenderBeskrivelse(rad) {
  var linjer = [];
  if (rad[10]) linjer.push('Referanse: ' + rad[10]);
  if (rad[11]) linjer.push('Leietype: ' + rad[11]);
  linjer.push('Detaljer står i regnearket «Neptun forespørsel». Oppdateres automatisk, ikke rediger her.');
  return linjer.join('\n');
}

// "yyyy-MM-dd" → Date ved midnatt i skriptets tidssone
function tilDato(iso) {
  var d = iso.split('-');
  return new Date(Number(d[0]), Number(d[1]) - 1, Number(d[2]));
}

/**
 * Kjøres én gang fra menyen (kan kjøres på nytt uten at noe dobles). Lager to automatiske kjøringer:
 *  - vedRedigering: når noen endrer status eller datoer i arket
 *  - timeligOppdatering: hver time, i tilfelle en endring ikke ble fanget opp
 */
function installerTriggere() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    var f = t.getHandlerFunction();
    if (f === 'vedRedigering' || f === 'synkroniserKalender' || f === 'timeligOppdatering') ScriptApp.deleteTrigger(t);
  });
  var merket = klargjorEksisterendeRader(); // Bare første gang: gamle avbestillinger får ingen e-post
  ScriptApp.newTrigger('vedRedigering').forSpreadsheet(SHEET_ID).onEdit().create();
  var timeligFeil = '';
  try {
    ScriptApp.newTrigger('timeligOppdatering').timeBased().everyHours(1).create();
  } catch (feil) {
    // Google gir av og til en midlertidig tjenerfeil her. Kjør menyvalget på nytt, eller legg den inn for hånd.
    timeligFeil = '\n\nOBS: Den timelige kjøringen ble ikke laget (' + feil.message + '). Kjør menyvalget på nytt om litt, ' +
      'eller legg den inn under Utløsere: timeligOppdatering, tidsstyrt, hver time.';
  }
  synkroniserKalender();
  SpreadsheetApp.getUi().alert(
    'Automatisk oppdatering av utleiekalender og avbestillinger er slått på.' + timeligFeil +
      (merket ? '\n\n' + merket + ' gamle avbestillinger/avvisninger er merket som behandlet og får ingen e-post.' : '') +
      (iTestmodus() ? '\n\nTESTMODUS er på: all e-post går bare til TEST_EPOST.' : '')
  );
}

// Kjøres automatisk ved endring i arket. Behandler avbestillinger og oppdaterer kalenderen
// hvis status eller datoer er endret.
function vedRedigering(e) {
  if (!e || !e.range || e.range.getSheet().getName() !== SHEET_NAME) return;
  var forste = e.range.getColumn();
  var siste = forste + e.range.getNumColumns() - 1;
  var berort = [KOL_FRA, KOL_STATUS, KOL_TIL].some(function (k) {
    return k >= forste && k <= siste;
  });
  if (berort) {
    behandleAvbestillinger();
    behandleAvvisninger();
    fyllInnPriser();
    synkroniserKalender();
  }
}

/**
 * Kjøres hver time: behandler avbestillinger som ikke er behandlet, og oppdaterer kalenderen.
 */
function timeligOppdatering() {
  behandleAvbestillinger();
  behandleAvvisninger();
  fyllInnPriser();
  lagForfalteFakturagrunnlag();
  synkroniserKalender();
}

/**
 * Går gjennom rader med status «Avbestilt» eller «Avlyst» som ikke er behandlet (kolonne O er tom):
 *  - Avbestilt: refusjon etter fristen (full eller REDUSERT_REFUSJON), regnet fra i dag til første leiedag.
 *  - Avlyst (foreningen avlyser): full refusjon.
 * Fyller ut O (dato) og P (refusjon), sender e-post til kunden, og varsler admin
 * hvis noen står på venteliste for perioden som ble ledig.
 * Datoen frigjøres og kalenderhendelsen slettes av synkroniserKalender (begge statuser sperrer ikke).
 */
function behandleAvbestillinger() {
  // Sikring: gamle avbestillinger skal merkes før noe sendes (skjer i installerTriggere)
  if (!PropertiesService.getScriptProperties().getProperty('KLARGJORT')) klargjorEksisterendeRader();
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  try {
    var spreadsheet = SpreadsheetApp.openById(SHEET_ID);
    var sheet = spreadsheet.getSheetByName(SHEET_NAME);
    var data = sheet.getDataRange().getValues();
    var tz = spreadsheet.getSpreadsheetTimeZone();
    var idag = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');

    for (var i = 1; i < data.length; i++) {
      var rad = data[i];
      var status = String(rad[KOL_STATUS - 1] || '').trim().toLowerCase();
      if (status !== 'avbestilt' && status !== 'avlyst') continue;
      if (rad[KOL_AVBESTILT_DATO - 1]) continue; // Allerede behandlet

      var p = periode(rad, tz);
      var dagerFor = dagerMellom(idag, p.fra);
      var full = status === 'avlyst' || dagerFor >= AVBESTILLING_FRIST_DAGER;
      var forening = erForeningsarrangement(rad);
      var refusjon = forening ? '–' : full ? '100 %' : REDUSERT_REFUSJON;

      sheet.getRange(i + 1, KOL_AVBESTILT_DATO).setValue(idag);
      sheet.getRange(i + 1, KOL_REFUSJON).setValue(refusjon);
      rad[KOL_AVBESTILT_DATO - 1] = idag;

      if (!forening) sendAvbestillingsEpost(rad, p, status, refusjon); // Foreningen sender ikke e-post til seg selv
      varsleOmVenteliste(data, i, p, tz);
      // Er fakturagrunnlaget allerede laget, må økonomi vite det (kreditnota / tilbakebetaling)
      if (rad[KOL_FAKTURA_LAGET - 1]) varsleOkonomiOmAvbestilling(rad, p, status, refusjon);
    }
  } finally {
    lock.releaseLock();
  }
}

function behandleAvbestillingerOgAvvisninger() {
  behandleAvbestillinger();
  behandleAvvisninger();
  synkroniserKalender();
}

/**
 * Rader med status «Avvist» der kolonne Z er tom: kunden får en høflig e-post om at datoen ikke er ledig,
 * og Z fylles ut med dagens dato. Foreningsarrangementer og rader uten e-post får ingen e-post.
 * Vil du sende avvisningen på nytt (eller til en rad merket «Før nytt system»): tøm Z.
 */
function behandleAvvisninger() {
  if (!PropertiesService.getScriptProperties().getProperty('KLARGJORT')) klargjorEksisterendeRader();
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  try {
    var spreadsheet = SpreadsheetApp.openById(SHEET_ID);
    var sheet = spreadsheet.getSheetByName(SHEET_NAME);
    var data = sheet.getDataRange().getValues();
    var tz = spreadsheet.getSpreadsheetTimeZone();
    var idag = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
    for (var i = 1; i < data.length; i++) {
      var rad = data[i];
      if (String(rad[KOL_STATUS - 1] || '').trim().toLowerCase() !== 'avvist') continue;
      if (rad[KOL_AVVIST_SENDT - 1]) continue;
      var epost = String(rad[4] || '').trim();
      if (erForeningsarrangement(rad) || !epost) {
        sheet.getRange(i + 1, KOL_AVVIST_SENDT).setValue('Ingen e-post');
        continue;
      }
      var p = periode(rad, tz);
      var navn = String(rad[2] || '').trim() || 'deg';
      var referanse = String(rad[10] || '').trim();
      var tekst = 'Hei ' + navn + ',\n\n' +
        'Takk for at du ønsker å leie Neptun ' + visPeriode(p) + '.\n\n' +
        'Vi må dessverre gi beskjed om at lokalet ikke er ledig denne datoen. ' +
        (kollidererMedForeningen(data, i, p, tz)
          ? 'Foreningens egne arrangementer for året blir satt opp før utleie, og datoen du ønsket, er tatt i bruk av foreningen.\n\n'
          : 'Datoen er allerede reservert.\n\n') +
        'Vi beklager, og hjelper deg gjerne med å finne en annen dato.' + SIGNATUR;
      sendTilKunde(epost, 'Forespørsel om leie av Neptun' + (referanse ? '. REF: ' + referanse : ''), tekst);
      sheet.getRange(i + 1, KOL_AVVIST_SENDT).setValue(idag);
    }
  } finally {
    lock.releaseLock();
  }
}

// Overlapper perioden med et foreningsarrangement som sperrer datoen?
function kollidererMedForeningen(data, radIndeks, p, tz) {
  for (var j = 1; j < data.length; j++) {
    if (j === radIndeks || !erForeningsarrangement(data[j])) continue;
    if (SPERRENDE_STATUSER.indexOf(String(data[j][KOL_STATUS - 1] || '').trim().toLowerCase()) === -1) continue;
    var pj = periode(data[j], tz);
    if (pj.fra && p.fra <= pj.til && pj.fra <= p.til) return true;
  }
  return false;
}

function sendAvbestillingsEpost(rad, p, status, refusjon) {
  var epost = String(rad[4] || '').trim();
  if (!epost) return;
  var navn = String(rad[2] || '').trim() || 'deg';
  var referanse = String(rad[10] || '').trim();
  var visning = p.fra === p.til ? formaterVisning(p.fra) : formaterVisning(p.fra) + '–' + formaterVisning(p.til);

  var tekst;
  if (status === 'avlyst') {
    tekst = 'Hei ' + navn + ',\n\nVi må dessverre avlyse leien av Neptun ' + visning + '. Vi beklager så mye.\n\n' +
      'Har du betalt leie, får du tilbake hele leiesummen. Vi tar kontakt om tilbakebetalingen.';
  } else if (refusjon === '100 %') {
    tekst = 'Hei ' + navn + ',\n\nVi har registrert avbestillingen av leie av Neptun ' + visning + '.\n\n' +
      'Avbestillingen er gjort ' + AVBESTILLING_FRIST_DAGER + ' dager eller mer før leiedato. ' +
      'Har du betalt leie, får du tilbake hele leiesummen.';
  } else {
    tekst = 'Hei ' + navn + ',\n\nVi har registrert avbestillingen av leie av Neptun ' + visning + '.\n\n' +
      'Avbestillingen er gjort senere enn ' + AVBESTILLING_FRIST_DAGER + ' dager før leiedato. ' +
      'Etter leievilkårene får du tilbake ' + REDUSERT_REFUSJON + ' av leiesummen.';
  }
  tekst += SIGNATUR;

  var tittel = (status === 'avlyst' ? 'Avlysning av leie' : 'Avbestilling av leie') + (referanse ? '. REF: ' + referanse : '');
  sendTilKunde(epost, tittel, tekst);
}

// Sier fra til admin hvis noen står på venteliste for en periode som overlapper den som ble ledig.
function varsleOmVenteliste(data, ledigRad, p, tz) {
  var venteliste = [];
  for (var j = 1; j < data.length; j++) {
    if (j === ledigRad) continue;
    if (String(data[j][KOL_STATUS - 1] || '').trim().toLowerCase() !== 'venteliste') continue;
    var pj = periode(data[j], tz);
    if (pj.fra && p.fra <= pj.til && pj.fra <= p.til) {
      venteliste.push('- ' + String(data[j][2] || '').trim() + ' (' + pj.fra + (pj.til !== pj.fra ? ' – ' + pj.til : '') +
        ', mottatt ' + Utilities.formatDate(new Date(data[j][0]), tz, 'dd.MM.yyyy') + ')');
    }
  }
  if (!venteliste.length) return;
  sendTilAdmin(
    'Neptun ledig: ' + venteliste.length + ' på venteliste (' + p.fra + ')',
    'Perioden ' + p.fra + (p.til !== p.fra ? ' – ' + p.til : '') + ' er blitt ledig etter en avbestilling.\n\n' +
      'Disse står på venteliste (eldste først):\n' + venteliste.join('\n') + '\n\n' +
      'Åpne regnearket «Neptun forespørsel» og sett status Reservert på den som skal få tilbud.'
  );
}

// Antall dager fra a til b ("yyyy-MM-dd"). Negativt hvis b er før a.
function dagerMellom(a, b) {
  var da = a.split('-'), db = b.split('-');
  var ta = Date.UTC(Number(da[0]), Number(da[1]) - 1, Number(da[2]));
  var tb = Date.UTC(Number(db[0]), Number(db[1]) - 1, Number(db[2]));
  return Math.round((tb - ta) / 86400000);
}

// Fra- og til-dato for en rad som "yyyy-MM-dd". Mangler til-dato (Wix-rader), er det én dag.
function periode(rad, tz) {
  var fra = formaterDatoSikkert(rad[1], tz);
  var til = formaterDatoSikkert(rad[12], tz) || fra;
  // Til dato før fra dato (skrivefeil): bruk fra dato, så en feil i én rad ikke stopper resten
  if (/^\d{4}-\d{2}-\d{2}$/.test(fra) && /^\d{4}-\d{2}-\d{2}$/.test(til) && til < fra) til = fra;
  return { fra: fra, til: til };
}

function formaterDatoSikkert(verdi, tz) {
  if (!verdi) return '';
  if (verdi instanceof Date) return Utilities.formatDate(verdi, tz, 'yyyy-MM-dd');
  var s = String(verdi).trim();
  // Godta også dd.MM.yyyy
  var m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  return s;
}

function formaterVisning(isoDato) {
  var d = isoDato.split('-');
  return d.length === 3 ? d[2] + '.' + d[1] + '.' + d[0] : isoDato;
}

function genererRandomStreng(lengde) {
  var tegn = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Uten tegn som ligner hverandre (0/O, 1/I/l)
  var resultat = '';
  for (var i = 0; i < lengde; i++) {
    resultat += tegn.charAt(Math.floor(Math.random() * tegn.length));
  }
  return resultat;
}


/* ---------- Kontrakt ----------
 * 1. Når status er Reservert eller Godkjent, fylles standardprisen inn i kolonne Q (hvis den er tom).
 *    Foreningsarrangement får 0. Medlemsrabatt trekkes fra for hånd.
 * 2. Admin setter status Godkjent, kontrollerer pris (Q) og spesiell avtale (R), velger raden og
 *    Neptun → Send kontrakt (valgt rad). Skriptet lager PDF fra malen og sender den med en lenke.
 * 3. Kunden godtar på nettsiden (/utleielokale/godta). Godtatt (U) fylles ut, og status blir Signert.
 */

function fyllInnPriser() {
  var sheet = hentArk();
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    var status = String(data[i][KOL_STATUS - 1] || '').trim().toLowerCase();
    if (status !== 'reservert' && status !== 'godkjent') continue;
    if (data[i][KOL_PRIS - 1] !== '' && data[i][KOL_PRIS - 1] !== null) continue;
    var pris = erForeningsarrangement(data[i]) ? 0 : PRISER[String(data[i][11] || '').trim().toLowerCase()];
    if (pris === undefined) continue; // Ukjent leietype (f.eks. Wix-rader): admin fyller inn selv
    sheet.getRange(i + 1, KOL_PRIS).setValue(pris);
  }
}

function sendKontraktValgtRad() {
  var ui = SpreadsheetApp.getUi();
  var aktivt = SpreadsheetApp.getActiveSheet();
  if (aktivt.getName() !== SHEET_NAME) return ui.alert('Gå til arket «' + SHEET_NAME + '» og velg raden først.');
  var radnr = aktivt.getActiveRange().getRow();
  if (radnr < 2) return ui.alert('Velg en rad med en forespørsel (klikk i raden).');

  var spreadsheet = SpreadsheetApp.openById(SHEET_ID);
  var sheet = spreadsheet.getSheetByName(SHEET_NAME);
  var tz = spreadsheet.getSpreadsheetTimeZone();
  var rad = sheet.getRange(radnr, 1, 1, KOL_KONTRAKT_LENKE).getValues()[0];
  var status = String(rad[KOL_STATUS - 1] || '').trim().toLowerCase();
  var epost = String(rad[4] || '').trim();
  var pris = rad[KOL_PRIS - 1];

  if (erForeningsarrangement(rad)) return ui.alert('Dette er et foreningsarrangement. Det sendes ingen kontrakt.');
  if (status !== 'godkjent') return ui.alert('Status må være Godkjent før kontrakten sendes. Raden har status «' + rad[KOL_STATUS - 1] + '».');
  if (!epost) return ui.alert('Raden mangler e-postadresse (kolonne E).');
  if (pris === '' || pris === null) return ui.alert('Fyll inn pris i kolonne Q først.');
  if (rad[KOL_GODTATT - 1]) return ui.alert('Kunden har allerede godtatt kontrakten.');
  var mal = PropertiesService.getScriptProperties().getProperty('KONTRAKTSMAL_ID');
  if (!mal) return ui.alert('Skriptegenskapen KONTRAKTSMAL_ID mangler. Se docs/utleie.md.');
  var praktiskInfo = hentPraktiskInfo();
  if (!praktiskInfo) return ui.alert('Fant ikke «Neptun praktisk info» som PDF. Sjekk at skriptegenskapen PRAKTISK_INFO_ID peker på PDF-filen i Google Disk. Se docs/utleie.md.');

  var p = periode(rad, tz);
  var oppsummering = String(rad[2]) + ' (' + epost + ')\n' + visPeriode(p) + '\n' + (rad[11] || '') + '\nPris: ' + formaterKroner(pris) +
    (rad[KOL_SPESIELL_AVTALE - 1] ? '\nSpesiell avtale: ' + rad[KOL_SPESIELL_AVTALE - 1] : '');
  var igjen = rad[KOL_KONTRAKT_SENDT - 1] ? '\n\nKontrakten ble sendt ' + formaterDatoSikkert(rad[KOL_KONTRAKT_SENDT - 1], tz) + '. Sende en ny?' : '';
  var test = iTestmodus() ? '\n\n(TESTMODUS: e-posten går bare til TEST_EPOST.)' : '';
  if (ui.alert('Send kontrakt', 'Sende kontrakt til:\n\n' + oppsummering + igjen + test, ui.ButtonSet.YES_NO) !== ui.Button.YES) return;

  // Referanse og nøkkel (nøkkelen beholdes hvis kontrakten sendes på nytt, så den gamle lenken også virker)
  var referanse = String(rad[10] || '').trim();
  if (!referanse) {
    referanse = genererRandomStreng(8);
    sheet.getRange(radnr, 11).setValue(referanse);
    rad[10] = referanse;
  }
  var nokkel = String(rad[KOL_KONTRAKT_NOKKEL - 1] || '').trim() || genererRandomStreng(24);

  var pdf = lagKontraktPdf(rad, p, tz, false);
  var lenke = nettsideUrl() + '/utleielokale/godta?ref=' + encodeURIComponent(referanse) + '&t=' + encodeURIComponent(nokkel);
  var navn = String(rad[2] || '').trim() || 'deg';
  var tekst = 'Hei ' + navn + ',\n\n' +
    'Takk for at du vil leie Neptun! Leieforholdet er godkjent. Vedlagt finner du kontrakten og praktisk info om lokalet.\n\n' +
    'Periode: ' + visPeriode(p) + '\n' +
    (rad[11] ? 'Leietype: ' + rad[11] + '\n' : '') +
    'Pris: ' + formaterKroner(pris) + '\n\n' +
    'Les gjennom kontrakten og godta den her:\n' + lenke + '\n\n' +
    'Når du har godtatt, er leieforholdet bindende. Faktura sendes ca. tre uker før leiedato. ' +
    'Avbestillingsvilkårene står i punkt 10 i kontrakten.\n\n' + VISNING_TEKST + SIGNATUR;
  sendTilKunde(epost, 'Kontrakt for leie av Neptun. REF: ' + referanse, tekst, [pdf.getBlob(), praktiskInfo]);

  sheet.getRange(radnr, KOL_KONTRAKT_SENDT).setValue(Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd'));
  sheet.getRange(radnr, KOL_KONTRAKT_NOKKEL).setValue(nokkel);
  sheet.getRange(radnr, KOL_KONTRAKT_LENKE).setValue(pdf.getUrl());
  ui.alert('Kontrakten er sendt' + (iTestmodus() ? ' (til TEST_EPOST)' : ' til ' + epost) + '.');
}

// Lager kontrakten som PDF fra malen og lagrer den i KONTRAKT_MAPPE_ID. Returnerer PDF-filen.
// Tekst i punkt 11 og under leietakers signatur. Elektronisk = godkjenning via lenke på nettsiden.
// Manuell = kunden svarer på e-post (brukes før nettsiden er åpen for alle, og for kunder som har fått gammel kontrakt).
var SIGNERING = {
  elektronisk: {
    lang: 'Kontrakten godtas elektronisk ved at leietaker åpner lenken i e-posten fra utleier og bekrefter at vilkårene godtas. ' +
      'Godkjenning via lenken regnes som leietakers signatur. Tidspunktet for godkjenningen registreres hos utleier, og leietaker får en bekreftelse på e-post.',
    kort: 'Godtas elektronisk via lenke, se punkt 11',
  },
  manuell: {
    lang: 'Kontrakten godtas ved at leietaker svarer «Ja, jeg godtar kontrakten» på e-posten kontrakten ble sendt med, ' +
      'eller signerer og returnerer kontrakten på e-post. Svaret regnes som leietakers signatur. Datoen for svaret registreres hos utleier.',
    kort: 'Godtas ved svar på e-post, se punkt 11',
  },
};

function lagKontraktPdf(rad, p, tz, manuell) {
  var signering = manuell ? SIGNERING.manuell : SIGNERING.elektronisk;
  var props = PropertiesService.getScriptProperties();
  var mal = DriveApp.getFileById(props.getProperty('KONTRAKTSMAL_ID'));
  var mappeId = props.getProperty('KONTRAKT_MAPPE_ID');
  var mappe = mappeId ? DriveApp.getFolderById(mappeId) : DriveApp.getRootFolder();
  var navn = 'Kontrakt Neptun ' + rad[10] + ' – ' + String(rad[2] || '').trim() + ' – ' + p.fra;

  var kopi = mal.makeCopy(navn, mappe);
  try {
    var doc = DocumentApp.openById(kopi.getId());
    var verdier = {
      NAVN: rad[2], ADRESSE: rad[3], TELEFON: rad[5], EPOST: rad[4],
      PERIODE: visPeriode(p), LEIETYPE: rad[11] || '–', FORMAL: rad[6], DELTAKERE: rad[7],
      REFERANSE: rad[10], KONTRAKTSDATO: Utilities.formatDate(new Date(), tz, 'dd.MM.yyyy'),
      PRIS: formaterKroner(rad[KOL_PRIS - 1]) + ' inkl. vask',
      SPESIELL_AVTALE: String(rad[KOL_SPESIELL_AVTALE - 1] || '').trim() || 'Ingen',
      UTLEIER_NAVN: props.getProperty('UTLEIER_NAVN') || 'Utleieansvarlig, Soon Seilforening',
      SIGNERING: signering.lang,
      SIGNERING_KORT: signering.kort,
    };
    var deler = [doc.getBody(), doc.getHeader(), doc.getFooter()];
    Object.keys(verdier).forEach(function (k) {
      // replaceText bruker regulære uttrykk: \ og $ i verdien må beskyttes
      var verdi = String(verdier[k] === undefined || verdier[k] === null ? '' : verdier[k]).replace(/\\/g, '\\\\').replace(/\$/g, '\\$');
      deler.forEach(function (del) {
        if (del) del.replaceText('\\{\\{' + k + '\\}\\}', verdi);
      });
    });
    doc.saveAndClose();
    return mappe.createFile(kopi.getAs(MimeType.PDF).setName(navn + '.pdf'));
  } finally {
    kopi.setTrashed(true); // Bare PDF-en tas vare på
  }
}

/**
 * Kontrakt uten godkjenningslenke. Kunden godtar ved å svare «Ja» på e-posten (eller signere og returnere).
 * Brukes fram til nettsiden er åpen for alle, og for kunder som allerede har fått kontrakt i gammelt format.
 * Admin velger: lage PDF og sende e-post med en gang, eller bare lage PDF-en (for å sende selv).
 * Når kunden har svart ja: skriv datoen i Godtatt (U) og sett status Signert. Da lages fakturagrunnlaget som vanlig.
 */
function kontraktUtenLenkeValgtRad() {
  var ui = SpreadsheetApp.getUi();
  var aktivt = SpreadsheetApp.getActiveSheet();
  if (aktivt.getName() !== SHEET_NAME) return ui.alert('Gå til arket «' + SHEET_NAME + '» og velg raden først.');
  var radnr = aktivt.getActiveRange().getRow();
  if (radnr < 2) return ui.alert('Velg en rad med en forespørsel (klikk i raden).');

  var spreadsheet = SpreadsheetApp.openById(SHEET_ID);
  var sheet = spreadsheet.getSheetByName(SHEET_NAME);
  var tz = spreadsheet.getSpreadsheetTimeZone();
  var rad = sheet.getRange(radnr, 1, 1, KOL_KONTRAKT_LENKE).getValues()[0];
  var status = String(rad[KOL_STATUS - 1] || '').trim().toLowerCase();
  var epost = String(rad[4] || '').trim();
  var pris = rad[KOL_PRIS - 1];

  if (erForeningsarrangement(rad)) return ui.alert('Dette er et foreningsarrangement. Det sendes ingen kontrakt.');
  if (status !== 'godkjent') return ui.alert('Status må være Godkjent. Raden har status «' + rad[KOL_STATUS - 1] + '».');
  if (pris === '' || pris === null || pris === false) return ui.alert('Fyll inn pris i kolonne Q først.');
  if (!String(rad[11] || '').trim()) {
    if (ui.alert('Leietype mangler', 'Kolonne L (Leietype) er tom, så kontrakten får «–» som leietype. Fortsette?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  }
  if (!PropertiesService.getScriptProperties().getProperty('KONTRAKTSMAL_ID')) return ui.alert('Skriptegenskapen KONTRAKTSMAL_ID mangler. Se docs/utleie.md.');
  var praktiskInfo = hentPraktiskInfo();
  if (!praktiskInfo) return ui.alert('Fant ikke «Neptun praktisk info» som PDF. Sjekk at skriptegenskapen PRAKTISK_INFO_ID peker på PDF-filen i Google Disk. Se docs/utleie.md.');

  var p = periode(rad, tz);
  var valg = ui.alert('Kontrakt uten lenke',
    String(rad[2]) + (epost ? ' (' + epost + ')' : '') + '\n' + visPeriode(p) + '\nPris: ' + formaterKroner(pris) +
      '\n\nJA: lag PDF og send e-post til kunden (ber om svar «Ja, jeg godtar kontrakten»).' +
      '\nNEI: bare lag PDF-en, så sender du den selv.' + (iTestmodus() ? '\n\n(TESTMODUS: e-post går bare til TEST_EPOST.)' : ''),
    ui.ButtonSet.YES_NO_CANCEL);
  if (valg === ui.Button.CANCEL || valg === ui.Button.CLOSE) return;
  if (valg === ui.Button.YES && !epost) return ui.alert('Raden mangler e-postadresse (kolonne E).');

  var referanse = String(rad[10] || '').trim();
  if (!referanse) {
    referanse = genererRandomStreng(8);
    sheet.getRange(radnr, 11).setValue(referanse);
    rad[10] = referanse;
  }
  var pdf = lagKontraktPdf(rad, p, tz, true);
  sheet.getRange(radnr, KOL_KONTRAKT_SENDT).setValue(Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd'));
  sheet.getRange(radnr, KOL_KONTRAKT_LENKE).setValue(pdf.getUrl());

  if (valg === ui.Button.YES) {
    var navn = String(rad[2] || '').trim() || 'deg';
    var tekst = 'Hei ' + navn + ',\n\n' +
      'Vedlagt finner du kontrakten for leie av Neptun i ny utgave og praktisk info om lokalet. Kontrakten erstatter den du eventuelt har fått fra oss tidligere.\n\n' +
      'Periode: ' + visPeriode(p) + '\n' + (rad[11] ? 'Leietype: ' + rad[11] + '\n' : '') + 'Pris: ' + formaterKroner(pris) + '\n\n' +
      'Les gjennom kontrakten, og svar på denne e-posten med «Ja, jeg godtar kontrakten». ' +
      'Du kan også signere kontrakten og sende den tilbake til oss.\n\n' +
      'Faktura sendes ca. tre uker før leiedato. Avbestillingsvilkårene står i punkt 10 i kontrakten.\n\n' + VISNING_TEKST + SIGNATUR;
    sendTilKunde(epost, 'Kontrakt for leie av Neptun. REF: ' + referanse, tekst, [pdf.getBlob(), praktiskInfo]);
    ui.alert('Kontrakten er sendt' + (iTestmodus() ? ' (til TEST_EPOST)' : ' til ' + epost) + '.\n\n' +
      'Når kunden svarer ja: skriv datoen i Godtatt (U) og sett status Signert.');
  } else {
    ui.alert('Kontrakten er laget:\n' + pdf.getUrl() + '\n\nNår kunden svarer ja: skriv datoen i Godtatt (U) og sett status Signert.');
  }
}

// Henter «Neptun praktisk info.pdf» fra Google Disk (skriptegenskapen PRAKTISK_INFO_ID). Null hvis den mangler.
function hentPraktiskInfo() {
  var id = PropertiesService.getScriptProperties().getProperty('PRAKTISK_INFO_ID');
  if (!id) return null;
  try {
    var fil = DriveApp.getFileById(id);
    var type = fil.getMimeType();
    var blob;
    if (type === 'application/pdf') {
      blob = fil.getBlob();
      // Har gitt tomme vedlegg. Er blob-en tom, hentes filen direkte fra Drive i stedet.
      if (!blob || blob.getBytes().length === 0) {
        var svar = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(id) + '?alt=media&supportsAllDrives=true', {
          headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
          muteHttpExceptions: true,
        });
        if (svar.getResponseCode() !== 200) {
          Logger.log('Praktisk info: Drive svarte ' + svar.getResponseCode() + ': ' + svar.getContentText().slice(0, 200));
          return null;
        }
        blob = svar.getBlob();
      }
    }
    else if (type.indexOf('application/vnd.google-apps.') === 0 && type !== 'application/vnd.google-apps.folder' && type !== 'application/vnd.google-apps.shortcut') blob = fil.getAs('application/pdf'); // Google-dokument: eksporteres som PDF
    else {
      // Alt annet (Word, bilde, snarvei …) ville gitt et ødelagt vedlegg. Da stopper skriptet heller.
      Logger.log('Praktisk info: filen «' + fil.getName() + '» er ikke en PDF (' + type + ').');
      return null;
    }
    if (!blob || blob.getBytes().length === 0) {
      Logger.log('Praktisk info: filen «' + fil.getName() + '» ga et tomt vedlegg (' + fil.getSize() + ' byte i Drive).');
      return null; // Aldri send et tomt vedlegg
    }
    Logger.log('Praktisk info: ' + blob.getBytes().length + ' byte lagt ved.');
    return blob.setContentType('application/pdf').setName('Neptun praktisk info.pdf');
  } catch (feil) {
    Logger.log('Praktisk info: ' + feil.message);
    return null;
  }
}

// Menyvalg: viser om vedlegget kan hentes og hvor stort det er, uten å sende noe.
function sjekkPraktiskInfo() {
  var blob = hentPraktiskInfo();
  SpreadsheetApp.getUi().alert(blob
    ? 'Vedlegget er i orden: ' + Math.round(blob.getBytes().length / 1024) + ' kB.'
    : 'Vedlegget kan ikke brukes (mangler, er tomt eller er ikke en PDF). Se Apps Script → Kjøringer for detaljer.');
}

// Finner raden med referanse og nøkkel. Returnerer { sheet, radnr, rad, tz } eller null.
function finnKontraktRad(ref, nokkel) {
  ref = String(ref || '').trim();
  nokkel = String(nokkel || '').trim();
  if (!/^[A-Z0-9]{6,12}$/.test(ref) || !/^[A-Z0-9]{20,40}$/.test(nokkel)) return null;
  var spreadsheet = SpreadsheetApp.openById(SHEET_ID);
  var sheet = spreadsheet.getSheetByName(SHEET_NAME);
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][10]).trim() === ref && String(data[i][KOL_KONTRAKT_NOKKEL - 1]).trim() === nokkel) {
      return { sheet: sheet, radnr: i + 1, rad: data[i], tz: spreadsheet.getSpreadsheetTimeZone() };
    }
  }
  return null;
}

// Det kunden ser på godkjenningssiden. Bare det som står i kontrakten om leien, ikke kontaktinfo.
function kontraktInfo(ref, nokkel) {
  var f = finnKontraktRad(ref, nokkel);
  if (!f) return { status: 'ugyldig' };
  var status = String(f.rad[KOL_STATUS - 1] || '').trim().toLowerCase();
  var p = periode(f.rad, f.tz);
  var godtatt = f.rad[KOL_GODTATT - 1];
  return {
    status: 'suksess',
    referanse: String(f.rad[10]),
    fra: p.fra,
    til: p.til,
    leietype: String(f.rad[11] || ''),
    pris: formaterKroner(f.rad[KOL_PRIS - 1]),
    godtatt: godtatt ? Utilities.formatDate(new Date(godtatt), f.tz, "dd.MM.yyyy 'kl.' HH:mm") : null,
    kanGodtas: !godtatt && status === 'godkjent',
  };
}

function godtaKontrakt(ref, nokkel) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return { status: 'opptatt' };
  try {
    var f = finnKontraktRad(ref, nokkel);
    if (!f) return { status: 'ugyldig' };
    if (f.rad[KOL_GODTATT - 1]) return { status: 'allerede', godtatt: Utilities.formatDate(new Date(f.rad[KOL_GODTATT - 1]), f.tz, "dd.MM.yyyy 'kl.' HH:mm") };
    if (String(f.rad[KOL_STATUS - 1] || '').trim().toLowerCase() !== 'godkjent') return { status: 'ikke_aktuell' };

    var naa = new Date();
    var tid = Utilities.formatDate(naa, f.tz, "dd.MM.yyyy 'kl.' HH:mm");
    f.sheet.getRange(f.radnr, KOL_GODTATT).setValue(naa);
    f.sheet.getRange(f.radnr, KOL_STATUS).setValue('Signert');

    var p = periode(f.rad, f.tz);
    var navn = String(f.rad[2] || '').trim() || 'deg';
    var referanse = String(f.rad[10]);
    sendTilKunde(String(f.rad[4]).trim(), 'Kontrakten er godtatt. REF: ' + referanse,
      'Hei ' + navn + ',\n\nDu godtok kontrakten for leie av Neptun ' + tid + '.\n\n' +
        'Periode: ' + visPeriode(p) + '\nPris: ' + formaterKroner(f.rad[KOL_PRIS - 1]) + '\n\n' +
        'Faktura sendes ca. tre uker før leiedato. Ta vare på denne e-posten.' + SIGNATUR);
    sendTilAdmin('Kontrakt godtatt: ' + navn + ' (' + visPeriode(p) + ')',
      'Kontrakten med referanse ' + referanse + ' ble godtatt ' + tid + '. Status er satt til Signert.');
    try {
      synkroniserKalenderUtenLaas();
    } catch (feil) {
      Logger.log('Kalenderen ble ikke oppdatert: ' + feil); // Tas igjen ved neste timelige kjøring
    }
    return { status: 'godtatt', godtatt: tid };
  } finally {
    lock.releaseLock();
  }
}

function visPeriode(p) {
  return p.fra === p.til ? formaterVisning(p.fra) : formaterVisning(p.fra) + '–' + formaterVisning(p.til);
}

function formaterKroner(verdi) {
  if (typeof verdi === 'number') return verdi === 0 ? '0 kr' : String(verdi).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' kr';
  return String(verdi || '').trim();
}

function nettsideUrl() {
  var url = PropertiesService.getScriptProperties().getProperty('NETTSIDE_URL') || 'https://soonseilforening.netlify.app';
  return url.replace(/\/+$/, '');
}


/* ---------- Fakturagrunnlag ----------
 * Foreningen har ingen integrasjon mot Unimicro. Skriptet lager et fakturagrunnlag (PDF) i mappen
 * «Faktura Neptun», og økonomiansvarlig lager fakturaen i Unimicro for hånd ut fra det.
 * Lages automatisk (hver time) når status er Signert og det er FAKTURA_DAGER_FOR dager eller færre
 * til første leiedag, eller med en gang med Neptun → Lag fakturagrunnlag (valgt rad).
 * Når fakturaen er sendt fra Unimicro, setter admin status til Fakturert.
 */

function lagForfalteFakturagrunnlag() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  try {
    var spreadsheet = SpreadsheetApp.openById(SHEET_ID);
    var sheet = spreadsheet.getSheetByName(SHEET_NAME);
    var data = sheet.getDataRange().getValues();
    var tz = spreadsheet.getSpreadsheetTimeZone();
    var idag = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
    for (var i = 1; i < data.length; i++) {
      var rad = data[i];
      if (String(rad[KOL_STATUS - 1] || '').trim().toLowerCase() !== 'signert') continue;
      if (rad[KOL_FAKTURA_LAGET - 1] || erForeningsarrangement(rad)) continue;
      var p = periode(rad, tz);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(p.fra) || dagerMellom(idag, p.fra) > FAKTURA_DAGER_FOR) continue;
      lagFakturagrunnlag(sheet, i + 1, rad, p, tz);
    }
  } finally {
    lock.releaseLock();
  }
}

function lagFakturagrunnlagValgtRad() {
  var ui = SpreadsheetApp.getUi();
  var aktivt = SpreadsheetApp.getActiveSheet();
  if (aktivt.getName() !== SHEET_NAME) return ui.alert('Gå til arket «' + SHEET_NAME + '» og velg raden først.');
  var radnr = aktivt.getActiveRange().getRow();
  if (radnr < 2) return ui.alert('Velg en rad med en forespørsel (klikk i raden).');
  var spreadsheet = SpreadsheetApp.openById(SHEET_ID);
  var sheet = spreadsheet.getSheetByName(SHEET_NAME);
  var tz = spreadsheet.getSpreadsheetTimeZone();
  var rad = sheet.getRange(radnr, 1, 1, KOL_FAKTURA_LENKE).getValues()[0];
  var status = String(rad[KOL_STATUS - 1] || '').trim().toLowerCase();

  if (erForeningsarrangement(rad)) return ui.alert('Dette er et foreningsarrangement. Det skal ikke faktureres.');
  if (status !== 'signert' && status !== 'godkjent' && status !== 'fakturert') {
    return ui.alert('Fakturagrunnlag lages for rader med status Signert (eller Godkjent). Raden har status «' + rad[KOL_STATUS - 1] + '».');
  }
  if (rad[KOL_PRIS - 1] === '' || rad[KOL_PRIS - 1] === null) return ui.alert('Fyll inn pris i kolonne Q først.');
  var igjen = rad[KOL_FAKTURA_LAGET - 1] ? '\n\nEt fakturagrunnlag ble laget ' + formaterDatoSikkert(rad[KOL_FAKTURA_LAGET - 1], tz) + '. Lage et nytt?' : '';
  var ikkeSignert = status === 'godkjent' ? '\n\nObs: kunden har ikke godtatt kontrakten ennå.' : '';
  var p = periode(rad, tz);
  if (ui.alert('Lag fakturagrunnlag', String(rad[2]) + '\n' + visPeriode(p) + '\nBeløp: ' + formaterKroner(rad[KOL_PRIS - 1]) + ikkeSignert + igjen, ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  var fil = lagFakturagrunnlag(sheet, radnr, rad, p, tz);
  ui.alert('Fakturagrunnlaget er lagret i «' + fil.mappe + '»:\n' + fil.url);
}

// Lager fakturagrunnlaget som PDF, lagrer lenken i arket og gir beskjed til admin/økonomi.
function lagFakturagrunnlag(sheet, radnr, rad, p, tz) {
  var props = PropertiesService.getScriptProperties();
  var mappe = fakturaMappe();
  var idag = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  var referanse = String(rad[10] || '').trim();
  var navn = String(rad[2] || '').trim();
  var belop = rad[KOL_PRIS - 1];

  // Foreslått forfall: FORFALL_DAGER etter i dag, men senest dagen før første leiedag
  var forfall = leggTilDager(idag, FORFALL_DAGER);
  var dagenFor = leggTilDager(p.fra, -1);
  if (forfall > dagenFor) forfall = dagenFor < idag ? idag : dagenFor;

  var tittel = 'Fakturagrunnlag Neptun ' + referanse + ' – ' + navn + ' – ' + p.fra;
  var doc = DocumentApp.create(tittel);
  var fil = DriveApp.getFileById(doc.getId());
  try {
    var body = doc.getBody();
    body.setMarginTop(50).setMarginBottom(50).setMarginLeft(60).setMarginRight(60);
    var h = body.appendParagraph('Fakturagrunnlag – utleie av Neptun');
    h.setHeading(DocumentApp.ParagraphHeading.HEADING1).editAsText().setForegroundColor('#0C1C8C');
    body.appendParagraph('Soon Seilforening · Storgata 29B, 1555 Son').editAsText().setForegroundColor('#5B6170').setFontSize(9);

    tabell(body, 'Faktura', [
      ['Referanse', referanse],
      ['Grunnlag laget', formaterVisning(idag)],
      ['Foreslått forfall', formaterVisning(forfall)],
    ]);
    tabell(body, 'Kunde', [
      ['Navn', navn],
      ['Adresse', String(rad[3] || '')],
      ['E-post', String(rad[4] || '')],
      ['Telefon', String(rad[5] || '')],
      ['Medlem', String(rad[8] || '')],
    ]);
    tabell(body, 'Leieforhold', [
      ['Lokale', 'Selskapslokalet Neptun'],
      ['Periode', visPeriode(p)],
      ['Leietype', String(rad[11] || '')],
      ['Formål', String(rad[6] || '')],
      ['Kontrakt godtatt', rad[KOL_GODTATT - 1] ? Utilities.formatDate(new Date(rad[KOL_GODTATT - 1]), tz, "dd.MM.yyyy 'kl.' HH:mm") : 'Ikke godtatt'],
      ['Spesiell avtale', String(rad[KOL_SPESIELL_AVTALE - 1] || '').trim() || 'Ingen'],
    ]);

    body.appendParagraph('Fakturalinje').setHeading(DocumentApp.ParagraphHeading.HEADING3);
    var linjer = body.appendTable([
      ['Beskrivelse', 'Beløp'],
      ['Leie av selskapslokalet Neptun, ' + (rad[11] ? String(rad[11]).toLowerCase() + ', ' : '') + visPeriode(p) + ' (inkl. vask). Ref. ' + referanse, formaterKroner(belop)],
      ['Sum å betale', formaterKroner(belop)],
    ]);
    linjer.getRow(0).editAsText().setBold(true);
    linjer.getRow(2).editAsText().setBold(true);
    linjer.setColumnWidth(1, 110);

    body.appendParagraph(
      'Beløpet i regnearket (kolonne Pris) er brukt. Eventuell medlemsrabatt er allerede trukket fra der. ' +
        'Lag fakturaen i Unimicro, send den til kunden, og sett status til Fakturert i regnearket «Neptun forespørsel».'
    ).editAsText().setFontSize(9).setForegroundColor('#5B6170');
    doc.saveAndClose();

    var pdf = mappe.createFile(fil.getAs(MimeType.PDF).setName(tittel + '.pdf'));
    sheet.getRange(radnr, KOL_FAKTURA_LAGET).setValue(idag);
    sheet.getRange(radnr, KOL_FAKTURA_LENKE).setValue(pdf.getUrl());

    var tekst = 'Et fakturagrunnlag for leie av Neptun er laget.\n\n' +
      'Kunde: ' + navn + '\nPeriode: ' + visPeriode(p) + '\nBeløp: ' + formaterKroner(belop) +
      '\nForeslått forfall: ' + formaterVisning(forfall) + '\n\nFakturagrunnlag: ' + pdf.getUrl() + '\n\n' +
      'Lag fakturaen i Unimicro, og sett status til Fakturert i regnearket når den er sendt.';
    sendTilAdmin('Fakturagrunnlag: ' + navn + ' (' + visPeriode(p) + ')', tekst);
    var okonomi = props.getProperty('FAKTURA_EPOST');
    if (okonomi) sendEpost(okonomi, 'Fakturagrunnlag: ' + navn + ' (' + visPeriode(p) + ')', tekst, false);
    return { url: pdf.getUrl(), mappe: mappe.getName() };
  } finally {
    fil.setTrashed(true); // Bare PDF-en tas vare på
  }
}

function tabell(body, overskrift, rader) {
  body.appendParagraph(overskrift).setHeading(DocumentApp.ParagraphHeading.HEADING3);
  var t = body.appendTable(rader);
  for (var r = 0; r < t.getNumRows(); r++) {
    t.getCell(r, 0).editAsText().setBold(true);
    t.getCell(r, 0).setBackgroundColor('#EEF0F9');
  }
  t.setColumnWidth(0, 130);
  return t;
}

function fakturaMappe() {
  var id = PropertiesService.getScriptProperties().getProperty('FAKTURA_MAPPE_ID');
  if (id) return DriveApp.getFolderById(id);
  var funnet = DriveApp.getFoldersByName(FAKTURA_MAPPE_NAVN);
  if (funnet.hasNext()) return funnet.next();
  throw new Error('Fant ikke mappen «' + FAKTURA_MAPPE_NAVN + '» i Google Disk. Sett skriptegenskapen FAKTURA_MAPPE_ID.');
}

function varsleOkonomiOmAvbestilling(rad, p, status, refusjon) {
  var tekst = 'Leien av Neptun for ' + String(rad[2] || '').trim() + ' (' + visPeriode(p) + ', ref. ' + rad[10] + ') er ' +
    (status === 'avlyst' ? 'avlyst av foreningen' : 'avbestilt av kunden') + ' etter at fakturagrunnlaget ble laget.\n\n' +
    'Beløp: ' + formaterKroner(rad[KOL_PRIS - 1]) + '\nRefusjon etter vilkårene: ' + refusjon + '\n\n' +
    'Lag kreditnota eller tilbakebetaling i Unimicro etter refusjonen over.';
  var tittel = 'Avbestilling etter fakturagrunnlag: ' + String(rad[2] || '').trim();
  sendTilAdmin(tittel, tekst);
  var okonomi = PropertiesService.getScriptProperties().getProperty('FAKTURA_EPOST');
  if (okonomi) sendEpost(okonomi, tittel, tekst, false);
}

// "yyyy-MM-dd" pluss antall dager (kan være negativt)
function leggTilDager(iso, dager) {
  var d = iso.split('-');
  var dato = new Date(Date.UTC(Number(d[0]), Number(d[1]) - 1, Number(d[2]) + dager));
  return dato.toISOString().slice(0, 10);
}
