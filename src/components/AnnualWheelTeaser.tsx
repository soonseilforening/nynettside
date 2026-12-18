import { Link } from 'react-router-dom';
import { CalendarDays, ArrowRight } from 'lucide-react';
import AnnualWheelIllustration from '@/components/AnnualWheelIllustration';

// I desember viser vi neste år, siden det er det folk planlegger for da.
function wheelYear() {
  const now = new Date();
  return now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
}

// Forsiden: lenke til årshjulet, mellom nyheter og kommende aktiviteter.
export default function AnnualWheelTeaser() {
  const year = wheelYear();

  return (
    <section id="arshjul" className="section-py bg-white">
      <div className="container-px mx-auto max-w-7xl">
        <div className="grid items-center gap-10 rounded-3xl border border-slate-200 bg-[#0C1C8C]/[0.04] p-8 sm:p-12 md:grid-cols-[1fr_auto] lg:gap-16">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 text-sm font-600 uppercase tracking-[0.16em] text-[#0C1C8C]">
              <CalendarDays className="h-4 w-4" />
              Årshjulet
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-700 text-slate-900 tracking-tight">
              Seilåret {year} i Soon Seilforening
            </h2>
            <p className="mt-4 text-slate-600">
              I årshjulet får du en samlet oversikt over foreningens aktiviteter og regattaer i{' '}
              {year}, med kurs, dugnader og sosiale arrangementer, måned for måned.
            </p>
            <p className="mt-2 text-slate-600">
              Mange av arrangementene er åpne for alle, så sett av datoene og bli med!
            </p>
            <Link
              to="/aktiviteter/arshjul"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#0C1C8C] px-6 py-3 text-sm font-600 text-white shadow-sm transition-colors hover:bg-[#0a1670]"
            >
              Se årshjulet <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <Link
            to="/aktiviteter/arshjul"
            aria-label="Gå til årshjulet"
            className="mx-auto block w-60 sm:w-72 lg:w-80 transition-transform hover:rotate-6 duration-500"
          >
            <AnnualWheelIllustration className="h-auto w-full drop-shadow-sm" />
          </Link>
        </div>
      </div>
    </section>
  );
}
