# Vær – værstripa på forsiden

Sist oppdatert: 29.11.2026

## Hva det er
Øverst på forsiden, rett under menyen, er det en tynn stripe som viser været i Son akkurat nå: værtype, temperatur, vindstyrke (m/s og knop), vindkast og vindretning. Den har også lenker til Yr og Windy.

Dataene kommer fra **Meteorologisk institutt** (api.met.no), som er de samme dataene Yr bruker.

Kostnad: gratis. Det trengs ingen API-nøkkel og ingen konto.

## Filer i koden
- `netlify/functions/weather.mts` – serverfunksjon på adressen `/api/weather`. Henter varselet fra MET og sender bare de feltene stripa trenger.
- `src/components/WeatherStrip.tsx` – selve stripa. Den brukes i `src/components/Hero.tsx`. Knappen «Webkamera» i stripa er beskrevet i `docs/integrasjoner/webkamera.md`.
- `src/siteConfig.ts` – lenkene til Yr og Windy (`externalLinks.weatherYr` og `weatherWindy`).

## Hvorfor vi bruker en Netlify-funksjon
- MET krever at hver forespørsel sier hvem den kommer fra (`User-Agent` med navn og e-post). En nettleser kan ikke sette dette selv.
- Netlify mellomlagrer svaret i 30 minutter. Uansett hvor mange som besøker siden, spør vi MET bare noen få ganger i timen. MET krever også at vi ikke spør for ofte.

## Slik gjør du vanlige endringer
**Endre stedet:** endre `LAT` og `LON` øverst i `netlify/functions/weather.mts`. Bruk høyst fire desimaler.
**Endre kontaktadressen til MET:** endre `USER_AGENT` i samme fil.

## Feilsøking
1. Åpne `https://<nettsiden>/api/weather`. Da skal du få tilbake JSON med `airTemperature`, `windSpeed` og så videre.
2. Hvis du får `{"error": ...}`: Se loggen under Netlify → Logs → Functions → `weather`.
3. Under lokal utvikling med `npm run dev` finnes ikke funksjonen, og da står det «Været er ikke tilgjengelig akkurat nå». Bruk `netlify dev` hvis du vil teste den lokalt.

## Det gamle værkartet
Før dette lå det et Windy-kart og faste eksempeltall på forsiden (`WeatherConditions.tsx`). Det ble fjernet 29.11.2026.
