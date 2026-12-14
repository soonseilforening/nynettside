import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper } from 'lucide-react';
import { siteConfig } from '@/siteConfig';
import WeatherStrip from '@/components/WeatherStrip';
import WebcamCard from '@/components/WebcamCard';

const heroImg = '/hero-seiling.jpg';

// Sann på skjermer fra Tailwinds lg-bredde (1024 px) og oppover.
function useIsLargeScreen() {
  const query = '(min-width: 1024px)';
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return matches;
}

export default function Hero() {
  // På mobil og nettbrett vises webkameraet bare når man trykker på knappen i værstripa.
  // På store skjermer står det alltid til venstre, der bildet bak ikke har tekst.
  const [showWebcam, setShowWebcam] = useState(false);
  const isLarge = useIsLargeScreen();

  return (
    <section id="hjem" className="relative min-h-[100svh] flex items-center overflow-hidden">
      {/* Background image with gradient overlay */}
      <div className="absolute inset-0">
        <img
          src={heroImg}
          alt="Dronebilde over havna i Son med foreningens brygge og seilbåter i regatta"
          className="h-full w-full object-cover object-[15%_center] lg:object-center"
          loading="eager"
        />
        {/* Mobil/nettbrett: teksten dekker hele bredden, så overlegget må dekke hele bildet */}
        <div className="absolute inset-0 bg-[#0C1C8C]/50 lg:hidden" />
        {/* Desktop: blått bare bak teksten til høyre, så bryggen til venstre vises i fulle farger */}
        <div className="absolute inset-0 hidden lg:block bg-gradient-to-l from-[#0C1C8C]/75 via-[#0C1C8C]/50 via-35% to-transparent to-62%" />
        {/* Mørk stripe øverst så menyen er lesbar mot himmelen */}
        <div className="absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-[#0C1C8C]/60 to-transparent" />
      </div>

      {/* Værstripe rett under menyen */}
      <div className="absolute inset-x-0 top-16 sm:top-20 z-10">
        <WeatherStrip webcamOpen={showWebcam} onToggleWebcam={() => setShowWebcam((v) => !v)} />

        {/* Webkamera rett under værstripa */}
        <div className="container-px mx-auto max-w-7xl mt-3">
          {(isLarge || showWebcam) && (
            <div className="w-full max-w-sm lg:w-72 xl:w-80">
              <WebcamCard onClose={isLarge ? undefined : () => setShowWebcam(false)} />
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="relative container-px mx-auto max-w-7xl w-full pt-36 pb-16 sm:pt-40 sm:pb-20">
        <div className="max-w-2xl lg:ml-auto lg:text-right">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-500 uppercase tracking-[0.16em] text-white backdrop-blur-sm animate-fade-up">
            <span className="h-1.5 w-1.5 rounded-full bg-white/80 animate-pulse" />
            Est. 1919 · Son ved Oslofjorden
          </span>

          <h1
            className="mt-6 font-display text-4xl sm:text-5xl lg:text-6xl font-700 leading-[1.08] tracking-tight text-white [text-wrap:balance] animate-fade-up"
            style={{ animationDelay: '0.08s' }}
          >
            Seilglede og fellesskap i Son
          </h1>

          <p
            className="mt-5 text-lg sm:text-xl text-slate-200 leading-relaxed max-w-xl lg:ml-auto animate-fade-up"
            style={{ animationDelay: '0.16s' }}
          >
            Velkommen til {siteConfig.name} – for seilere i alle aldre.
          </p>

          {/* Dual CTAs */}
          <div
            className="mt-9 flex flex-col sm:flex-row lg:justify-end gap-3 sm:gap-4 animate-fade-up"
            style={{ animationDelay: '0.24s' }}
          >
            <Link
              to="/medlemskap"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-base font-600 text-[#0C1C8C] shadow-xl hover:bg-white/90 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
            >
              Bli medlem
            </Link>
            <Link
              to="/aktiviteter/seilkurs"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-base font-600 text-white backdrop-blur-sm hover:bg-white/20 hover:border-white/50 transition-all duration-200"
            >
              Se seilkurs
            </Link>
          </div>

          {/* Quick stat strip */}
          <div
            className="mt-12 grid grid-cols-3 gap-4 sm:gap-8 max-w-lg lg:ml-auto animate-fade-up"
            style={{ animationDelay: '0.32s' }}
          >
            {[
              { value: '100+', label: 'år med seilglede' },
              { value: '300', label: 'ca. medlemmer' },
              { value: '1919', label: 'stiftet' },
            ].map((s) => (
              <div key={s.label} className="flex flex-col">
                <span className="font-display text-2xl sm:text-3xl font-700 text-white">{s.value}</span>
                <span className="mt-1 text-xs sm:text-sm text-slate-300 leading-tight">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll hint */}
      <a
        href="#nytt"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-1 text-white/70 hover:text-white transition-colors animate-floaty"
        aria-label="Bla ned"
      >
        <Newspaper className="h-4 w-4" />
        <span className="text-[11px] uppercase tracking-[0.18em]">Siste nytt</span>
      </a>
    </section>
  );
}
