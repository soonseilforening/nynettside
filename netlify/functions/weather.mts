// Henter været i Son fra Meteorologisk institutt (api.met.no) og sender bare det
// værstripa på forsiden trenger. Svaret mellomlagres i Netlify i 30 minutter,
// så MET får få forespørsler uansett hvor mange som besøker siden.
// Gratis, ingen API-nøkkel. Se docs/integrasjoner/vaer.md.

export const config = { path: '/api/weather' };

// Son havn. MET ber om maks fire desimaler.
const LAT = 59.524;
const LON = 10.687;

// MET krever at vi sier hvem vi er (navn og kontaktadresse).
const USER_AGENT = 'soonseilforening.no kontoret@soonsf.no';

export default async () => {
  try {
    const res = await fetch(
      `https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${LAT}&lon=${LON}`,
      { headers: { 'User-Agent': USER_AGENT } },
    );
    if (!res.ok) throw new Error(`MET svarte ${res.status}`);

    const data = await res.json();
    const now = data?.properties?.timeseries?.[0];
    const d = now?.data?.instant?.details;
    if (!d) throw new Error('Uventet format fra MET');

    const body = {
      time: now.time,
      airTemperature: d.air_temperature,
      windSpeed: d.wind_speed,
      windGust: d.wind_speed_of_gust ?? null,
      windFromDirection: d.wind_from_direction,
      symbolCode: now.data.next_1_hours?.summary?.symbol_code ?? null,
    };

    return Response.json(body, {
      headers: {
        'Cache-Control': 'public, max-age=300',
        'Netlify-CDN-Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=600',
      },
    });
  } catch (err) {
    console.error('weather', err);
    return Response.json({ error: 'Kunne ikke hente været' }, { status: 502 });
  }
};
