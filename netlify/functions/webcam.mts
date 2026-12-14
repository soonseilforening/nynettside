// Henter siste stillbilde fra webkameraet på brygga og sender det videre til nettsiden.
// Kameraet svarer bare på http, og nettlesere blokkerer http-bilder på en https-side.
// Derfor går bildet via denne funksjonen på /api/webcam.
// Svaret mellomlagres i Netlify i 60 sekunder, så kameraet får høyst ett kall i minuttet
// uansett hvor mange som besøker siden. Se docs/integrasjoner/webkamera.md.
//
// Kameraets adresse ligger i miljøvariabelen WEBCAM_URL i Netlify, ikke i koden,
// fordi repoet er offentlig.

export const config = { path: '/api/webcam' };

export default async () => {
  const url = process.env.WEBCAM_URL;
  if (!url) {
    console.error('webcam: WEBCAM_URL mangler');
    return new Response('Webkameraet er ikke satt opp', { status: 503 });
  }

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const type = res.headers.get('content-type') ?? '';
    if (!res.ok) throw new Error(`Kameraet svarte ${res.status}`);
    if (!type.startsWith('image/')) throw new Error(`Kameraet sendte ${type || 'ukjent innhold'}, ikke et bilde`);

    return new Response(await res.arrayBuffer(), {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'public, max-age=60',
        'Netlify-CDN-Cache-Control': 'public, s-maxage=60, stale-while-revalidate=60',
      },
    });
  } catch (err) {
    console.error('webcam', err);
    return new Response('Kunne ikke hente bilde fra webkameraet', {
      status: 502,
      headers: { 'Cache-Control': 'no-store' },
    });
  }
};
