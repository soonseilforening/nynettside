# Beslutninger

Her føres alle beslutninger om nettsiden og de digitale løsningene, med nyeste øverst. Beslutninger fra før 23. november 2026 står i `docs/arkitektur.md`.

| Dato | Beslutning | Begrunnelse |
|---|---|---|
| 2026-12-23 | Nettsiden lanseres først når e-posten for soonsf.no er flyttet til Google | Adressene på nettsiden må virke når siden åpnes for alle |
| 2026-12-14 | Netlify oppgradert til Personal-plan. Prisen er 15 USD/mnd slik det faktureres, ikke 9 USD som planlagt 2026-12-02. Ekstra credits kan kjøpes (500 credits for 5 USD) | Credits på gratisplanen var brukt opp, og ekstra credits kan bare kjøpes på betalt plan. Kostnaden må med i foreningens budsjett |
| 2026-12-14 | Årsmøtedokumentene legges i en delt Google Drive-mappe med én undermappe per år, og siden Årsmøtedokumenter lenker bare til hovedmappen. Erstatter listen med PDF-lenker per år i koden | Styret kan legge ut nye dokumenter selv, uten å endre koden. Dokumentene er ikke avhengige av Wix |
| 2026-12-14 | Årshjulet legges i Sanity (dokumenttypen «Årshjul») i stedet for å hentes fra Google Sheet. Det viser bare de viktigste aktivitetene (regatta, kurs, dugnad, årsmøte, åpne arrangementer), ikke treninger og styremøter. Startet med en engangsimport av foreningens arrangementer for 2027 fra utleiearket | Årshjulet skal også nå folk utenfor klubben. Ett verktøy for innhold, skjema som hindrer feil, og regnearket lå på en privat konto |
| 2026-12-11 | Skjemaet tar imot forespørsler for 2028 også, men skriptet setter dem automatisk på venteliste med e-post om at booking for 2028 åpner i desember 2027 (`VENTELISTE_ETTER` / `OPEN_BOOKING_UNTIL`). Erstatter grensen ved 31.12.2027 i skjemaet | Kunder kan melde interesse tidlig, uten at datoer for neste år deles ut før foreningens arrangementer er satt opp |
| 2026-12-11 | Ny status Avvist gir en høflig e-post til kunden (kolonne Z viser når den er sendt) | Forespørsler som kolliderer med foreningens egne arrangementer, må få beskjed |
| 2026-12-11 | Skjemaet tar bare imot forespørsler til og med 31.12.2027 (`LAST_BOOKABLE_DATE`). Foreningens egne arrangementer for 2028 legges rett inn i arket | Foreningens arrangementer for neste år fastsettes i desember, før utleie åpnes |
| 2026-12-11 | Kontrakt kan også godtas ved svar «Ja» på e-post. Punkt 11 i malen er gjort til en variabel som tilpasses hvordan kontrakten godtas | Godkjenningslenken virker ikke før nettsiden er åpen for alle, og noen kunder for 2027 har allerede fått kontrakt i gammelt format |
| 2026-12-10 | Ingen integrasjon mot Unimicro foreløpig. Skriptet lager fakturagrunnlag (PDF) i mappen «Faktura Neptun» i Google Disk, og fakturaen lages for hånd i Unimicro | En integrasjon har en kostnad som må godkjennes først. Fakturagrunnlaget gjør den manuelle jobben enkel så lenge |
| 2026-12-10 | Fakturagrunnlag lages automatisk 21 dager før leiedato når kontrakten er signert | Kontrakten sier at faktura sendes ca. tre uker før leiedato |
| 2026-12-10 | Kunden godtar leiekontrakten med en lenke i e-posten. Godkjenningen regnes som signatur, og kontrakten har fått punkt 11 om dette | Enklest for kunden og admin, og ingen kostnad. Valgt av nettsideansvarlig |
| 2026-12-10 | Standardprisen fylles inn automatisk når status er Reservert eller Godkjent. Medlemsrabatt trekkes fra for hånd | Skriptet kan ikke vite om et arrangement er privat |
| 2026-12-10 | Kontrakten sendes når admin velger «Send kontrakt», ikke automatisk ved Godkjent | Admin får kontrollere pris og særavtaler først |
| 2026-12-10 | Foreningens egne arrangementer i Neptun markeres med en avkrysningsboks (kolonne S, «Foreningsarrangement») i regnearket. De har ingen pris, kontrakt, faktura eller e-post til leietaker | Skiller tydelig mellom foreningens egen bruk og medlemsrabatt ved privat leie. Admin legger dem inn selv |
| 2026-12-10 | Ingen depositum ved leie av Neptun foreløpig | Oppgitt av nettsideansvarlig |
| 2026-12-10 | Ny kontraktsmal for Neptun med variabler fra regnearket. Vilkårene er uendret | Penere og kan fylles ut automatisk |
| 2026-12-10 | Avbestillingsregler for Neptun: 14 dager eller mer før leiedato gir full refusjon, senere gir 50 %. Avlyser foreningen, refunderes alt | Oppgitt av nettsideansvarlig 10.12.2026. Reglene vises på utleiesiden og brukes i e-posten ved avbestilling |
| 2026-12-10 | Kunden avbestiller på e-post, og admin setter status Avbestilt i regnearket. Ingen avbestilling direkte på nettsiden foreløpig | Enkelt, og admin har oversikt. Selvbetjening kan vurderes senere |
| 2026-12-10 | Regnearket «Neptun forespørsel» er fasit for ledighet. Nettsiden spør regnearket direkte, og utleiekalenderen oppdateres fra regnearket | Admin jobber allerede i regnearket. Én fasit er enklere enn å synkronisere status til Supabase. Ingen ekstra kostnad |
| 2026-12-10 | Leietakerens navn står ikke i utleiekalenderen, bare status og referanse | Personvern: kalenderen kan bli delt bredere enn regnearket |
| 2026-12-02 | Netlify oppgraderes fra gratisplan til Personal-plan (9 USD/mnd, 1 000 credits) | Gratisplanen (300 credits) ble nesten brukt opp på en uke. Når credits tar slutt på gratisplanen, stopper siden til neste måned. Det kan ikke skje etter lansering |
| 2026-12-02 | Utvikling skjer på branchen `utvikling`. Bare samlede pull requests går til `main` | Forhåndsvisninger er gratis, men hver publisering til `main` koster 15 credits. Se «Arbeidsflyt» i `docs/arkitektur.md` |
| 2026-11-25 | Ny nettside lanseres samtidig med overgangen til Google Workspace, planlagt rundt årsskiftet | Funksjonsadressene på siden (bl.a. nye jolle@ og drake@soonsf.no) skal ligge i Google Workspace, ikke Office 365 |
| 2026-11-25 | Nettsideansvarlig skriver gruppetekstene selv før styremøtet, i stedet for å be gruppelederne | Nettsiden er eget initiativ og skal forankres i styret først. Gruppelederne sitter i styret og går gjennom tekstene der |
| 2026-11-24 | Testsiden holdes skjult bak Netlifys innlogging til styremøtet 9. desember 2026 | Siden skal presenteres for styret først, ferdig utfylt. Erstatter beslutningen fra 23.11 om at testversjonen er offentlig |
| 2026-11-24 | GitHub-repoet `nynettside` er offentlig | Netlifys gratisplan bygger ikke private repoer som eies av en organisasjon. Repoet inneholder ingen hemmeligheter. Styrelisten i `src/siteConfig.ts` står allerede på nettsiden |
| 2026-11-24 | Netlify-prosjektet `soonseilforening` (team «Soon Seilforening's team», kontoret@soonsf.no) bygger fra `main` | Byggeinnstillingene ligger i `netlify.toml`. Pull requests får egen forhåndsvisning |
| 2026-11-24 | Rubic-aktiviteter hentes med egen kode, ikke Rubics embed-skript | Embed-skriptet virker ikke med sidebytte uten ny lasting. Se `docs/integrasjoner/rubic.md` |
| 2026-11-23 | Videre utvikling gjøres av Claude direkte i GitHub, ikke i Bolt | Gratiskvoten i Bolt er brukt opp. Det er planlagt steg 2 i arkitekturen, og det koster ingenting ekstra |
| 2026-11-23 | Netlify (gratisplan) brukes som forhåndsvisning på en netlify.app-adresse før lansering | Erstatter forhåndsvisningen i Bolt. Domenet berøres ikke |
| 2026-11-23 | Testversjonen har «Under arbeid»-stripe og blokkerer søkemotorer | Siden er offentlig på netlify.app, men har fortsatt eksempeltekst. Fjernes ved lansering (`docs/lansering.md`) |
| 2026-11-23 | Styresiden viser bare navn, rolle, bilde og funksjonsadresser på soonsf.no | Private e-postadresser publiseres ikke (GDPR). Adressene blir stående når styret skiftes ut |
| 2026-11-23 | Kjølbåt og sportsbåt er én gruppe, Kjølbåt-Sport, med én side | Gruppesiden viser begge kontaktpersonene |
| 2026-11-23 | Ingen Facebook-lenker på nettsiden foreløpig | Skal vurderes senere |
| 2026-11-23 | Innhold fra Wix hentes til `content/tekster/` og `content/bilder/` før det brukes på nettsiden | Gir én fasit for innholdet, uavhengig av Bolt |
| 2026-11-23 | Undergruppene Jolle, Kjølbåt-Sport, Ladies Sailing og Drake får egne sider under Om oss | Hver gruppe får sin egen side. Gruppelederne skriver tekstene |
| 2026-11-23 | Seilkurs ligger under Aktiviteter, ikke under Jolle | Kursene er for både barn og voksne |
| 2026-11-23 | «Utleie av lokalet» heter «Utleielokale» (`/utleielokale`), og «Om oss / Kontakt» heter «Om oss» | Kortere og tydeligere menynavn |
| 2026-11-23 | Innhold uten fasit merkes «[EKSEMPEL – må fylles inn]» | Bolt diktet opp tall og fakta. Merkingen hindrer at feil opplysninger publiseres |
| 2026-11-23 | Bolt Database brukes ikke | Databasen styres via Bolt-kontoen. Foreningen skal eie sitt eget Supabase-prosjekt, så andre frivillige kan overta |
| 2026-11-23 | Nyheter og arrangementer ligger midlertidig i en konfigurasjonsfil | Holder første versjon enkel. Innholdet flyttes til Sanity når det er satt opp |
| 2026-11-23 | Nettsiden deles opp i egne sider med React Router | Hver side får sin egen adresse. Det er lettere å lenke til og bedre for søkemotorer |
| 2026-11-23 | Medlemsinnlogging og innmelding går via Rubic | Rubic er foreningens medlemssystem. Nettsiden lagrer ingen medlemsdata |
| 2026-12-12 | Forsidebildet får lett blått overlegg bare bak teksten, og teksten står til høyre på store skjermer | Styret syntes forsiden var for mørk. Foreningens brygge til venstre i dronebildet skal synes. På mobil dekker et lettere overlegg hele bildet, og utsnittet flyttes mot bryggen |
