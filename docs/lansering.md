# Sjekkliste for lansering

Sist oppdatert: 23. desember 2026

Ting som må gjøres når den nye nettsiden skal erstatte Wix-siden på soonseilforening.no. Spør alltid styret/ansvarlig før DNS endres.

## Rekkefølge

Besluttet 23.12.2026: Vi lanserer først når e-posten for soonsf.no er flyttet til Google.

1. Fullfør e-postbyttet for soonsf.no, og test alle adressene (se «E-post»).
2. Ta kopi av alle DNS-oppføringer i Wix (se «DNS»).
3. Legg til domenet i Netlify, med `www.soonseilforening.no` som hovedadresse. Ikke velg Netlify DNS.
4. Merge «Neste publisering» til `main` (15 credits), etter godkjenning.
5. Endre DNS i Wix, etter godkjenning.
6. Kontroller HTTPS, adressen med og uten `www`, gamle lenker, utleieskjemaet, og e-post inn og ut.
7. Oppdater Apps Script (se «E-post»).

**NB:** Testmerkingen er allerede fjernet på `utvikling`. Merges «Neste publisering» før lansering, forsvinner «Under arbeid»-stripen fra soonseilforening.netlify.app, og søkemotorer kan indeksere siden. Må noe rettes på `main` før lansering, gjøres det i en egen gren og pull request fra `main`.

## Fjern testmerking

Gjort på `utvikling` 23.12.2026:

1. Sett `underConstruction: false` i `src/siteConfig.ts` (fjerner «Under arbeid»-stripen nederst).
2. Fjern `<meta name="robots" content="noindex, nofollow" />` fra `index.html`.
3. Bytt innholdet i `public/robots.txt` til:
   ```
   User-agent: *
   Allow: /
   ```

4. Bolts standardbilde er byttet ut som delingsbilde. Lenker som deles, viser nå `public/delingsbilde.jpg` (1200 × 630, utsnitt av forsidebildet). Adressen står i `index.html` og virker først når domenet peker til Netlify.

## Innhold

- Ingen sider skal ha «[EKSEMPEL – må fylles inn]».
- Gamle Wix-adresser videresendes i `public/_redirects` (gjort på `utvikling` 23.12.2026, ut fra sidekartet til Wix-siden). Gamle innlegg (`/post/*`) går til `/nyheter`. Nye regler må stå **over** linjen `/*  /index.html  200`.

## E-post (Google Workspace)

Nettsiden lanseres samtidig som foreningen går over til Google Workspace, planlagt rundt årsskiftet 2026/2027.

- Alle funksjonsadresser som står på nettsiden, må virke i Google Workspace før lansering: kontoret@, leder@, nestleder@, brygge@, hus@, materiell@, sport@, kjolbaat@, ladies@, okonomi@, styremedlem1@, jolle@ og drake@soonsf.no. `jolle@` og `drake@` er nye.
- MX-pekeren for soonsf.no flyttes fra Office 365 til Google. Dette avtales på forhånd, fordi det påvirker all e-post til foreningen.
- I Apps Script: sett skriptegenskapen `NETTSIDE_URL` til `https://soonseilforening.no` (lenken i kontrakt-e-posten), og kontroller at `TESTMODUS` er `av`.
- I Apps Script (`apps-script/neptun-foresporsel.gs`): bytt `ADMIN_EPOST` fra kontoret@soonseilforening.no til kontoret@soonsf.no når den virker i Google.

## Dokumenter som ligger hos Wix

- Årsmøtedokumentene: ferdig 14.12.2026. Drive-mappen «08 Årsmøte Public» (eier kontoret@soonsf.no) er delt med lenke, og PDF-ene fra Wix (2022–2025) er flyttet dit. Se `docs/arsmotedokumenter.md`.

## Teknisk

- Miljøvariablene `VITE_SANITY_PROJECT_ID` og `VITE_SANITY_DATASET` er lagt inn i Netlify (gjort 24.11.2026).
- Netlifys innloggingskrav gjelder bare forhåndsvisninger. Produksjonssiden er åpen (kontrollert 23.12.2026).
- `https://soonseilforening.netlify.app` er lagt inn som CORS-origin i Sanity (for testversjonen).
- `https://www.soonseilforening.no` og `https://soonseilforening.no` er lagt inn som CORS-origin i Sanity.
- Fjern CORS-jokertegnet for Bolt (`*.local-credentialless.webcontainer-api.io`) hvis Bolt ikke brukes lenger.
- Etter at Wix er slått av: arkiver de to Apps Script-nettappene som ikke brukes («DoPost» og den eldre «DoPost»). Behold «doPost-script_1», som nettsiden bruker. Kontroller først i Utførelser at det ikke kommer kall til de andre.
- Domenet pekes fra Wix til Netlify (se «DNS»). Avtales på forhånd.

## DNS for soonseilforening.no

DNS styres hos Wix (navnetjenerne `ns8.wixdns.net` og `ns9.wixdns.net`). **Behold navnetjenerne, og ikke si opp Wix** før DNS er flyttet til en annen leverandør. Ellers kan e-posten stoppe.

| Oppføring | Før lansering (23.12.2026) | Ved lansering |
|---|---|---|
| A `@` | `185.230.63.107`, `185.230.63.171`, `185.230.63.186` | `75.2.60.5` |
| CNAME `www` | Noteres før byttet | `soonseilforening.netlify.app` |
| MX | Google (`aspmx.l.google.com` m.fl.) | Endres ikke |
| TXT `google._domainkey` (DKIM) | Finnes | Endres ikke |
| TXT `google-site-verification` | Finnes | Endres ikke |
| TXT SPF | To oppføringer, der den ene ser ut til å ha en ødelagt adresse. Kontrolleres i Wix | Behold `v=spf1 include:_spf.google.com ~all`. Den ødelagte slettes etter egen godkjenning |

Kontroller verdiene for Netlify i Netlify → Domain management før byttet. Går noe galt, settes A og `www` tilbake til verdiene fra før lansering.
