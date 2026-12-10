// Gir utleieskjemaet på /utleielokale en liste over opptatte datoer for Neptun.
// Regnearket «Neptun forespørsel» er fasit: rader med status Reservert eller Godkjent sperrer datoene.
// Svaret inneholder bare datoer, ingen navn eller kontaktinfo.
// Mellomlagres i Netlify i 2 minutter, så Apps Script får få kall. Se docs/utleie.md.

import { fetchBookedRanges } from '../../src/lib/rentalAvailability';

export const config = { path: '/api/ledighet' };

export default async () => {
  const url = Netlify.env.get('APPS_SCRIPT_URL');
  const secret = Netlify.env.get('APPS_SCRIPT_SECRET');
  if (!url || !secret) {
    console.warn('Apps Script er ikke satt opp (APPS_SCRIPT_URL / APPS_SCRIPT_SECRET mangler)');
    return Response.json({ ok: false }, { status: 503 });
  }

  const booked = await fetchBookedRanges(url, secret);
  if (!booked) return Response.json({ ok: false }, { status: 502, headers: { 'Cache-Control': 'no-store' } });

  return Response.json(
    { ok: true, booked },
    {
      headers: {
        'Cache-Control': 'public, max-age=60',
        'Netlify-CDN-Cache-Control': 'public, s-maxage=120, stale-while-revalidate=60',
      },
    }
  );
};
