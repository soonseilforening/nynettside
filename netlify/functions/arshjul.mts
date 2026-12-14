// Henter årshjulet fra et publisert Google Sheet (Fil → Del → Publiser på nettet, CSV)
// og sender det til nettsiden som JSON. Ingen API-nøkkel trengs, og det er gratis.
// Svaret mellomlagres i Netlify i 10 minutter, så endringer i regnearket vises
// på nettsiden innen ca. 10 minutter. Se docs/integrasjoner/arshjul.md.

export const config = { path: '/api/arshjul' };

// Publisert CSV-adresse. Kan overstyres med miljøvariabelen ARSHJUL_CSV_URL i Netlify
// (f.eks. når regnearket flyttes til foreningens Google Workspace eller et nytt år starter).
const DEFAULT_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vTQbksWekHTl9I8a-1vSxKeqh_AvEpZKIe85kXwUSyt8iEInMQckIGx745WGiST7QOD-AnkCtdnYQze/pub?gid=0&single=true&output=csv';

export type AnnualEvent = {
  /** ISO-dato (YYYY-MM-DD), eller null når datoen ikke er satt (TBD) */
  date: string | null;
  title: string;
  group: string;
  location: string;
  responsible: string;
};

// Enkel CSV-parser som tåler komma, linjeskift og "" inne i felt med anførselstegn.
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

// "07.01.2026" → "2026-01-07". Alt annet (TBD, tomt) → null.
function toIsoDate(value: string): string | null {
  const m = value.trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (!m) return null;
  return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
}

// Finner kolonnen ut fra overskriften, så rekkefølgen i regnearket kan endres.
function columnIndex(header: string[], ...names: string[]): number {
  const h = header.map((x) => x.trim().toLowerCase());
  return h.findIndex((x) => names.some((n) => x.startsWith(n)));
}

export default async () => {
  try {
    const url = process.env.ARSHJUL_CSV_URL || DEFAULT_CSV_URL;
    const res = await fetch(url, { redirect: 'follow' });
    if (!res.ok) throw new Error(`Google svarte ${res.status}`);

    const rows = parseCsv(await res.text());
    const header = rows.shift() ?? [];
    const col = {
      date: columnIndex(header, 'dato'),
      title: columnIndex(header, 'aktivitet'),
      group: columnIndex(header, 'gruppe'),
      location: columnIndex(header, 'sted'),
      responsible: columnIndex(header, 'ansvarlig'),
    };
    if (col.date < 0 || col.title < 0) throw new Error('Fant ikke kolonnene Dato og Aktivitet');

    const get = (r: string[], i: number) => (i >= 0 ? (r[i] ?? '').trim() : '');
    const events: AnnualEvent[] = rows
      .filter((r) => get(r, col.title) !== '')
      .map((r) => ({
        date: toIsoDate(get(r, col.date)),
        title: get(r, col.title),
        group: get(r, col.group),
        location: get(r, col.location),
        responsible: get(r, col.responsible),
      }));

    return Response.json(
      { events, updated: new Date().toISOString() },
      {
        headers: {
          'Cache-Control': 'public, max-age=120',
          'Netlify-CDN-Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600',
        },
      },
    );
  } catch (err) {
    console.error('arshjul', err);
    return Response.json({ error: 'Kunne ikke hente årshjulet' }, { status: 502 });
  }
};
