import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, MapPin, Mail, Clock, ArrowUpRight, Search, AlertCircle, Users } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { siteConfig } from '@/siteConfig';
import { fetchAnnualEvents, type SanityAnnualEvent } from '@/lib/queries';

// Årshjulet hentes fra Sanity (dokumenttypen «Årshjul», studio/schemaTypes/annualEvent.ts).
// Se docs/sanity.md.

const MONTHS = [
  'januar', 'februar', 'mars', 'april', 'mai', 'juni',
  'juli', 'august', 'september', 'oktober', 'november', 'desember',
];
const WEEKDAYS = ['søn', 'man', 'tir', 'ons', 'tor', 'fre', 'lør'];

// Samme verdier som i Studio (EVENT_TYPES og EVENT_GROUPS i annualEvent.ts).
const TYPES: Record<string, { label: string; color: string }> = {
  regatta: { label: 'Regatta', color: 'bg-sky-100 text-sky-800 ring-sky-200' },
  kurs: { label: 'Kurs', color: 'bg-green-100 text-green-800 ring-green-200' },
  dugnad: { label: 'Dugnad', color: 'bg-amber-100 text-amber-800 ring-amber-200' },
  sosialt: { label: 'Klubbkveld og sosialt', color: 'bg-pink-100 text-pink-800 ring-pink-200' },
  treningssamling: { label: 'Treningssamling', color: 'bg-violet-100 text-violet-800 ring-violet-200' },
  mote: { label: 'Møte', color: 'bg-slate-200 text-slate-700 ring-slate-300' },
  annet: { label: 'Annet', color: 'bg-slate-100 text-slate-700 ring-slate-200' },
};
const GROUPS: Record<string, string> = {
  alle: 'Alle',
  jolle: 'Jolle',
  kjolbat: 'Kjølbåt',
  sportsbat: 'Sportsbåt',
  drake: 'Drake',
  ladies: 'Ladies Sailing',
};

const capitalize = (s: string) => s[0].toUpperCase() + s.slice(1);
const parse = (iso: string) => new Date(`${iso}T12:00:00`);
const todayIso = () => new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD i lokal tid

function formatDate(start: string, end: string | null) {
  const s = parse(start);
  if (!end || end === start) return { day: String(s.getDate()), weekday: WEEKDAYS[s.getDay()] };
  const e = parse(end);
  return {
    day: `${s.getDate()}.–${e.getDate()}.`,
    weekday: `${WEEKDAYS[s.getDay()]}–${WEEKDAYS[e.getDay()]}`,
    note: s.getMonth() === e.getMonth() ? undefined : `til ${e.getDate()}. ${MONTHS[e.getMonth()]}`,
  };
}

export default function AnnualWheelPage() {
  const [events, setEvents] = useState<SanityAnnualEvent[] | null>(null);
  const [error, setError] = useState(false);
  const [type, setType] = useState('');
  const [group, setGroup] = useState('');
  const [query, setQuery] = useState('');
  const [showPast, setShowPast] = useState(false);

  useEffect(() => {
    // Henter fra 1. januar i år, så «Vis også det som har vært» har noe å vise.
    fetchAnnualEvents(`${new Date().getFullYear()}-01-01`)
      .then(setEvents)
      .catch(() => setError(true));
  }, []);

  const today = todayIso();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (events ?? []).filter((e) => {
      if (!showPast && (e.endDate ?? e.startDate) < today) return false;
      if (type && e.eventType !== type) return false;
      // «Alle» betyr at aktiviteten gjelder alle grupper, så den vises uansett gruppevalg.
      if (group && e.group !== group && e.group !== 'alle') return false;
      if (q && ![e.title, e.location, e.description].some((v) => v?.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [events, type, group, query, showPast, today]);

  const sections = useMemo(() => {
    const map = new Map<string, SanityAnnualEvent[]>();
    for (const e of filtered) {
      const key = e.startDate.slice(0, 7);
      map.set(key, [...(map.get(key) ?? []), e]);
    }
    return [...map.entries()].map(([key, items]) => ({
      key,
      title: capitalize(`${MONTHS[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`),
      items,
    }));
  }, [filtered]);

  const selectClass =
    'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#0C1C8C] focus:outline-none focus:ring-2 focus:ring-[#0C1C8C]/20';

  return (
    <>
      <PageHeader
        eyebrow="Aktiviteter · Årshjul"
        title="Årshjulet"
        description="De store begivenhetene i Soon Seilforening gjennom året: regattaer, kurs, dugnader og arrangementer. Mange av dem er åpne for alle – kom gjerne innom!"
      />

      <section className="section-py bg-white">
        <div className="container-px mx-auto max-w-5xl">
          {/* Filtre */}
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-xs font-600 uppercase tracking-wider text-slate-500">Type</span>
              <select className={selectClass} value={type} onChange={(e) => setType(e.target.value)}>
                <option value="">Alle typer</option>
                {Object.entries(TYPES).map(([value, t]) => (
                  <option key={value} value={value}>{t.label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-600 uppercase tracking-wider text-slate-500">Gruppe</span>
              <select className={selectClass} value={group} onChange={(e) => setGroup(e.target.value)}>
                <option value="">Alle grupper</option>
                {Object.entries(GROUPS)
                  .filter(([value]) => value !== 'alle')
                  .map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-600 uppercase tracking-wider text-slate-500">Søk</span>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  className={`${selectClass} pl-9`}
                  placeholder="F.eks. dugnad, NM"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </label>
          </div>
          <label className="mt-4 inline-flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 accent-[#0C1C8C]"
              checked={showPast}
              onChange={(e) => setShowPast(e.target.checked)}
            />
            Vis også det som har vært i år
          </label>

          <div className="mt-10">
            {error && (
              <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3">
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800">Vi får ikke hentet årshjulet akkurat nå. Prøv igjen litt senere.</p>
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
                    {section.items.map((e) => {
                      const past = (e.endDate ?? e.startDate) < today;
                      const d = formatDate(e.startDate, e.endDate);
                      const t = TYPES[e.eventType] ?? TYPES.annet;
                      return (
                        <li key={e._id} className={`flex gap-4 px-4 py-4 sm:px-5 ${past ? 'opacity-50' : ''}`}>
                          <div className="w-16 shrink-0 text-center">
                            <div className="font-display text-lg font-700 leading-tight text-[#0C1C8C]">{d.day}</div>
                            <div className="text-xs uppercase tracking-wide text-slate-500">{d.weekday}</div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-600 text-slate-900">{e.title}</h3>
                              <span className={`rounded-full px-2.5 py-0.5 text-xs font-600 ring-1 ${t.color}`}>{t.label}</span>
                              {e.group && e.group !== 'alle' && (
                                <span className="rounded-full bg-[#0C1C8C]/5 px-2.5 py-0.5 text-xs font-600 text-[#0C1C8C] ring-1 ring-[#0C1C8C]/15">
                                  {GROUPS[e.group] ?? e.group}
                                </span>
                              )}
                              {e.openToPublic && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-600 text-emerald-700 ring-1 ring-emerald-200">
                                  <Users className="h-3 w-3" />
                                  Åpent for alle
                                </span>
                              )}
                            </div>
                            {e.description && <p className="mt-1.5 text-sm text-slate-600">{e.description}</p>}
                            <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
                              {d.note && <span>{d.note}</span>}
                              {e.time && (
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" />
                                  {e.time}
                                </span>
                              )}
                              {e.location && (
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="h-3.5 w-3.5" />
                                  {e.location}
                                </span>
                              )}
                              {e.contactEmail && (
                                <a className="inline-flex items-center gap-1 hover:text-[#0C1C8C]" href={`mailto:${e.contactEmail}`}>
                                  <Mail className="h-3.5 w-3.5" />
                                  {e.contactEmail}
                                </a>
                              )}
                              {e.link && (
                                <a
                                  className="inline-flex items-center gap-1 font-600 text-[#0C1C8C] hover:underline"
                                  href={e.link}
                                  target={e.link.startsWith('/') ? undefined : '_blank'}
                                  rel="noopener noreferrer"
                                >
                                  Påmelding og info
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                </a>
                              )}
                            </div>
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
            Vanlige treninger står på gruppesidene. Spørsmål om årshjulet? Send en e-post til{' '}
            <a className="text-[#0C1C8C] underline" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.
          </p>
        </div>
      </section>
    </>
  );
}
