// Henter opptatte perioder for Neptun fra Apps Script i regnearket «Neptun forespørsel».
// Brukes bare av Netlify-funksjonene (utleie-ledighet og utleie-foresporsel), aldri fra nettleseren,
// fordi kallet krever den hemmelige nøkkelen. Se docs/utleie.md.

import type { BookedRange } from './rental';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function fetchBookedRanges(appsScriptUrl: string, secret: string): Promise<BookedRange[] | null> {
  try {
    const res = await fetch(appsScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source: 'nettside', action: 'ledighet', secret }),
      redirect: 'follow',
    });
    const text = await res.text();
    const data = JSON.parse(text) as { status?: string; opptatt?: { fra?: string; til?: string }[] };
    if (data.status !== 'suksess' || !Array.isArray(data.opptatt)) {
      console.error('Apps Script (ledighet) svarte uventet', res.status, text.slice(0, 300));
      return null;
    }
    // Ta bare med gyldige datoer, og bare fra- og til-dato
    return data.opptatt
      .filter((p) => typeof p.fra === 'string' && DATE_RE.test(p.fra) && typeof p.til === 'string' && DATE_RE.test(p.til))
      .map((p) => ({ from: p.fra as string, to: p.til as string }));
  } catch (err) {
    console.error('Apps Script (ledighet) feilet', err);
    return null;
  }
}
