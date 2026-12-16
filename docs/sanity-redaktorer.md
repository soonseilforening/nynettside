# Slik legger du inn nyheter og aktiviteter på nettsiden

Veiledning for gruppeledere og andre som skriver for Soon Seilforening.

Sist oppdatert: 16. desember 2026

## Kort fortalt

Du skriver i **Sanity Studio**: https://soonseilforening.sanity.studio

Det du publiserer der, vises på soonseilforening.no med en gang. Du trenger ingen andre verktøy.

Spørsmål? Send en e-post til kontoret@soonsf.no.

## 1. Logg inn første gang

1. Du får en invitasjon på e-post fra Sanity. Trykk på lenken i e-posten.
2. Logg inn med Google-kontoen din (helst funksjonsadressen til gruppen, f.eks. jolle@soonsf.no) eller med e-post og passord.
3. Lagre adressen til Studio som bokmerke på mobilen eller PC-en.

Studio fungerer på både mobil og PC, men det er enklest å skrive lengre tekster på PC.

## 2. Skriv en nyhet

1. Velg **Nyhet** i menyen til venstre, og trykk på pluss-tegnet for å lage en ny.
2. Fyll ut feltene:

| Felt | Hva du skriver |
|---|---|
| Tittel | Kort og konkret, maks 100 tegn. F.eks. «Påmelding til seilkurs for barn er åpen» |
| Adresse | Trykk **Generer**. Den lages fra tittelen |
| Publiseringsdato | Dagens dato. Nyeste nyhet vises først |
| Hovedbilde | Et liggende bilde. Skriv en alt-tekst som beskriver bildet, f.eks. «Tre optimistjoller på vei ut av havna» |
| Ingress | 1–2 setninger som vises på forsiden. Hva, når og hvem det gjelder |
| Kategorier | Velg gruppen eller temaet, f.eks. Jolle eller Regatta |
| Tekst | Selve nyheten. Bruk korte avsnitt |

3. Trykk **Publiser** nede til høyre. Nyheten ligger nå på nettsiden.

Så lenge du ikke har trykket **Publiser**, er teksten et utkast som bare synes i Studio. Du kan lukke og fortsette senere.

## 3. Legg inn en aktivitet i årshjulet

Årshjulet viser de viktigste aktivitetene i året: regattaer, kurs, dugnader, årsmøte og åpne arrangementer. **Vanlige treninger og styremøter skal ikke inn.**

1. Velg **Årshjul** i menyen, og trykk på pluss-tegnet.
2. Fyll ut feltene:

| Felt | Hva du skriver |
|---|---|
| Navn på aktiviteten | F.eks. «Sooningen» eller «Vårdugnad» |
| Dato (fra) | Første dag |
| Dato (til) | Bare hvis aktiviteten går over flere dager |
| Klokkeslett | Fritekst, f.eks. «kl. 10–15» |
| Type | Regatta, Kurs, Dugnad, Klubbkveld og sosialt, Møte eller Annet |
| Gruppe | Din gruppe, eller **Alle** hvis det gjelder hele foreningen |
| Åpent for alle | Kryss av hvis også ikke-medlemmer kan delta |
| Sted | F.eks. «Neptun» eller «Sonsbukta» |
| Kort beskrivelse | Maks 300 tegn |
| Lenke | Til påmelding (Rubic, Manage2Sail) eller en nyhet |
| Kontakt (e-post) | **Bare gruppens funksjonsadresse**, f.eks. jolle@soonsf.no |

3. Trykk **Publiser**.

Hvis datoen endres eller aktiviteten avlyses: åpne aktiviteten, endre den og trykk **Publiser** igjen. Ved avlysning kan du skrive «AVLYST» først i navnet.

## 4. Gode råd om bilder

- Bruk bilder fra foreningens egne aktiviteter.
- **Spør før du publiserer bilder av barn**, og bruk ikke bilder der foreldrene har sagt nei.
- Skriv aldri fullt navn på barn i bildetekst eller nyhet.
- Store bilder rett fra mobilen går fint. Sanity gjør dem mindre selv.

## 5. Dette må du ikke gjøre

Gratisversjonen av Sanity har bare to roller, så alle som skriver, har **administratortilgang**. Det betyr at du kan gjøre mer enn du trenger. Hold deg derfor til dette:

1. **Skriv aldri personopplysninger** i Sanity: ingen telefonnumre, private e-postadresser, adresser eller helseopplysninger. Alt innholdet i Sanity er offentlig og kan leses av hvem som helst.
2. **Endre bare egne nyheter og aktiviteter**, eller det du har avtalt med den som skrev det.
3. **Slett ikke** nyheter eller aktiviteter som andre har laget. Er du usikker, avpubliser i stedet (menyen med tre prikker ved siden av **Publiser**) og si fra til kontoret@soonsf.no.
4. **Gå ikke inn på sanity.io/manage.** Der ligger innstillingene for hele prosjektet: brukere, tilgang og koblingen til nettsiden. Dette tar administrator for nettsiden seg av.
5. **Bruk ikke fanen «Vision»** i Studio. Den er et verktøy for utviklere.

## 6. Hvis noe går galt

- **Feil i en publisert nyhet:** rett feilen og trykk **Publiser** igjen.
- **Slettet noe ved en feil:** si fra med en gang til kontoret@soonsf.no. Sanity har historikk, og innholdet tas også sikkerhetskopi av.
- **Nyheten vises ikke på nettsiden:** sjekk at du har trykket **Publiser**, og last siden inn på nytt. Hjelper ikke det, send en e-post til kontoret@soonsf.no.

## For administrator av nettsiden

- Nye skribenter inviteres under **Members** på sanity.io/manage med rollen **Administrator** (gratisplanen har bare Administrator og Viewer). Maks 20 brukere.
- Ta sikkerhetskopi av innholdet jevnlig, f.eks. en gang i måneden: `npx sanity dataset export production` fra mappen `studio`. Lagre filen i foreningens Google Disk.
- Fjern tilgangen når en gruppeleder slutter.
- Tekniske detaljer står i `docs/sanity.md`.
