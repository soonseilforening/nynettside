# Årsmøtedokumenter

Sist oppdatert: 14.12.2026

## Hva det er
Siden `/om-oss/arsmotedokumenter` (under Om oss i menyen) lenker til en delt Google Drive-mappe med alle årsmøtedokumentene. Selve dokumentene ligger ikke på nettsiden.

Kostnad: gratis (Google Workspace for Nonprofits).

## Mappestruktur i Google Drive
- Hovedmappen heter «08 Årsmøte Public» og eies av kontoret@soonsf.no. Den skal ikke flyttes til en privat konto.
- Én undermappe per årsmøte: «Årsmøte 2022», «Årsmøte 2023», «Årsmøte 2024» …
- I hver undermappe ligger sakspapirene (innkalling, årsmelding, regnskap) og referatet, helst som PDF.

## Deling
Hovedmappen må være delt som **«Alle som har linken» – Leser**. Undermappene arver delingen. Da kan alle lese dokumentene uten Google-konto, men ingen kan endre dem.

Bare de som skal legge ut dokumenter (styret og kontoret), skal ha redigeringstilgang.

## Slik legger du ut dokumenter for et nytt årsmøte
1. Lag en ny undermappe i hovedmappen: «Årsmøte <år>».
2. Legg sakspapirene der før årsmøtet, og referatet etterpå.

Nettsiden trenger ingen endring. Den lenker alltid til hovedmappen.

## Dokumentene fra Wix
Årsmeldinger og referater for 2022–2025 ble lastet ned fra Wix-siden 14.12.2026 og lagt i hver sin årsmappe.

## Filer i koden
- `src/pages/AnnualMeetingDocsPage.tsx` – selve siden.
- `src/siteConfig.ts` – `annualMeetingsFolderUrl` (lenken til hovedmappen) og `annualMeetingsIntro` (ingressen). Er lenken tom, viser siden «Dokumentene legges ut her snart».

## Bytte mappe
Åpne hovedmappen i Drive, velg Del → Kopier link, og lim lenken inn i `annualMeetingsFolderUrl` i `src/siteConfig.ts`.
