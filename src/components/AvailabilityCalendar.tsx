import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { LAST_BOOKABLE_DATE, addDays, endDateFor, isDateBooked, weekdayOf, type BookedRange, type RentalTypeInfo } from '@/lib/rental';

// Månedskalender for utleieskjemaet. Viser opptatte datoer (fra /api/ledighet) og
// lar kunden velge en ledig startdato ved å klikke. Datoene håndteres som "YYYY-MM-DD".

type Props = {
  booked: BookedRange[];
  today: string;
  type?: RentalTypeInfo;
  selectedStart: string;
  selectedEnd: string;
  onSelect: (date: string) => void;
};

const MONTHS = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
const WEEKDAYS = ['Ma', 'Ti', 'On', 'To', 'Fr', 'Lø', 'Sø'];

const pad = (n: number) => String(n).padStart(2, '0');

export default function AvailabilityCalendar({ booked, today, type, selectedStart, selectedEnd, onSelect }: Props) {
  const [todayYear, todayMonth] = today.split('-').map(Number);
  const [lastYear, lastMonth] = LAST_BOOKABLE_DATE.split('-').map(Number);
  const maxOffset = Math.max(0, (lastYear - todayYear) * 12 + (lastMonth - todayMonth)); // Ikke bla forbi siste bookbare måned
  const [offset, setOffset] = useState(0); // Antall måneder fram fra inneværende måned

  const monthIndex = todayMonth - 1 + offset;
  const year = todayYear + Math.floor(monthIndex / 12);
  const month = (monthIndex % 12) + 1; // 1–12
  const first = `${year}-${pad(month)}-01`;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const leadingBlanks = ((weekdayOf(first) ?? 1) + 6) % 7; // Mandag først

  const days = Array.from({ length: daysInMonth }, (_, i) => addDays(first, i));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setOffset((o) => o - 1)}
          disabled={offset === 0}
          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
          aria-label="Forrige måned"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p className="text-sm font-600 text-slate-900" aria-live="polite">
          {MONTHS[month - 1]} {year}
        </p>
        <button
          type="button"
          onClick={() => setOffset((o) => o + 1)}
          disabled={offset >= maxOffset}
          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
          aria-label="Neste måned"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs text-slate-500">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1 font-600">
            {d}
          </div>
        ))}
        {Array.from({ length: leadingBlanks }, (_, i) => (
          <div key={`blank-${i}`} />
        ))}
        {days.map((date) => {
          const day = Number(date.slice(8));
          const past = date <= today;
          const isBooked = !past && isDateBooked(date, booked);
          const inSelection = Boolean(selectedStart) && date >= selectedStart && date <= (selectedEnd || selectedStart);
          const weekday = weekdayOf(date) ?? 0;
          const tooLate = (type ? endDateFor(type, date) : date) > LAST_BOOKABLE_DATE;
          const canStart = !past && !isBooked && !tooLate && (!type || type.validStartDays.includes(weekday));

          let cls = 'text-slate-300';
          if (inSelection && isBooked) cls = 'bg-red-200 text-red-800 font-600 line-through';
          else if (inSelection) cls = 'bg-[#0C1C8C] text-white font-600';
          else if (isBooked) cls = 'bg-red-50 text-red-400 line-through';
          else if (canStart) cls = 'text-slate-900 hover:bg-[#0C1C8C]/10';
          else if (!past) cls = 'text-slate-400';

          const label = `${day}. ${MONTHS[month - 1]}${isBooked ? ', opptatt' : past ? '' : canStart ? ', ledig' : ''}`;

          return (
            <button
              key={date}
              type="button"
              disabled={!canStart}
              onClick={() => onSelect(date)}
              aria-label={label}
              aria-pressed={inSelection || undefined}
              className={`rounded-lg py-2 text-sm transition-colors disabled:cursor-default ${cls}`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-red-50 border border-red-200" /> Opptatt
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#0C1C8C]" /> Valgt
        </span>
        {type && <span>Grå datoer kan ikke velges som startdag for denne leietypen.</span>}
      </div>
    </div>
  );
}
