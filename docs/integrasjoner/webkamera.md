# Webkamera – bildet fra brygga på forsiden

Sist oppdatert: 14.12.2026

## Hva det er
På forsiden, rett under værstripa, står et lite kort, «Live fra brygga», med siste stillbilde fra foreningens webkamera. Nettsiden henter et nytt bilde hvert minutt, men bare mens kortet er synlig på skjermen. Trykker man på bildet, åpnes det i full størrelse.

- **Store skjermer (fra 1024 px):** kortet står alltid til venstre under værstripa.
- **Mobil og nettbrett:** kortet vises når man trykker på «Webkamera» i værstripa. Det lukkes med krysset.

Kostnad: ingenting ekstra utover Netlify-planen. Bildet går via en Netlify-funksjon, men mellomlagres i 60 sekunder, så det blir høyst ett kall i minuttet til kameraet.

## Filer i koden
- `netlify/functions/webcam.mts` – serverfunksjon på adressen `/api/webcam`. Henter bildet fra kameraet og sender det videre.
- `src/components/WebcamCard.tsx` – selve kortet.
- `src/components/Hero.tsx` – plasserer kortet under værstripa.
- `src/components/WeatherStrip.tsx` – knappen «Webkamera» (bare på mobil og nettbrett).

## Hvorfor bildet går via en Netlify-funksjon
- Kameraet svarer bare på `http`. Nettsiden kjører på `https`, og nettlesere blokkerer http-bilder på https-sider («mixed content»).
- Netlify mellomlagrer bildet i 60 sekunder, så kameraet tåler mange besøkende samtidig.
- Kameraets adresse holdes utenfor det offentlige repoet.

## Oppsett i Netlify (må gjøres én gang)
1. Gå til Netlify → prosjektet → Project configuration → Environment variables.
2. Legg til `WEBCAM_URL` med kameraets snapshot-adresse (den som slutter på `/snapshot.cgi`). Adressen finnes hos den som har ansvaret for nettsiden.
3. Ta en ny deploy, så funksjonen får med seg variabelen.

Kameraet må kunne gi et bilde uten innlogging. Passord skal aldri inn i adressen eller koden.

## Feilsøking
1. Åpne `https://<nettsiden>/api/webcam`. Da skal du se bildet.
2. Får du «Webkameraet er ikke satt opp»: `WEBCAM_URL` mangler i Netlify, se over.
3. Får du «Kunne ikke hente bilde fra webkameraet»: kameraet er nede, adressen er feil eller kameraet ber om innlogging. Se loggen under Netlify → Logs → Functions → `webcam`.
4. Under lokal utvikling med `npm run dev` finnes ikke funksjonen, og kortet viser «Webkameraet er ikke tilgjengelig akkurat nå». Bruk `netlify dev` hvis du vil teste den lokalt.

## Sikkerhet
Kameraet er tilgjengelig direkte fra internett. Sørg for at kamerapanelet har et sterkt admin-passord og oppdatert programvare.
