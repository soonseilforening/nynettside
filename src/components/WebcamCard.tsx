import { useEffect, useRef, useState } from 'react';
import { Camera, ArrowUpRight } from 'lucide-react';

// Stillbilde fra webkameraet på brygga. Første boks i snarveiraden nederst på forsiden
// (MemberPortal). Lenken «Webkamera» i værstripa hopper hit (#webkamera).
// Bildet kommer fra Netlify-funksjonen /api/webcam og hentes på nytt hvert minutt,
// men bare mens boksen er synlig på skjermen. Se docs/integrasjoner/webkamera.md.

const REFRESH_MS = 60_000;

// Alle besøkende i samme minutt ber om samme adresse, så Netlify kan bruke mellomlagret bilde.
function currentSrc() {
  return `/api/webcam?t=${Math.floor(Date.now() / REFRESH_MS)}`;
}

function clock(d: Date) {
  return d.toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' });
}

export default function WebcamCard() {
  const ref = useRef<HTMLAnchorElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [loadedAt, setLoadedAt] = useState<Date | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let visible = false;
    // Bildet hentes først når boksen kommer til syne, og deretter hvert minutt mens den er synlig.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) setSrc((s) => s ?? currentSrc());
    });
    if (ref.current) observer.observe(ref.current);

    const timer = window.setInterval(() => {
      if (visible && document.visibilityState === 'visible') setSrc(currentSrc());
    }, REFRESH_MS);

    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  return (
    <a
      ref={ref}
      id="webkamera"
      href="/api/webcam"
      target="_blank"
      rel="noopener noreferrer"
      title="Åpne bildet i full størrelse"
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 shadow-sm hover:shadow-lg hover:border-[#0C1C8C]/30 hover:-translate-y-1 transition-all duration-200 scroll-mt-24"
    >
      <div className="relative aspect-video bg-slate-200">
        {/* Bildet ligger alltid i siden, så det prøves på nytt hvert minutt også etter en feil */}
        {src && (
          <img
            src={src}
            alt="Webkamerabilde fra foreningens brygge i Son"
            className={`h-full w-full object-cover ${failed ? 'invisible' : ''}`}
            onLoad={() => {
              setFailed(false);
              setLoadedAt(new Date());
            }}
            onError={() => setFailed(true)}
          />
        )}
        {failed && (
          <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-slate-500">
            Webkameraet er ikke tilgjengelig akkurat nå
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <h3 className="inline-flex items-center gap-2 font-display text-base font-700 text-slate-900 leading-snug">
          <Camera className="h-4 w-4 text-[#0C1C8C]" aria-hidden="true" />
          Webkamera på brygga
        </h3>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
          {loadedAt ? `Oppdatert kl. ${clock(loadedAt)}. Nytt bilde hvert minutt.` : 'Henter bilde …'}
        </p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-600 text-[#0C1C8C] group-hover:text-crimson-600 transition-colors">
          Større bilde <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </a>
  );
}
