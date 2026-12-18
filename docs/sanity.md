# Sanity – nyheter og årshjul

Sist oppdatert: 16. desember 2026

## Kort fortalt

Nyhetene og årshjulet skrives i **Sanity Studio**, og nettsiden henter dem derfra. Skribentene trenger verken GitHub, Bolt eller Netlify.

| Del | Hvor |
|---|---|
| Sanity-prosjekt | `soonseilforening` på sanity.io/manage, prosjekt-ID `dzgfs6fk` |
| Dataset | `production` |
| Språk i Studio | Norsk bokmål (`@sanity/locale-nb-no`, fra 14.12.2026) |
| Studio (redigeringssiden) | https://soonseilforening.sanity.studio (publisert 23.11.2026). Koden ligger i `/studio` |
| Nettsiden | Henter nyheter fra Sanity (kun lesing, ingen API-nøkkel) |

## Kostnad

Gratisplanen: 0 kr, opptil 20 brukere og 10 000 dokumenter. Datasettene er offentlige, så **personopplysninger skal ikke ligge i Sanity**.

Gratisplanen har bare rollene Administrator og Viewer. Skribentene får derfor rollen Administrator. Growth-planen (Editor-rolle, private datasett) koster USD 15 per bruker per måned og er valgt bort (16.12.2026). Prøveperioden på Growth går ut av seg selv, uten kostnad.

## Innholdstyper

### Nyhet (`post`)

| Felt | Navn i Studio | Påkrevd | Forklaring |
|---|---|---|---|
| `title` | Tittel | Ja | Maks 100 tegn |
| `slug` | Adresse | Ja | Lages fra tittelen. Gir `/nyheter/<adresse>` |
| `publishedAt` | Publiseringsdato | Ja | Brukes til sortering, nyeste først |
| `mainImage` | Hovedbilde | Nei | Med alt-tekst (påkrevd når bilde er lagt inn) |
| `excerpt` | Ingress | Ja | 1–2 setninger, maks 250 tegn. Vises på forsiden og i oversikten |
| `categories` | Kategorier | Nei | Henvisning til én eller flere kategorier |
| `body` | Tekst | Nei | Formatert tekst med mulighet for bilder |

### Kategori (`category`)

| Felt | Navn i Studio | Påkrevd |
|---|---|---|
| `title` | Navn | Ja |
| `slug` | Adresse | Ja |

Foreslåtte kategorier (fra dagens Wix-blogg): Styret, Jolle, Kjølbåt, Regatta, Kurs og utdanning, Neptun, Hollænderseilasen.

### Årshjul (`annualEvent`)

Vises på `/aktiviteter/arshjul`. Bare de viktigste aktivitetene, også for folk som ikke er medlemmer: regattaer, kurs (f.eks. Peiling på seiling, kurs for voksne), treningssamlinger, dugnader, årsmøte og åpne arrangementer. **Ikke** vanlige ukentlige treninger og ikke styremøter. Treningssamlinger (samlinger over én eller flere dager) tas med.

| Felt | Navn i Studio | Påkrevd | Forklaring |
|---|---|---|---|
| `title` | Navn på aktiviteten | Ja | Maks 80 tegn |
| `startDate` | Dato (fra) | Ja | |
| `endDate` | Dato (til) | Nei | Bare ved flere dager. Kan ikke være før fra-datoen |
| `time` | Klokkeslett | Nei | Fritekst, f.eks. «kl. 10–15» |
| `eventType` | Type | Ja | Regatta, Kurs, Dugnad, Klubbkveld og sosialt, Treningssamling (fra 18.12.2026), Møte, Annet |
| `group` | Gruppe | Ja | Alle, Jolle, Kjølbåt, Sportsbåt, Drake, Ladies Sailing. «Alle» vises uansett hvilken gruppe man filtrerer på |
| `openToPublic` | Åpent for alle | Nei | Gir merket «Åpent for alle» |
| `location` | Sted | Nei | |
| `description` | Kort beskrivelse | Nei | Maks 300 tegn |
| `link` | Lenke til påmelding eller mer informasjon | Nei | Rubic, Manage2Sail, en nyhet osv. |
| `contactEmail` | Kontakt (e-post) | Nei | **Bare funksjonsadresser** (jolle@soonsf.no osv.), siden datasettet er offentlig |

Nettsiden viser kommende aktiviteter per måned, med filter for type og gruppe og søk. «Vis også det som har vært i år» viser hele inneværende år. Endringer i Studio vises på nettsiden med en gang. Typer og grupper er definert i `studio/schemaTypes/annualEvent.ts` og må endres tilsvarende i `src/pages/AnnualWheelPage.tsx`.

**Fram til 14.12.2026** ble årshjulet hentet fra et publisert Google Sheet på en privat konto. Det brukes ikke lenger av den nye nettsiden (Wix-siden bruker det fortsatt fram til lansering).

**Import fra utleiearket (14.12.2026):** foreningens egne arrangementer for 2027 i «Neptun forespørsel» (kryss i kolonne S) ble lagt inn med `studio/scripts/import-arshjul-2027.mjs`: Frostbite, Årsmøte, Vårdugnad, Studentligaen, Seilsportsligaen, Sooningen og Wood in Soon, NM Drake og Høstdugnad. Styremøtene er utelatt. Det er en engangsimport. Nye arrangementer legges inn i Studio. Gruppe, sted og kontakt er satt ut fra navnet og bør sjekkes i Studio.

## Innhold flyttet fra Wix

23. november 2026 ble alle 27 innleggene fra Wix-bloggen (2024–2026) importert med tekst, hovedbilde og bilder i teksten (43 bilder). Skriptet ligger i `studio/scripts/import-wix-nyheter.mjs`.

- Adressene er nye: `/nyheter/<tittel>` i stedet for `/post/<tittel>`. Ved lansering bør de gamle `/post/...`-adressene videresendes (Netlify `_redirects`).
- Ingressen er laget automatisk fra starten av teksten. Den kan forbedres i Studio.
- Alt-teksten på hovedbildene er generell («Bilde til nyheten …») og bør forbedres for de viktigste nyhetene.
- Innleggene har ikke fått kategori. Kategoriene er opprettet og kan settes i Studio.

## Slik vises nyhetene på nettsiden

- **Forsiden:** de 3 nyeste nyhetene med hovedbilde, tittel, dato, ingress og «Les mer».
- **`/nyheter`:** alle nyheter, nyeste først, med filter på kategori.
- **`/nyheter/<adresse>`:** hele nyheten.

## Miljøvariabler

Prosjekt-ID og dataset er ikke hemmelige, men legges som miljøvariabler så de er samlet ett sted.

| Variabel | Brukes av | Verdi |
|---|---|---|
| `SANITY_STUDIO_PROJECT_ID` | Studio (`/studio/.env`) | `dzgfs6fk` |
| `SANITY_STUDIO_DATASET` | Studio | `production` |
| `VITE_SANITY_PROJECT_ID` | Nettsiden (Netlify/Bolt) | `dzgfs6fk` |
| `VITE_SANITY_DATASET` | Nettsiden | `production` |

**Viktig:** `.env` ligger ikke i GitHub (den er i `.gitignore`). Bolt har sin egen `.env`. Når Netlify settes opp, må `VITE_SANITY_PROJECT_ID` og `VITE_SANITY_DATASET` legges inn under **Site configuration → Environment variables**, ellers bygges nettsiden uten nyheter. Malen ligger i `.env.example`.

Koden for Sanity på nettsiden ligger i `src/lib/sanity.ts` (klient og bilder) og `src/lib/queries.ts` (GROQ-spørringer).

## Drift

### Starte Studio lokalt (for utvikler)

```
cd studio
cp .env.example .env   # fyll inn prosjekt-ID
npm install
npm run dev            # åpner http://localhost:3333
```

### Publisere Studio

```
cd studio
npm run deploy
```

Studio blir da tilgjengelig på soonseilforening.sanity.studio. Skribentene logger inn der.

Publisering krever innlogging (`npx sanity login`) eller en token med rollen **Deploy Studio** i miljøvariabelen `SANITY_AUTH_TOKEN`. Tokens skal aldri committes, og bør trekkes tilbake etter bruk.

### Publisere Studio og importere fra GitHub (uten egen maskin)

Arbeidsflyten **Sanity** (`.github/workflows/sanity.yml`) kjøres for hånd: GitHub → *Actions* → *Sanity* → *Run workflow*. La «Use workflow from» stå på `main`. Arbeidsflyten henter koden fra branchen i feltet «branch» (standard `utvikling`; sett `main` etter publisering). Velg oppgave:

- `publiser-studio` – publiserer Studio fra den valgte branchen (nødvendig når innholdstyper endres)
- `importer-arshjul` – kjører importen av årshjulet for 2027 (trygt å kjøre flere ganger, overskriver ingenting)
- `begge`

Den trenger to hemmeligheter under *Settings → Secrets and variables → Actions* i repoet. Lag tokenene på sanity.io/manage → prosjektet → *API* → *Tokens*:

| Hemmelighet | Token-rolle |
|---|---|
| `SANITY_DEPLOY_TOKEN` | Deploy Studio |
| `SANITY_WRITE_TOKEN` | Editor |

Tokenene ligger bare i GitHub og vises aldri i loggen. Slett `SANITY_WRITE_TOKEN` (både i GitHub og i Sanity) når importen er gjort, hvis den ikke skal brukes igjen. Kostnad: gratis (GitHub Actions er gratis for offentlige repoer).

### CORS

Nettsidens adresser må legges inn under **Settings → API → CORS origins** på sanity.io/manage, ellers får ikke nettsiden hente nyheter i nettleseren. Skriv bare protokoll og domene, uten sti (f.eks. `https://www.soonseilforening.no`, ikke `https://www.soonseilforening.no/nyheter`).

**«Allow credentials» skal være avslått** for nettsidens adresser. Nettsiden leser bare offentlig innhold og logger ikke inn. Bare Studio-adressen trenger credentials, og den legges inn automatisk når Studio publiseres.

| Adresse | Når |
|---|---|
| `https://*.local-credentialless.webcontainer-api.io` | Forhåndsvisning i Bolt (adressen til Bolt-editoren, bolt.new/~/…, virker ikke) |
| `http://localhost:5173` | Lokal utvikling |
| `https://soonseilforening.netlify.app` | Netlify-adressen |
| `https://*--soonseilforening.netlify.app` | Netlifys forhåndsvisninger av pull requests (`deploy-preview-8--soonseilforening.netlify.app` osv.) |
| `https://www.soonseilforening.no` og `https://soonseilforening.no` | Ved lansering |

Jokertegnet for Bolt lar alle forhåndsvisninger i Bolt lese innholdet. Det er greit fordi datasettet uansett er offentlig. Fjern det når Bolt ikke brukes lenger.

### Brukere

- Minst to administratorer fra styret.
- Skribenter (gruppelederne m.fl.) inviteres med rollen **Administrator** under **Members** på sanity.io/manage, fordi gratisplanen ikke har Editor-rollen. De som bare skal lese, får **Viewer** (gratis, teller ikke som bruker).
- Veiledning for skribentene: `docs/sanity-redaktorer.md`.
- Ta sikkerhetskopi jevnlig (`npx sanity dataset export production` i `studio`), siden alle skribenter kan slette innhold.
