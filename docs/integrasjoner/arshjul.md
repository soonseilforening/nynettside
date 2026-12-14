# Årshjulet

Sist oppdatert: 14. desember 2026

Årshjulet vises på `/aktiviteter/arshjul` og hentes fra et Google Sheet. Den som har regnearket, oppdaterer bare det. Nettsiden viser endringene innen ca. 10 minutter.

## Slik henger det sammen

1. Regnearket «Årshjul 2026 Soon Seilforening» (fanen *Årshjul*) er publisert på nettet som CSV (Fil → Del → Publiser på nettet).
2. Netlify-funksjonen `netlify/functions/arshjul.mts` (`/api/arshjul`) henter CSV-en, gjør den om til JSON og mellomlagrer svaret i 10 minutter.
3. Siden `src/pages/AnnualWheelPage.tsx` viser aktivitetene per måned, med filter for gruppe og måned, søk og lenke til PDF.

Kostnad: gratis. Ingen API-nøkkel. Funksjonen kjøres høyst noen ganger i timen på grunn av mellomlagringen.

## Kolonner i regnearket

Første rad er overskrifter. Funksjonen finner kolonnene etter navn, så rekkefølgen kan endres.

| Kolonne | Innhold |
|---|---|
| Dato | `DD.MM.ÅÅÅÅ`. Alt annet (f.eks. `TBD`) vises under «Dato kommer» |
| Aktivitet | Navnet på aktiviteten (påkrevd – rader uten aktivitet hoppes over) |
| Gruppe | F.eks. Jolle, Sportsbåt, Kjølbåt, Drake, Ladies, Alle, Styret |
| Sted | Valgfritt |
| Ansvarlig/Kommentar | Valgfritt. Vises offentlig – skriv bare fornavn eller funksjon |

Like aktiviteter på dager som følger etter hverandre (samme aktivitet, gruppe, sted og ansvarlig) slås sammen til én rad, f.eks. «14.–15. mars». Fargen på gruppene settes i `GROUP_COLORS` i `AnnualWheelPage.tsx`. Nye grupper får grått til de legges inn der.

## Bytte regneark (nytt år eller ny eier)

1. Publiser det nye regnearket: Fil → Del → Publiser på nettet → velg fanen → *Kommaseparerte verdier (.csv)*.
2. Legg adressen inn som miljøvariabelen `ARSHJUL_CSV_URL` i Netlify (Project configuration → Environment variables). Da trengs ingen kodeendring.
3. Oppdater PDF-lenken `arshjulPdf` i `src/siteConfig.ts` (samme adresse, men `output=pdf`).

## Kjente forhold

- Regnearket ligger i dag på en privat Google-konto. Det bør flyttes til foreningens Google Workspace når den er i drift, så det ikke er knyttet til én person.
- Publisering på nettet betyr at alle med lenken kan lese regnearket. Ikke legg personopplysninger utover fornavn i det.
