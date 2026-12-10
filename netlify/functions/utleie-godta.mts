// Godkjenning av leiekontrakt for Neptun. Kunden får en lenke på e-post med referanse og nøkkel
// (/utleielokale/godta?ref=...&t=...). Siden bruker denne funksjonen til å
//  - hente det som står i kontrakten om leien (action: "info")
//  - godta kontrakten (action: "godta"). Regnearket setter da status Signert.
// Regnearket «Neptun forespørsel» er fasit. Funksjonen sender bare videre til Apps Script med
// den hemmelige nøkkelen, som aldri når nettleseren. Se docs/utleie.md.

export const config = { path: '/api/utleie-godta' };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

export default async (req: Request) => {
  if (req.method !== 'POST') return json({ ok: false }, 405);

  let input: { action?: string; ref?: string; token?: string };
  try {
    input = await req.json();
  } catch {
    return json({ ok: false, status: 'ugyldig' }, 400);
  }

  const ref = String(input.ref ?? '').trim().toUpperCase();
  const token = String(input.token ?? '').trim().toUpperCase();
  const action = input.action === 'godta' ? 'godta' : 'kontraktinfo';
  if (!/^[A-Z0-9]{6,12}$/.test(ref) || !/^[A-Z0-9]{20,40}$/.test(token)) return json({ ok: false, status: 'ugyldig' }, 400);

  const url = Netlify.env.get('APPS_SCRIPT_URL');
  const secret = Netlify.env.get('APPS_SCRIPT_SECRET');
  if (!url || !secret) {
    console.warn('Apps Script er ikke satt opp (APPS_SCRIPT_URL / APPS_SCRIPT_SECRET mangler)');
    return json({ ok: false, status: 'feil' }, 503);
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source: 'nettside', secret, action, ref, token }),
      redirect: 'follow',
    });
    const text = await res.text();
    const data = JSON.parse(text) as Record<string, unknown>;
    if (typeof data.status !== 'string' || data.status === 'avvist' || data.status === 'feil') {
      console.error('Apps Script (kontrakt) svarte uventet', res.status, text.slice(0, 300));
      return json({ ok: false, status: 'feil' }, 502);
    }
    // Send bare videre feltene siden trenger
    const { status, referanse, fra, til, leietype, pris, godtatt, kanGodtas } = data;
    return json({ ok: true, status, referanse, fra, til, leietype, pris, godtatt, kanGodtas });
  } catch (err) {
    console.error('Apps Script (kontrakt) feilet', err);
    return json({ ok: false, status: 'feil' }, 502);
  }
};
