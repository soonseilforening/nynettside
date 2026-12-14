import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, FolderOpen } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { annualMeetingsFolderUrl, annualMeetingsIntro, siteConfig } from '@/siteConfig';

// Årsmøtedokumentene ligger i en delt Google Drive-mappe. Siden lenker dit.
// Se docs/arsmotedokumenter.md.
export default function AnnualMeetingDocsPage() {
  return (
    <>
      <PageHeader eyebrow="Om oss" title="Årsmøtedokumenter" description={annualMeetingsIntro} />

      <section className="section-py bg-white">
        <div className="container-px mx-auto max-w-3xl">
          <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-6 sm:p-8 shadow-sm">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0C1C8C] text-white">
              <FolderOpen className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-display text-xl font-700 text-slate-900">Dokumentene ligger i Google Drive</h2>
            <p className="mt-2 text-slate-600 leading-relaxed">
              Hvert årsmøte har sin egen mappe, for eksempel «Årsmøte 2025». Der finner du sakspapirene og referatet.
              Du trenger ikke Google-konto for å lese dokumentene.
            </p>

            {annualMeetingsFolderUrl ? (
              <a
                href={annualMeetingsFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0C1C8C] px-6 py-3.5 text-base font-600 text-white shadow-lg hover:bg-[#0C1C8C]/90 hover:-translate-y-0.5 transition-all duration-200"
              >
                Åpne årsmøtedokumentene <ArrowUpRight className="h-4 w-4" />
              </a>
            ) : (
              <p className="mt-6 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
                Dokumentene legges ut her snart.
              </p>
            )}
          </div>

          <p className="mt-8 text-sm text-slate-600">
            Spørsmål om årsmøtet kan sendes til{' '}
            <a href={`mailto:${siteConfig.email}`} className="font-600 text-[#0C1C8C] hover:underline">
              {siteConfig.email}
            </a>
            .
          </p>

          <Link
            to="/om-oss"
            className="mt-8 inline-flex items-center gap-1.5 text-sm font-600 text-[#0C1C8C] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Tilbake til Om oss
          </Link>
        </div>
      </section>
    </>
  );
}
