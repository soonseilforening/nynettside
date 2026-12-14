import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, MapPin, User, FileDown, Search, AlertCircle } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { externalLinks, siteConfig } from '@/siteConfig';

// Årshjulet hentes fra Google Sheet via /api/arshjul (netlify/functions/arshjul.mts).
// Se docs/integrasjoner/arshjul.md.

type AnnualEvent = {
  date: string | null;
  title: string;
  group: string;
  location: string;
  responsible: string;
};

/** Én rad på siden. Like aktiviteter på dager som følger etter hverandre slås sammen (f.eks. 14.–15. mars). */
type Entry = AnnualEvent & { endDate: string | null };

const MONTHS = [
  'januar', 'februar', 'mars', 'april', 'mai', 'juni',
  'juli', 'august', 'september', 'oktober', 'november', 'desember',
];
const WEEKDAYS = ['søn', 'man', 'tir', 'ons', 'tor', 'fre', 'lør'];
const NO_DATE = 'tbd';

// Farge per gruppe, omtrent som fargene i regnearket. Ukjente grupper får grått.
const GROUP_COLORS: Record<string, string> = {
  jolle: 'bg-sky-100 text-sky-800 ring-sky-200',
  sportsbåt: 'bg-indigo-100 text-indigo-800 ring-indigo-200',
  kjølbåt: 'bg-blue-100 text-blue-800 ring-blue-200',
  drake: 'bg-lime-100 text-lime-800 ring-lime-200',
  ladies: 'bg-pink-100 text-pink-800 ring-pink-200',
  alle: 'bg-teal-100 text-teal-800 ring-teal-200',
  medlemmer: 'bg-teal-100 text-teal-800 ring-teal-200',
  påmeldte: 'bg-green-100 text-green-800 ring-green-200',
  styret: 'bg-slate-200 text-slate-700 ring-slate-300',
  'styre ssf': 'bg-slate-200 text-slate-700 ring-slate-300',
  neptun: 'bg-amber-100 text-amber-800 ring-amber-200',
};
const groupColor = (g: string) =>
  GROUP_COLORS[g.toLowerCase()] ??
  GROUP_COLORS[g.toLowerCase().split('/')[0]] ??
  'bg-slate-100 text-slate-700 ring-slate-200';

const capitalize = (s: string) => s[0].toUpperCase() + s.slice(1);
const parse = (iso: string) => new Date(`${iso}T12:00:00`);
const dayDiff = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 86_400_000);
const todayIso = () => new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD i lokal tid

function mergeConsecutive(events: AnnualEvent[]): Entry[] {
  const sorted = [...events].sort((a, b) => {
    if (a.date === b.date) return 0;
    if (!a.date) return 1;
    if (!b.date) return -1;
    return a.date < b.date ? -1 : 1;
  });
  const out: Entry[] = [];
  for (const e of sorted) {
    const same = out.find(
      (o) =>
        o.title === e.title &&
        o.group === e.group &&
        o.location === e.location &&
        o.responsible === e.responsible &&
        ((o.date === null && e.date === null) ||
          (o.date && e.date && o.endDate && dayDiff(o.endDate, e.date) <= 1)),
    );
    if (same) {
      if (e.date) same.endDate = e.date;
      continue;
    }
    out.push({ ...e, endDate: e.date });
  }
  return out;
}

function formatDateRange(start: string, end: string | null) {
  const s = parse(start);
  if (!end || end === start) {
    return { day: String(s.getDate()), weekday: WEEKDAYS[s.getDay()] };
  }
  const e = parse(end);
  const sameMonth = s.getMonth() === e.getMonth();
  return {
    day: `${s.getDate()}.–${e.getDate()}.`,
    weekday: `${WEEKDAYS[s.getDay()]}–${WEEKDAYS[e.getDay()]}`,
    note: sameMonth ? undefined : `til ${e.getDate()}. ${MONTHS[e.getMonth()]}`,
  };
}

export default function AnnualWheelPage() {
  const [events, setEvents] = useState<AnnualEvent[] | null>(null);
  const [error, setError] = useState(false);
  const [group, setGroup] = useState('');
  const [month, setMonth] = useState('');
  const [query, setQuery] = useState('');
  const [hidePast, setHidePast] = useState(false);

  useEffect(() => {
    fetch('/api/arshjul')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => setEvents(data.events ?? []))
      .catch(() => setError(true));
  }, []);

  const entries = useMemo(() => mergeConsecutive(events ?? []), [events]);
  const year = useMemo(() => entries.find((e) => e.date)?.date?.slice(0, 4), [entries]);
  const groups = useMemo(
    () => [...new Set(entries.map((e) => e.group).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb')),
    [entries],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const today = todayIso();
    return entries.filter((e) => {
      if (group && e.group !== group) return false;
      if (month === NO_DATE && e.date) return false;
      if (month && month !== NO_DATE && (!e.date || Number(e.date.slice(5, 7)) - 1 !== Number(month))) return false;
      if (hidePast && e.date && (e.endDate ?? e.date) < today) return false;
      if (q && ![e.title, e.group, e.location, e.responsible].some((v) => v.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [entries, group, month, query, hidePast]);

  // Del opp i måneder, og «Dato kommer» til slutt.
  const sections = useMemo(() => {
    const map = new Map<string, Entry[]>();
    for (const e of filtered) {
      const key = e.date ? e.date.slice(0, 7) : NO_DATE;
      map.set(key, [...(map.get(key) ?? []), e]);
    }
    return [...map.entries()].map(([key, items]) => ({
      key,
      title: key === NO_DATE ? 'Dato kommer' : capitalize(`${MONTHS[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`),
      items,
    }));
  }, [filtered]);

  const today = todayIso();
  const selectClass =
    'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#0C1C8C] focus:outline-none focus:ring-2 focus:ring-[#0C1C8C]/20';

  return (
    <>
      <PageHeader
        eyebrow="Aktiviteter · Årshjul"
        title={`Årshjul${year ? ` ${year}` : ''}`}
        description="Alt som skjer i Soon Seilforening gjennom året: klubbkvelder, kurs, regattaer, dugnader og styremøter. Velg gruppe eller måned for å finne det som gjelder deg."
      />

      <section className="section-py bg-white">
        <div className="container-px mx-auto max-w-5xl">
          {/* Filtre */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.4fr_auto] items-end">
            <label className="block">
              <span className="mb-1 block text-xs font-600 uppercase tracking-wider text-slate-500">Gruppe</span>
              <select className={selectClass} value={group} onChange={(e) => setGroup(e.target.value)}>
                <option value="">Alle grupper</option>
                {groups.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-600 uppercase tracking-wider text-slate-500">Måned</span>
              <select className={selectClass} value={month} onChange={(e) => setMonth(e.target.value)}>
                <option value="">Hele året</option>
                {MONTHS.map((m, i) => (
                  <option key={m} value={i}>{capitalize(m)}</option>
                ))}
                <option value={NO_DATE}>Dato kommer</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-600 uppercase tracking-wider text-slate-500">Søk</span>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  className={`${selectClass} pl-9`}
                  placeholder="F.eks. klubbkveld, regatta, dugnad"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </label>
            <a
              href={externalLinks.arshjulPdf}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#0C1C8C]/30 px-4 py-2.5 text-sm font-600 text-[#0C1C8C] hover:bg-[#0C1C8C]/5"
            >
              <FileDown className="h-4 w-4" />
              PDF
            </a>
          </div>
          <label className="mt-4 inline-flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 accent-[#0C1C8C]"
              checked={hidePast}
              onChange={(e) => setHidePast(e.target.checked)}
            />
            Skjul aktiviteter som er ferdige
          </label>

          {/* Innhold */}
          <div className="mt-10">
            {error && (
              <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3">
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800">
                  Vi får ikke hentet årshjulet akkurat nå. Prøv igjen litt senere, eller{' '}
                  <a className="underline" href={externalLinks.arshjulPdf} target="_blank" rel="noopener noreferrer">
                    åpne PDF-versjonen
                  </a>
                  .
                </p>
              </div>
            )}

            {!events && !error && <p className="text-slate-500">Henter årshjulet …</p>}

            {events && sections.length === 0 && (
              <p className="text-slate-500">Ingen aktiviteter passer med valgene dine.</p>
            )}

            <div className="space-y-10">
              {sections.map((section) => (
                <div key={section.key}>
                  <h2 className="flex items-center gap-2 font-display text-xl font-700 text-slate-900">
                    <CalendarDays className="h-5 w-5 text-[#0C1C8C]" />
                    {section.title}
                  </h2>
                  <ul className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200">
                    {section.items.map((e, i) => {
                      const past = !!e.date && (e.endDate ?? e.date) < today;
                      const d = e.date ? formatDateRange(e.date, e.endDate) : null;
                      return (
                        <li
                          key={`${e.date}-${e.title}-${i}`}
                          className={`flex gap-4 px-4 py-4 sm:px-5 ${past ? 'opacity-50' : ''}`}
                        >
                          <div className="w-16 shrink-0 text-center">
                            {d ? (
                              <>
                                <div className="font-display text-lg font-700 leading-tight text-[#0C1C8C]">{d.day}</div>
                                <div className="text-xs uppercase tracking-wide text-slate-500">{d.weekday}</div>
                              </>
                            ) : (
                              <div className="text-xs font-600 uppercase tracking-wide text-slate-400 pt-1">Kommer</div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-600 text-slate-900">{e.title}</h3>
                              {e.group && (
                                <span className={`rounded-full px-2.5 py-0.5 text-xs font-600 ring-1 ${groupColor(e.group)}`}>
                                  {e.group}
                                </span>
                              )}
                            </div>
                            {(e.location || e.responsible || d?.note) && (
                              <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
                                {d?.note && <span>{d.note}</span>}
                                {e.location && (
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin className="h-3.5 w-3.5" />
                                    {e.location}
                                  </span>
                                )}
                                {e.responsible && (
                                  <span className="inline-flex items-center gap-1">
                                    <User className="h-3.5 w-3.5" />
                                    {e.responsible}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-12 text-sm text-slate-500">
            Påmelding til aktiviteter skjer i Rubic. Spørsmål om årshjulet? Send en e-post til{' '}
            <a className="text-[#0C1C8C] underline" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.
          </p>
        </div>
      </section>
    </>
  );
}
