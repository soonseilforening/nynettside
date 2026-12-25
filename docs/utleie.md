# Utleie av Neptun – forespørsel, ledighet, kalender, kontrakt, fakturagrunnlag og avbestilling

Sist oppdatert: 10.12.2026

## Kort fortalt
Kunden ser hvilke datoer som er opptatt i en kalender i skjemaet på `/utleielokale`, og kan bare sende forespørsel på ledige datoer. Forespørselen lagres i Supabase og havner som en ny rad i regnearket **«Neptun forespørsel»** med status *Ny*. Admin får e-post og behandler forespørselen i regnearket som før, med menyen **Neptun → Sjekk og oppdater status**. Nye forespørsler behandles i den rekkefølgen de kom inn (kolonne A), så den som spurte først, får plassen, uansett hvor raden står i arket.

**Regnearket er fasit.** Rader med status *Reservert* eller *Godkjent* sperrer datoene. De vises som opptatt på nettsiden og legges automatisk i utleiekalenderen i Google Kalender. Settes status til noe annet (f.eks. *Ledig* eller *Avbestilt*), blir datoen ledig og hendelsen fjernes fra kalenderen.

```
Forespørsel:  Skjema → /api/utleie → sjekker ledighet i regnearket
                                   → Supabase (rental_requests)
                                   → Apps Script → Google Sheet → e-post til admin
Ledighet:     Skjema → /api/ledighet → Apps Script → opptatte datoer (bare datoer, ingen navn)
Kalender:     Statusendring i arket → Apps Script → utleiekalenderen i Google Kalender
```

Statusen i Supabase oppdateres ikke. Supabase er et arkiv over innkomne forespørsler, mens regnearket viser hva som faktisk gjelder.

Kostnad: gratis (Netlify, Supabase og Google Apps Script på gratisnivå).

## Leietyper og priser
Reglene ligger i `src/lib/rental.ts` og brukes både av skjemaet og av funksjonen.

| Leietype | Gyldige startdager | Dager | Pris |
|---|---|---|---|
| Ukedag, hel dag | man–tor | 1 | 5 800 kr |
| Ukedag, halv dag (uten kjøkken) | man–tor | 1 (sperrer hele datoen) | 3 900 kr |
| Helg, 1 dag | fre, lør, søn | 1 | 8 400 kr |
| Helg, 2 dager | fre (fre–lør) eller lør (lør–søn) | 2 | 11 000 kr |
| Helg, 3 dager | fre (fre–søn) | 3 | 13 600 kr |

Medlemmer får 1 000 kr rabatt ved privat arrangement. Halv dag skiller ikke mellom formiddag og ettermiddag, og det leies ikke ut to halve dager samme dato.

**Endre priser:** Prisene står tre steder, og alle må endres samtidig. Ellers kan kunden se én pris på nettsiden og få en annen i kontrakten.

1. `src/siteConfig.ts`, `priceRows`: pristabellen på utleiesiden.
2. `src/lib/rental.ts`, `priceNok`: prisen i skjemaet når kunden velger leietype.
3. `apps-script/neptun-foresporsel.gs`, prislisten øverst i skriptet: standardprisen i regnearket og kontrakten. Må også limes inn i Apps Script og lagres som **Ny versjon**.

Nytt år: endre også årstallet i overskriften «Priser dagsleie» i `src/pages/RentalPage.tsx`. Oppdater tabellen over og `content/tekster/utleielokale.md`. Øvrig tekst på utleiesiden står i `venueInfo` i `src/siteConfig.ts`.

Prisene for 2027 er de samme som for 2026 (bekreftet 25.12.2026). De kan bli endret etter årsmøtet 2027.

## Regnearket «Neptun forespørsel»
Eies av kontoret@soonsf.no. Kolonner i «Ark 1»:

| A | B | C | D | E | F | G | H | I | J |
|---|---|---|---|---|---|---|---|---|---|
| Mottatt i ark | Ønsket dato (fra) | Navn | Adresse | E-post | Telefon | Formål | Antall deltakere | Medlem? | Status |

| K | L | M | N | O | P | Q | R | S |
|---|---|---|---|---|---|---|---|---|
| Referanse | Leietype | Til dato | Kalender-ID | Avbestilt dato | Refusjon | Pris | Spesiell avtale | Foreningsarrangement |

| T | U | V | W | X | Y | Z |
|---|---|---|---|---|---|---|
| Kontrakt sendt | Godtatt | Kontrakt-nøkkel | Kontrakt (lenke) | Fakturagrunnlag laget | Fakturagrunnlag (lenke) | Avvisning sendt |

Q og R brukes i kontrakten. S er en avkrysningsboks, se «Foreningsarrangement». T–Z fylles ut av skriptet, se «Kontrakt», «Fakturagrunnlag» og «Avvisning». V skal ikke endres for hånd, ellers virker ikke kundens lenke.

Status: **Ny → Reservert / Venteliste → Godkjent → Signert → Fakturert**. *Ledig* brukes av admin ved behov. *Reservert*, *Godkjent*, *Signert* og *Fakturert* sperrer datoene. *Signert* settes av skriptet når kunden har godtatt kontrakten. *Fakturert* setter admin når fakturaen er sendt fra Unimicro. **Avbestilt** (kunden avbestiller) og **Avlyst** (foreningen avlyser) frigjør datoen, se «Avbestilling» under. **Avvist** brukes når en forespørsel ikke kan innfris, se «Avvisning».

**Svarfrist ved Reservert:** e-posten til kunden takker for forespørselen, sier at lokalet er reservert, og ber kunden svare JA innen en frist (utsendingsdato + `SVARFRIST_DAGER`, nå 10 dager). Den sier også at kunden får tilsendt en kontrakt for signering. Fristen håndheves ikke av skriptet: svarer ikke kunden, setter admin status *Ledig* for hånd.

Kolonne N fylles ut av skriptet og kobler raden til hendelsen i kalenderen. Den skal ikke endres for hånd. Slettes en rad, blir hendelsen liggende i kalenderen og må slettes der. Sett heller status til *Ledig* først, så fjernes hendelsen automatisk.

Menyen **Neptun** i regnearket:
- **Sjekk og oppdater status:** behandler nye forespørsler (som før), og oppdaterer kalenderen etterpå.
- **Oppdater utleiekalender:** gjør kalenderen lik arket med én gang.
- **Behandle avbestillinger:** behandler rader med status Avbestilt eller Avlyst med én gang (skjer ellers automatisk).
- **Slå på automatisk kalender (én gang):** se oppsett under.

Kopi av skriptet: `apps-script/neptun-foresporsel.gs`. Endres skriptet i regnearket, skal kopien oppdateres.

## Bookingvindu: åpent år og neste år
- **Åpent år (nå 2027):** forespørsler behandles som vanlig.
- **Neste år (nå 2028):** skjemaet tar imot forespørsler, men «Sjekk og oppdater status» setter dem **automatisk på Venteliste**. Kunden får en e-post om at booking for 2028 åpner i desember 2027, når foreningens egne arrangementer er satt opp. Det gjelder alle forespørsler der leieperioden slutter etter 31.12.2027. En helg 31.12.2027–02.01.2028 havner altså også på venteliste.
- **Etter neste år:** skjemaet tar ikke imot forespørsler. Kalenderen i skjemaet viser ikke senere måneder, og serveren avviser datoene.

| Hvor | Verdi nå | Betyr |
|---|---|---|
| `LAST_BOOKABLE_DATE` i `src/lib/rental.ts` | 2028-12-31 | Siste dato skjemaet godtar |
| `OPEN_BOOKING_UNTIL` i `src/lib/rental.ts` | 2027-12-31 | Etter denne datoen viser skjemaet at forespørselen settes på venteliste |
| `VENTELISTE_ETTER` i `apps-script/neptun-foresporsel.gs` | 2027-12-31 | Etter denne datoen setter skriptet automatisk Venteliste. Må være lik `OPEN_BOOKING_UNTIL` |
| `bookingWindow` i `src/siteConfig.ts` | Tekst | Vises øverst på utleiesiden |

Foreningens egne arrangementer (kryss i S) påvirkes ikke. De kan legges inn rett i arket for alle år.

**Hvert år i desember, når neste års booking åpner** (eksempel: desember 2027):
1. Legg inn foreningens arrangementer for det nye året i arket.
2. Endre `VENTELISTE_ETTER` i skriptet til 2028-12-31, lim inn skriptet og lag **Ny versjon**.
3. Endre `OPEN_BOOKING_UNTIL` til 2028-12-31, `LAST_BOOKABLE_DATE` til 2029-12-31, og teksten `bookingWindow`. Publiser nettsiden.
4. Gå gjennom ventelisten for det nye året i den rekkefølgen forespørslene kom inn (kolonne A). Sett **Ny** på dem som skal behandles, og kjør **Sjekk og oppdater status**. Kolliderer noen med foreningens arrangementer, settes de til **Avvist** først.

## Avbestilling
Reglene står på utleiesiden (`venueInfo.cancellation` i `src/siteConfig.ts`) og i skriptet (`AVBESTILLING_FRIST_DAGER` og `REDUSERT_REFUSJON`). Endres reglene, må begge stedene oppdateres.

| Hvem | Når | Refusjon |
|---|---|---|
| Kunden avbestiller | 14 dager eller mer før første leiedag | Hele leiesummen |
| Kunden avbestiller | Senere enn 14 dager før første leiedag | 50 % |
| Foreningen avlyser | Når som helst | Hele leiesummen |

Fristen regnes fra datoen status endres i arket. «14 dager eller mer» betyr at avbestilling 10. desember for leie 24. desember gir full refusjon.

**Slik gjør admin det:**
1. Kunden avbestiller på e-post til kontoret@soonsf.no med referansen sin.
2. Sett status til **Avbestilt** på raden. Må foreningen avlyse, settes status til **Avlyst**.
3. Skriptet fyller ut *Avbestilt dato* (O) og *Refusjon* (P), sender e-post til kunden med refusjonen, frigjør datoen på nettsiden og sletter hendelsen i kalenderen.
4. Står noen på venteliste for en periode som overlapper, får admin en e-post med navnene (eldste først). Sett status *Reservert* på den som skal få tilbud.

Skal refusjonen bli en annen enn skriptet har regnet ut (f.eks. etter avtale), endres kolonne P for hånd. E-posten er da allerede sendt, så kunden må få beskjed direkte. Selve tilbakebetalingen gjøres av økonomiansvarlig. Kolonne P viser hvor mye.

En rad behandles bare én gang: når kolonne O er fylt ut, sendes ingen ny e-post.

## Kontrakt
Kunden godtar kontrakten med en lenke i e-posten. Godkjenningen regnes som signatur (punkt 11 i kontrakten).

```
Status Godkjent → pris fylles inn i Q → admin: Neptun → Send kontrakt (valgt rad)
  → PDF fra malen lagres i Google Disk (lenke i W) → e-post til kunden med PDF og lenke
  → kunden åpner /utleielokale/godta → /api/utleie-godta → Apps Script
  → Godtatt (U) fylles ut, status Signert, bekreftelse til kunden og varsel til admin
```

**Slik gjør admin det:**
1. Sett status **Godkjent**. Standardprisen for leietypen fylles automatisk inn i *Pris* (Q). Wix-rader uten leietype får ingen pris, og den må fylles inn for hånd.
2. Kontroller prisen. Gjelder det et medlem som leier til privat arrangement, trekker du fra medlemsrabatten (1 000 kr) for hånd. Skriv eventuelle særavtaler i *Spesiell avtale* (R).
3. Klikk i raden og velg **Neptun → Send kontrakt (valgt rad)**. Du får se en oppsummering før noe sendes.
4. Når kunden har godtatt, blir status **Signert**, og du får e-post.

**Kontrakt uten lenke (svar på e-post).** Fram til nettsiden er åpen for alle, og for kunder som allerede har fått kontrakt i gammelt format, brukes **Neptun → Kontrakt uten lenke, svar på e-post (valgt rad)**. Status må være Godkjent og pris fylt inn. Du velger:
- **Ja:** PDF lages og sendes til kunden med beskjed om å svare «Ja, jeg godtar kontrakten» (eller signere og returnere). E-posten sier at den erstatter en eventuell tidligere kontrakt.
- **Nei:** bare PDF-en lages (lenke i W), så sender du den selv.

Punkt 11 i kontrakten og teksten under leietakers signatur tilpasses automatisk (`{{SIGNERING}}` og `{{SIGNERING_KORT}}`). Når kunden har svart ja: skriv datoen i **Godtatt (U)** og sett status **Signert**. Da lages fakturagrunnlaget som vanlig. Wix-rader mangler ofte leietype (L) og til-dato (M). Fyll dem inn før kontrakten lages, så de står riktig i kontrakten.

**Praktisk info som vedlegg.** Begge kontraktvalgene legger ved «Neptun praktisk info.pdf» sammen med kontrakten, og e-posten sier at kontrakten og praktisk info er vedlagt. Den sier også at kunden kan sende e-post til kontoret@soonsf.no (`BCC_EPOST` i skriptet) for å avtale visning av lokalet. PDF-en ligger i Google Disk (skriptegenskapen `PRAKTISK_INFO_ID`). Finner skriptet den ikke, eller er den tom eller ikke en PDF, stopper det med en melding, og ingenting sendes. Med **Neptun → Sjekk vedlegget praktisk info** ser du om vedlegget er i orden uten å sende noe. Skal teksten endres, bytter du filen i Google Disk (*Administrer versjoner → Last opp ny versjon*, så beholdes ID-en). Filen ligger ikke i repoet fordi den inneholder telefonnumre til kontaktpersoner.

Sendes kontrakten på nytt, for eksempel etter at prisen er endret, lages en ny PDF. Lenken er den samme. Når kunden har godtatt, kan kontrakten ikke sendes på nytt. Foreningsarrangementer får ingen kontrakt.

Godkjenningssiden viser bare referanse, periode, leietype og pris, ingen kontaktinfo. Lenken inneholder en tilfeldig nøkkel på 24 tegn, så den kan ikke gjettes.

**Malen** ligger i `docs/maler/Kontraktsmal_Utleie_Neptun.docx`. Vilkårene er de samme som i kontrakten foreningen brukte før desember 2026, pluss punkt 11 om elektronisk signering. Variablene står i doble krøllparenteser, f.eks. `{{NAVN}}`:

| Variabel | Fra |
|---|---|
| `{{NAVN}}`, `{{ADRESSE}}`, `{{TELEFON}}`, `{{EPOST}}` | C, D, F, E |
| `{{PERIODE}}` | B og M |
| `{{LEIETYPE}}`, `{{FORMAL}}`, `{{DELTAKERE}}` | L, G, H |
| `{{REFERANSE}}` | K |
| `{{PRIS}}` | Q |
| `{{SPESIELL_AVTALE}}` | R («Ingen» hvis tom) |
| `{{KONTRAKTSDATO}}` | Dagens dato |
| `{{UTLEIER_NAVN}}` | Skriptegenskapen `UTLEIER_NAVN` |
| `{{SIGNERING}}`, `{{SIGNERING_KORT}}` | Punkt 11 og teksten under leietakers signatur: godkjenning via lenke, eller svar på e-post |

Endres vilkårene: oppdater kopien i repoet, og bytt malen i Google Disk (eller rediger Google-dokumentet direkte og legg en ny kopi i repoet). Variablene må stå uendret.

**Oppsett (én gang):**
1. Last opp malen til Google Disk med kontoret@soonsf.no, høyreklikk → *Åpne med* → *Google Dokumenter*. Det lages et Google-dokument. Kopier ID-en fra adressen (mellom `/d/` og `/edit`).
2. Lag en mappe i Google Disk for kontraktene, for eksempel «Neptun kontrakter», og kopier ID-en fra adressen (etter `/folders/`).
3. Last opp «Neptun praktisk info.pdf» til Google Disk med kontoret@soonsf.no, og kopier ID-en fra adressen (mellom `/d/` og `/view`).
4. Skriptegenskaper: `KONTRAKTSMAL_ID`, `KONTRAKT_MAPPE_ID`, `PRAKTISK_INFO_ID`, `UTLEIER_NAVN` (navnet som står som utleier) og `NETTSIDE_URL`. Fram til lansering er `NETTSIDE_URL` = `https://soonseilforening.netlify.app`, og i testkopien er den adressen til forhåndsvisningen. Etter lansering: `https://soonseilforening.no`.
5. Skriv overskriftene `Kontrakt sendt`, `Godtatt`, `Kontrakt-nøkkel` og `Kontrakt (lenke)` i T1–W1.
6. Lim inn skriptet, lagre, og implementer som ny versjon. Første gang du velger **Send kontrakt**, ber Google om tilgang til Disk og Dokumenter. Godkjenn den.

## Avvisning
Brukes når en forespørsel ikke kan innfris, for eksempel fordi datoen er satt av til et av foreningens egne arrangementer. Sett status **Avvist**. Kunden får da en høflig e-post om at lokalet ikke er ledig den datoen, og et tilbud om hjelp til å finne en annen dato. E-posten har ingen lenke til nettsiden, fordi den nye siden ikke er lansert ennå. Lenken kan legges inn igjen etter lansering. Overlapper datoen et foreningsarrangement (kolonne S), står det at datoen er tatt i bruk av foreningen. Ellers står det at datoen allerede er reservert. Kolonne Z får dagens dato, og raden får ikke e-post igjen.

- Teksten står i `behandleAvvisninger` i skriptet og kan endres der.
- Rader uten e-postadresse og foreningsarrangementer får ingen e-post. Z blir «Ingen e-post».
- Vil du sende avvisningen på nytt, tømmer du Z.
- Rader som hadde status Avvist **før** det nye skriptet ble tatt i bruk, merkes «Før nytt system» i Z og får ingen e-post. Skal de ha brev, tømmer du Z etter at testmodus er slått av (se sjekklisten).

## Logo i e-postene
Alle e-poster til kunden har logoen øverst. E-poster til admin har den ikke.

- Logoen legges inn i selve e-posten (inline-bilde). Da vises den med en gang, også i Gmail og Outlook, uten at mottakeren må klikke «Vis bilder». Den er ikke avhengig av at nettsiden er publisert.
- E-posten sendes både som HTML (med logo) og som ren tekst, for e-postprogrammer som ikke viser HTML. Teksten skrives fortsatt som vanlig tekst i skriptet. Lenker blir klikkbare av seg selv.
- Logofilen ligger i Google Disk, og skriptegenskapen `LOGO_ID` peker på den. Mangler `LOGO_ID`, eller finner skriptet ikke filen, sendes e-posten uten logo, slik som før. Ingenting stopper.

**Oppsett:**
1. Last opp `public/logo_ssf_soon_seilforening.jpg` fra repoet til Google Disk med kontoret@soonsf.no, for eksempel i mappen «NEPTUN».
2. Kopier ID-en fra adressen til filen (mellom `/d/` og `/view`). Det skal være ID-en til **filen**, ikke mappen.
3. Legg den inn som skriptegenskapen `LOGO_ID` (*Prosjektinnstillinger* → *Skriptegenskaper*).

Skal logoen byttes, laster du opp en ny versjon av samme fil (*Administrer versjoner* → *Last opp ny versjon*), så beholdes ID-en. Bruk en liten fil (under ca. 100 kB, rundt 300–600 px bred).

## Fakturagrunnlag
Foreningen har ingen integrasjon mot Unimicro. En integrasjon koster penger og må godkjennes først. Inntil videre lager skriptet et fakturagrunnlag som PDF i mappen **«Faktura Neptun»** i Google Disk, og økonomiansvarlig lager fakturaen i Unimicro for hånd.

**Når lages det?**
- Automatisk (sjekkes hver time) når status er **Signert** og det er 21 dager eller mindre til første leiedag. Kontrakten sier at faktura sendes ca. tre uker før leiedato. Signerer kunden senere enn det, lages grunnlaget med en gang.
- Med en gang: klikk i raden og velg **Neptun → Lag fakturagrunnlag (valgt rad)**. Kan også brukes for å lage et nytt grunnlag etter at prisen er endret.

**Innhold:** referanse, kundens navn, adresse, e-post og telefon, medlemskap, periode, leietype, formål, når kontrakten ble godtatt, spesiell avtale, én fakturalinje med beløpet fra kolonne Q, og foreslått forfall. Forfallet er 14 dager fram, men senest dagen før leiedagen.

**Slik gjør økonomi det:**
1. Admin (og `FAKTURA_EPOST`, hvis satt) får e-post med lenke til fakturagrunnlaget. Lenken står også i kolonne Y.
2. Lag fakturaen i Unimicro og send den til kunden.
3. Sett status **Fakturert** i regnearket.

Avbestilles eller avlyses leien etter at fakturagrunnlaget er laget, får admin og `FAKTURA_EPOST` e-post med beløp og refusjon, så det kan lages kreditnota eller tilbakebetaling i Unimicro.

Foreningsarrangementer får aldri fakturagrunnlag.

**Oppsett:** Mappen «Faktura Neptun» må finnes i Google Disk for kontoen som eier regnearket (kontoret@soonsf.no), eller være delt med den med redigeringstilgang. Skriptet finner den på navnet. Finnes det flere mapper med samme navn, setter du skriptegenskapen `FAKTURA_MAPPE_ID` til ID-en (etter `/folders/` i adressen). Sett `FAKTURA_EPOST` til økonomiansvarlig (f.eks. okonomi@soonsf.no) hvis de skal ha beskjed direkte. Første gang ber Google om tilgang til Disk og Dokumenter.

## Foreningsarrangement
Når foreningen bruker Neptun selv, skal det ikke være leie, kontrakt eller faktura. Dette er noe annet enn medlemsrabatt, som gjelder medlemmer som leier til et privat arrangement.

**Slik legger admin inn et foreningsarrangement**, enten:
- **Via skjemaet på nettsiden:** send en vanlig forespørsel (med foreningens navn og kontoradresse). Når raden kommer i arket, kryss av i S, skriv 0 i Pris (Q), og velg **Neptun → Sjekk og oppdater status**. Raden blir da *Godkjent* uten at det sendes e-post. Kryss av i S *før* du kjører «Sjekk og oppdater status», ellers går det en vanlig svar-e-post til adressen i skjemaet.
- **Direkte i arket:** legg inn en ny rad med dato i B (og M hvis det går over flere dager), hva det gjelder i G (f.eks. «Klubbkveld»), kryss i S og status **Godkjent**.

Skjemaet godtar bare leietyper og startdager som gjelder for utleie (f.eks. ikke halv dag på fredag) og ikke datoer som er opptatt. Passer ikke arrangementet inn i det, legges det inn direkte i arket.

Datoen vises da som opptatt på nettsiden, og kalenderen får hendelsen «Neptun – Foreningsarrangement: Klubbkveld». Settes status til Avbestilt eller Avlyst, blir datoen ledig igjen uten at noen får e-post. Står noen på venteliste for perioden, får admin beskjed som vanlig.

Avkrysningsboksen lages slik: merk kolonne S → *Sett inn* → *Avkrysningsboks*.

## Utleiekalenderen (Google Kalender)
- Hver rad med status *Reservert* eller *Godkjent* blir en heldagshendelse for hele leieperioden, med tittel som «Neptun utleid – Reservert (REF ABC12345)».
- Navnet på leietakeren står ikke i kalenderen, av hensyn til personvern. Skal kalenderen bare deles med styret og utleieansvarlig, kan `VIS_NAVN_I_KALENDER` settes til `true` i skriptet.
- Kalenderen oppdateres når status eller datoer endres i arket, og i tillegg automatisk hver time.
- Ikke rediger hendelsene i kalenderen. Endringer gjøres i arket, og kalenderen følger etter.

### Oppsett (én gang)
1. Skriv overskriftene `Kalender-ID`, `Avbestilt dato`, `Refusjon`, `Pris`, `Spesiell avtale` og `Foreningsarrangement` i cellene N1 til S1 i «Ark 1». Gjør kolonne S om til avkrysningsbokser (*Sett inn* → *Avkrysningsboks*).
2. Finn kalender-ID-en: Google Kalender → tannhjulet ved utleiekalenderen → *Innstillinger og deling* → *Integrer kalender* → *Kalender-ID*. Kontoen som eier regnearket (kontoret@soonsf.no) må ha rett til å gjøre endringer i kalenderen.
3. I Apps Script: *Prosjektinnstillinger* → *Skriptegenskaper* → legg til `UTLEIEKALENDER_ID` med kalender-ID-en som verdi.
4. Lim inn det nye skriptet fra `apps-script/neptun-foresporsel.gs`, lagre, og velg *Implementer* → *Administrer implementeringer* → blyanten → *Versjon: Ny versjon* → *Implementer*. Nettapp-URL-en er den samme, så Netlify trenger ingen endring.
5. Last regnearket på nytt og velg **Neptun → Slå på automatisk kalender (én gang)**. Godkjenn tilgangen til Google Kalender når du blir spurt. Dette slår også på automatisk behandling av avbestillinger. Kjøres den på nytt, erstattes de gamle automatiske kjøringene, så ingenting dobles.

## Supabase
- Prosjekt: `soonseilforening` (eies av kontoret@soonsf.no), region i EU.
- Tabell: `rental_requests`, opprettet med `docs/sql/rental_requests.sql`.
- Row Level Security er på. Tilgangene er satt så smalt som mulig (se `docs/sql/rental_requests.sql`):
  - `anon` (publishable-nøkkelen) kan **bare legge inn** nye forespørsler. Den kan ikke lese, endre eller slette. Det er denne utleieskjemaet bruker, så en lekket nøkkel kan ikke brukes til å hente ut leietakerdata.
  - `service_role` (secret-nøkkelen) kan **bare lese**. Den brukes av keepalive-funksjonen, og senere av synkroniseringen mot Google Sheet.
- Skjemaet bruker `Prefer: return=minimal`, så lagringen ber ikke om raden tilbake. Det må det fortsette med, ellers krever lagringen lesetilgang.
- Gratisprosjekter settes på pause etter en uke uten aktivitet. `netlify/functions/supabase-keepalive.mts` gjør et lite oppslag hver dag for å hindre det. Én gang i uken var ikke nok (prosjektet ble satt på pause 9.12.2026).
- Feilsøking: Supabase → Logs → API Gateway viser hver forespørsel. `42501 permission denied for table` betyr at rollen mangler tilgang (grant). Sjekk med spørringen nederst i `docs/sql/rental_requests.sql`.

## Miljøvariabler i Netlify (alle som Secret)
| Navn | Hvor du finner verdien |
|---|---|
| `SUPABASE_URL` | Supabase → Project Settings → Data API → Project URL (`https://<id>.supabase.co`) |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → *Publishable key* (`sb_publishable_…`). Brukes av utleieskjemaet |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API Keys → *Secret keys* (`sb_secret_…`). Eldre prosjekter: fanen *Legacy API keys* → `service_role`. Brukes bare av keepalive |
| `APPS_SCRIPT_URL` | Apps Script → Implementer → Administrer implementeringer → Nettapp-URL |
| `APPS_SCRIPT_SECRET` | En lang tilfeldig tekst. Samme verdi som skriptegenskapen `NETTSIDE_SECRET` i Apps Script |

Etter endring av miljøvariabler må siden bygges på nytt (Deploys → Trigger deploy).

## Personvern (GDPR)
- Vi lagrer bare det som trengs for utleie og faktura: navn, adresse, e-post, telefon, formål, antall deltakere og medlemskap.
- Kunden må krysse av for samtykke. Tidspunktet lagres i `consent_at`.
- Opplysningene skal slettes når leieforholdet og faktureringen er avsluttet. Rutine for sletting avtales i styret.
- Skjemaet har et skjult felt (honeypot) som stopper enkle spam-roboter.

## Testing uten å sende e-post til kunder

Skriptet har **testmodus**, og den er på helt til skriptegenskapen `TESTMODUS` settes til `av`. I testmodus går *all* e-post, også varsler til admin, bare til adressen i `TEST_EPOST`, med opprinnelig mottaker i emnet («[TEST – skulle gått til …]»). Mangler `TEST_EPOST`, sendes ingenting. Menyen heter **Neptun (TESTMODUS)** så lenge testmodus er på.

Første gang automatikken slås på, merkes alle rader som allerede har status Avbestilt eller Avlyst med «Før nytt system» i kolonne O. De får aldri e-post om avbestilling.

Testmodus hindrer e-post, men statuser i arket endres fortsatt. Kjører du «Sjekk og oppdater status» i det ekte arket mens det ligger ekte forespørsler med status *Ny*, blir de satt til Reservert uten at kunden får svar. Test derfor i en kopi:

1. **Lag en kopi av regnearket:** *Fil* → *Lag en kopi*. Skriptet blir med i kopien.
2. **Skriptegenskaper i kopien:** `SHEET_ID` = kopiens ID (den lange koden i adressen mellom `/d/` og `/edit`), `NETTSIDE_SECRET` = en ny tilfeldig tekst, `TEST_EPOST` = din egen adresse, og `UTLEIEKALENDER_ID` = en egen **testkalender** (lag en ny kalender i Google Kalender). Ikke sett `TESTMODUS`.
3. **Implementer kopien som nettapp:** *Implementer* → *Ny implementering* → *Nettapp*, *Utfør som: meg*, *Hvem har tilgang: Alle*. Kopier nettapp-URL-en.
4. **Pek forhåndsvisningen mot kopien:** Netlify → *Project configuration* → *Environment variables*. Endre `APPS_SCRIPT_URL` og `APPS_SCRIPT_SECRET`, og gi dem egne verdier for *Deploy Previews* (kopiens URL og den nye nøkkelen). *Production* skal beholde de ekte verdiene. Bygg forhåndsvisningen på nytt.
5. **Test i forhåndsvisningen** av «Neste publisering»: send forespørsler, sett statuser, avbestill og prøv foreningsarrangement. All e-post kommer til deg, og ingenting skjer i det ekte arket eller kalenderen.

Forespørsler fra forhåndsvisningen lagres også i Supabase, i den samme tabellen som de ekte. Det gjør ikke noe, men de kan slettes etterpå i Supabase → Table Editor.

## Ta i bruk i det ekte arket (sjekkliste)

Testen i kopien ble godkjent 11.12.2026. Gjør punktene i rekkefølge, helst på et rolig tidspunkt, og si fra til kontoret først.

**Før du bytter skript**
1. Åpne Apps Script i det ekte arket → *Implementer* → *Administrer implementeringer*. Noter hvilken nettapp som er aktiv. **Ikke slett den.** Wix og Netlify bruker URL-en dens.
2. Behandle alle rader med status *Ny* med det gamle skriptet først. Det nye skriptet starter i testmodus, og «Sjekk og oppdater status» ville da satt dem til Reservert uten at kunden får svar.
3. Flytt eventuelle rader som ligger langt nede i arket, opp rett under de andre.
4. Skriv overskriftene i N1–Z1 (se tabellen øverst). Legg avkrysningsbokser bare i S, fra S2 og nedover.

**Skriptegenskaper i det ekte arket.** `NETTSIDE_SECRET` finnes fra før og skal ikke endres. Legg til:
- `TEST_EPOST`: din egen adresse. Testmodus er på helt til punkt 11.
- `UTLEIEKALENDER_ID`: kalenderen som skal brukes. Anbefaling: lag en **ny** kalender («Neptun utleie»). Skriver Wix fortsatt til den gamle utleiekalenderen, blir det doble hendelser hvis begge bruker samme kalender.
- `KONTRAKTSMAL_ID`, `KONTRAKT_MAPPE_ID`, `PRAKTISK_INFO_ID`, `UTLEIER_NAVN`
- `UTLEIEANSVARLIG_NAVN`: navnet i signaturen i alle e-poster til kunden («Vennlig hilsen / [navn] / Utleieansvarlig / Soon Seilforening»). Byttes når utleieansvarlig byttes.
- `LOGO_ID`: ID-en til logoen i Google Disk (se «Logo i e-postene»). Valgfri.
- `NETTSIDE_URL`: `https://soonseilforening.netlify.app` (se merknaden under)
- `FAKTURA_EPOST`: valgfri, f.eks. økonomiansvarlig
- `SHEET_ID` skal **ikke** settes i det ekte arket.

**Bytt skript**
5. Lim inn `apps-script/neptun-foresporsel.gs` fra branchen `utvikling` (ca. 1 000 linjer) og lagre.
6. *Administrer implementeringer* → blyanten på den aktive nettappen → **Ny versjon** → *Implementer*. URL-en blir den samme, så Wix og Netlify trenger ingen endring.
7. Last arket på nytt. Menyen heter nå **Neptun (TESTMODUS)**.
8. Velg **Slå på automatisk kalender (én gang)**. Sjekk at gamle avbestillinger er merket «Før nytt system» i kolonne O, og at det står `vedRedigering` og `timeligOppdatering` under *Utløsere*.

**Kontroller**
9. Send en forespørsel fra Wix-skjemaet med «TEST» i navnet. Den skal komme rett under de andre radene, og du skal få e-post merket «[TEST …]».
10. Sjekk at kalenderen har hendelser for kommende reservasjoner og at prisene er fylt inn i Q.
11. Sett skriptegenskapen `TESTMODUS` = `av`. Send en ny test fra Wix. Nå skal kontoret få e-posten. Slett testradene.
12. Har du satt rader til **Avvist** før byttet, og de skal ha avvisningsbrev: tøm kolonne Z på de radene og velg **Neptun → Behandle avbestillinger og avvisninger**.

**Merknad om kontrakter før lansering.** Den nye siden er ikke lansert ennå, og lenken i e-posten ville gått til testadressen på netlify.app. Bruk **Kontrakt uten lenke, svar på e-post** fram til siden er åpen for alle, ikke «Send kontrakt». Fakturagrunnlag lages bare for rader med status Signert, så det skjer heller ikke før kontraktene sendes fra skriptet.

**Etterpå:** La testkopien stå, og bruk den til senere tester. `APPS_SCRIPT_URL` og `APPS_SCRIPT_SECRET` for *Deploy Previews* kan stå som de er. Får «Neste publisering» et nytt nummer, må `NETTSIDE_URL` i testkopien oppdateres.

## Feilsøking
- **Ny forespørsel vises ikke i arket, men kontoret fikk e-post:** eldre versjoner av skriptet (før 10.12.2026) la nye rader under den siste raden med innhold i *noen* kolonne. Avkrysningsbokser og formler langt ned gjorde at radene havnet langt nede. Den nye versjonen legger raden rett under den siste raden med noe i kolonne A. Ligger det rader langt nede fra før, klipper du dem ut og limer dem inn rett under de andre.
- **Tre nettapper i det ekte arket (registrert 14.12.2026):** Apps Script-prosjektet har tre implementeringer: «DoPost», «doPost-script_1» og en eldre «DoPost». Nettsiden (`APPS_SCRIPT_URL`, Production) bruker **«doPost-script_1»**. Vi vet ikke sikkert hvilken Wix bruker. Når skriptet endres, må alle tre få **Ny versjon** fram til lansering. De to som ikke brukes, arkiveres etter lansering (se `docs/lansering.md`).
- **Wix-skjemaet:** Wix sender forespørsler via en automatisering («Send data til en webhook») til nettapp-URL-en i det ekte arket. Lages det en ny implementering i Apps Script, må den nye URL-en inn både i Wix-automatiseringen og i `APPS_SCRIPT_URL` (Production) i Netlify. Ikke slett den aktive implementeringen. Endre den med blyanten → *Ny versjon*, så beholdes URL-en.
- **Kalenderen i skjemaet vises ikke:** `/api/ledighet` fikk ikke svar fra regnearket. Skjemaet virker likevel, og admin sjekker ledigheten manuelt. Se Netlify → Logs → Functions → `utleie-ledighet`. Vanlig årsak: skriptet er ikke implementert som ny versjon etter at det ble endret.
- **En dato vises ikke som opptatt:** sjekk at status er nøyaktig *Reservert* eller *Godkjent*, og at datoene står i kolonne B og M. Nettsiden kan være opptil et par minutter bak arket.
- **Kunden fikk ikke e-post om avbestilling:** sjekk at kolonne O er fylt ut (da er raden behandlet), og se Apps Script → *Kjøringer*. Tøm kolonne O og velg **Neptun → Behandle avbestillinger** for å sende på nytt.
- **Fakturagrunnlaget kommer ikke:** sjekk at status er nøyaktig *Signert*, at det er 21 dager eller mindre til leiedagen, at Pris (Q) er fylt ut, og at kolonne X er tom. Feil vises i Apps Script → *Kjøringer*. Vanlig årsak: skriptet finner ikke mappen «Faktura Neptun».
- **Kunden får «Vi finner ikke kontrakten»:** lenken er ufullstendig, eller kolonne K eller V er endret. Send kontrakten på nytt.
- **«Kontrakten kan ikke godtas lenger»:** status er ikke Godkjent (f.eks. Avbestilt eller endret for hånd).
- **Send kontrakt gir feil om malen:** sjekk `KONTRAKTSMAL_ID`, og at malen er et Google-dokument, ikke en .docx-fil.
- **Hendelsen kommer ikke i kalenderen:** sjekk at `UTLEIEKALENDER_ID` er riktig, og velg **Neptun → Oppdater utleiekalender**. Feil vises i Apps Script → *Kjøringer*.
- **Skjemaet sier «Vi klarte ikke å ta imot forespørselen»:** både Supabase og Apps Script feilet. Se Netlify → Logs → Functions → `utleie-foresporsel`.
- **Raden kommer ikke i arket:** sjekk at `APPS_SCRIPT_URL` er siste implementering, og at `APPS_SCRIPT_SECRET` er lik `NETTSIDE_SECRET`.
- **Feilrader i arket** (kolonne B = «FEIL») viser feilmeldingen fra skriptet.
