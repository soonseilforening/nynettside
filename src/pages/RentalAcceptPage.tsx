import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Loader2, FileSignature } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { formatDateNo } from '@/lib/rental';
import { venueInfo } from '@/siteConfig';

// Kunden kommer hit fra lenken i e-posten med kontrakten (/utleielokale/godta?ref=...&t=...).
// Siden viser det viktigste fra kontrakten og lar kunden godta den. Se docs/utleie.md.

type Info = {
  status: string;
  referanse?: string;
  fra?: string;
  til?: string;
  leietype?: string;
  pris?: string;
  godtatt?: string | null;
  kanGodtas?: boolean;
};

type View = 'loading' | 'invalid' | 'error' | 'ready' | 'accepted' | 'notApplicable';

async function call(action: 'info' | 'godta', ref: string, token: string): Promise<Info> {
  const res = await fetch('/api/utleie-godta', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ref, token }),
  });
  const data = (await res.json().catch(() => ({}))) as Info;
  if (!data.status) return { status: 'feil' };
  return data;
}

export default function RentalAcceptPage() {
  const [params] = useSearchParams();
  const ref = params.get('ref') ?? '';
  const token = params.get('t') ?? '';
  const [view, setView] = useState<View>('loading');
  const [info, setInfo] = useState<Info | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [sending, setSending] = useState(false);
  const [agreeError, setAgreeError] = useState(false);

  useEffect(() => {
    if (!ref || !token) {
      setView('invalid');
      return;
    }
    call('info', ref, token)
      .then((data) => {
        setInfo(data);
        if (data.status === 'ugyldig') setView('invalid');
        else if (data.status !== 'suksess') setView('error');
        else if (data.godtatt) setView('accepted');
        else if (!data.kanGodtas) setView('notApplicable');
        else setView('ready');
      })
      .catch(() => setView('error'));
  }, [ref, token]);

  async function accept() {
    if (!agreed) {
      setAgreeError(true);
      return;
    }
    setSending(true);
    try {
      const data = await call('godta', ref, token);
      if (data.status === 'godtatt' || data.status === 'allerede') {
        setInfo((i) => ({ ...(i ?? { status: 'suksess' }), godtatt: data.godtatt }));
        setView('accepted');
      } else if (data.status === 'ikke_aktuell') setView('notApplicable');
      else if (data.status === 'ugyldig') setView('invalid');
      else setView('error');
    } catch {
      setView('error');
    } finally {
      setSending(false);
    }
  }

  const period =
    info?.fra && info?.til
      ? info.fra === info.til
        ? formatDateNo(info.fra)
        : `${formatDateNo(info.fra)} – ${formatDateNo(info.til)}`
      : '';

  const contact = (
    <a className="text-[#0C1C8C] underline" href={`mailto:${venueInfo.contactEmail}`}>
      {venueInfo.contactEmail}
    </a>
  );

  return (
    <>
      <PageHeader eyebrow="Utleie av Neptun" title="Godta leiekontrakt" />
      <section className="section-py bg-white">
        <div className="container-px mx-auto max-w-xl">
          {view === 'loading' && (
            <p className="flex items-center gap-2 text-slate-600">
              <Loader2 className="h-5 w-5 animate-spin" /> Henter kontrakten …
            </p>
          )}

          {(view === 'ready' || view === 'accepted') && info && (
            <dl className="rounded-2xl border border-slate-200 bg-slate-50 p-6 grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
              <dt className="font-600 text-slate-700">Referanse</dt>
              <dd className="text-slate-900">{info.referanse}</dd>
              <dt className="font-600 text-slate-700">Periode</dt>
              <dd className="text-slate-900">{period}</dd>
              {info.leietype && (
                <>
                  <dt className="font-600 text-slate-700">Leietype</dt>
                  <dd className="text-slate-900">{info.leietype}</dd>
                </>
              )}
              <dt className="font-600 text-slate-700">Pris</dt>
              <dd className="text-slate-900">{info.pris} (inkl. vask)</dd>
            </dl>
          )}

          {view === 'ready' && (
            <div className="mt-6 space-y-5">
              <p className="text-sm text-slate-600 leading-relaxed">
                Kontrakten ligger som PDF i e-posten du fikk fra oss. Les den før du godtar. Når du godtar, regnes det som
                din signatur, og leieforholdet er bindende. Faktura sendes ca. tre uker før leiedato.
              </p>
              <div>
                <label className="flex items-start gap-3 text-sm text-slate-800">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 accent-[#0C1C8C]"
                    checked={agreed}
                    aria-invalid={agreeError || undefined}
                    aria-describedby={agreeError ? 'agree-error' : undefined}
                    onChange={(e) => {
                      setAgreed(e.target.checked);
                      setAgreeError(false);
                    }}
                  />
                  Jeg har lest kontrakten og godtar vilkårene, også avbestillingsvilkårene i punkt 10.
                </label>
                {agreeError && (
                  <p id="agree-error" className="mt-1 text-sm text-red-600">
                    Kryss av for at du har lest og godtar kontrakten.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={accept}
                disabled={sending}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#0C1C8C] px-6 py-3.5 text-sm font-600 text-white shadow-lg hover:bg-[#0C1C8C]/90 disabled:opacity-60"
              >
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSignature className="h-4 w-4" />}
                Godta kontrakten
              </button>
            </div>
          )}

          {view === 'accepted' && (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h2 className="mt-3 font-display text-lg font-700 text-slate-900">Kontrakten er godtatt</h2>
              <p className="mt-2 text-sm text-slate-600">
                {info?.godtatt ? `Godtatt ${info.godtatt}. ` : ''}Du har fått en bekreftelse på e-post. Vi gleder oss til å ha
                deg som gjest på Neptun!
              </p>
            </div>
          )}

          {(view === 'invalid' || view === 'notApplicable' || view === 'error') && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
              <AlertCircle className="h-6 w-6 text-amber-600" />
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                {view === 'invalid' && <>Vi finner ikke kontrakten. Sjekk at du har brukt hele lenken fra e-posten. </>}
                {view === 'notApplicable' && <>Denne kontrakten kan ikke godtas lenger, for eksempel fordi leien er avbestilt. </>}
                {view === 'error' && <>Noe gikk galt, og vi fikk ikke kontakt akkurat nå. Prøv igjen litt senere. </>}
                Spørsmål? Skriv til {contact}.
              </p>
              <Link to="/utleielokale" className="mt-3 inline-block text-sm text-[#0C1C8C] underline">
                Til utleiesiden
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
