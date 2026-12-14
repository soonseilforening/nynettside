import { Link } from 'react-router-dom';
import { CalendarDays, ArrowRight } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Activities from '@/components/Activities';

export default function ActivitiesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Aktiviteter"
        title="Seilas, trening, dugnad og regatta"
        description="Her finner du oversikt over alle kommende aktiviteter i Soon Seilforening. Påmelding og vaktlister går via Rubic – vår frivilligportal."
      />
      <div className="bg-white pt-10">
        <div className="container-px mx-auto max-w-7xl">
          <Link
            to="/aktiviteter/arshjul"
            className="group flex items-center gap-4 rounded-2xl border border-slate-200 p-5 sm:p-6 hover:border-[#0C1C8C]/30 hover:shadow-lg transition-all"
          >
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0C1C8C] text-white">
              <CalendarDays className="h-5 w-5" />
            </span>
            <span className="flex-1">
              <span className="block font-display text-lg font-700 text-slate-900">Årshjulet</span>
              <span className="block text-sm text-slate-600">
                De store begivenhetene gjennom året: regattaer, kurs, dugnader og arrangementer.
              </span>
            </span>
            <ArrowRight className="h-5 w-5 text-[#0C1C8C] transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
      <Activities />
    </>
  );
}
