import { useEffect, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';

// Stillbilde fra webkameraet på brygga, rett under værstripa på forsiden.
// Bildet kommer fra Netlify-funksjonen /api/webcam og hentes på nytt hvert minutt,
// men bare mens kortet er synlig på skjermen. Se docs/integrasjoner/webkamera.md.

const REFRESH_MS = 60_000;

// Alle besøkende i samme minutt ber om samme adresse, så Netlify kan bruke mellomlagret bilde.
function currentSrc() {
  return `/api/webcam?t=${Math.floor(Date.now() / REFRESH_MS)}`;
}

function clock(d: Date) {
  return d.toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' });
}

type Props = {
  onClose?: () => void;
};

export default function WebcamCard({ onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState(currentSrc);
  const [loadedAt, setLoadedAt] = useState<Date | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let visible = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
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
    <div
      ref={ref}
      className="overflow-hidden rounded-xl border border-white/20 bg-[#0C1C8C]/60 backdrop-blur-sm text-white shadow-xl"
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-600 uppercase tracking-[0.14em] text-white/80">
          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
          Live fra brygga
        </span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded p-0.5 text-white/80 hover:text-white"
            aria-label="Lukk webkameraet"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <a href="/api/webcam" target="_blank" rel="noopener noreferrer" title="Åpne bildet i full størrelse">
        <div className="relative aspect-video bg-black/30">
          {/* Bildet ligger alltid i siden, så det prøves på nytt hvert minutt også etter en feil */}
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
          {failed && (
            <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-white/75">
              Webkameraet er ikke tilgjengelig akkurat nå
            </div>
          )}
        </div>
      </a>

      <p className="px-3 py-1.5 text-[11px] text-white/70">
        {loadedAt ? `Oppdatert kl. ${clock(loadedAt)} · nytt bilde hvert minutt` : 'Henter bilde …'}
      </p>
    </div>
  );
}
