import { useEffect, useState } from 'react';
import {
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudFog,
  CloudLightning,
  Wind,
  Thermometer,
  Navigation,
  ExternalLink,
  Camera,
} from 'lucide-react';
import { externalLinks } from '@/siteConfig';

// Tynn stripe med vær og vind i Son, øverst på forsiden.
// Data kommer fra Netlify-funksjonen /api/weather (MET/Yr). Se docs/integrasjoner/vaer.md.

type Weather = {
  time: string;
  airTemperature: number;
  windSpeed: number;
  windGust: number | null;
  windFromDirection: number;
  symbolCode: string | null;
};

const DIRECTIONS = ['N', 'NØ', 'Ø', 'SØ', 'S', 'SV', 'V', 'NV'];

function compass(deg: number): string {
  return DIRECTIONS[Math.round(deg / 45) % 8];
}

function knots(ms: number): number {
  return Math.round(ms * 1.94384);
}

function describe(symbol: string | null): {
  text: string;
  icon: React.ComponentType<{ className?: string }>;
} {
  const s = (symbol ?? '').replace(/_(day|night|polartwilight)$/, '');
  if (s.includes('thunder')) return { text: 'Torden', icon: CloudLightning };
  if (s.includes('snow')) return { text: 'Snø', icon: CloudSnow };
  if (s.includes('sleet')) return { text: 'Sludd', icon: CloudSnow };
  if (s.includes('rain')) {
    if (s.includes('showers')) return { text: 'Regnbyger', icon: CloudRain };
    const text = s.startsWith('light') ? 'Lett regn' : s.startsWith('heavy') ? 'Kraftig regn' : 'Regn';
    return { text, icon: CloudRain };
  }
  if (s === 'fog') return { text: 'Tåke', icon: CloudFog };
  if (s === 'cloudy') return { text: 'Skyet', icon: Cloud };
  if (s === 'partlycloudy') return { text: 'Delvis skyet', icon: CloudSun };
  if (s === 'fair') return { text: 'Lettskyet', icon: CloudSun };
  if (s === 'clearsky') return { text: 'Klarvær', icon: Sun };
  return { text: '', icon: CloudSun };
}

type Props = {
  webcamOpen?: boolean;
  onToggleWebcam?: () => void;
};

export default function WeatherStrip({ webcamOpen, onToggleWebcam }: Props) {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch('/api/weather')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: Weather) => setWeather(data))
      .catch(() => setFailed(true));
  }, []);

  const { text, icon: Icon } = describe(weather?.symbolCode ?? null);

  return (
    <div className="border-y border-white/15 bg-[#0C1C8C]/60 backdrop-blur-sm text-white">
      <div className="container-px mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2 text-sm">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="font-600 uppercase tracking-[0.14em] text-xs text-white/80">Son nå</span>

          {weather && (
            <>
              {text && (
                <span className="inline-flex items-center gap-1.5">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {text}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Thermometer className="h-4 w-4" aria-hidden="true" />
                {Math.round(weather.airTemperature)}°C
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Wind className="h-4 w-4" aria-hidden="true" />
                {Math.round(weather.windSpeed)} m/s ({knots(weather.windSpeed)} knop)
                {weather.windGust != null && (
                  <span className="text-white/75">· kast {Math.round(weather.windGust)} m/s</span>
                )}
              </span>
              <span className="inline-flex items-center gap-1.5">
                {/* Pila peker dit vinden blåser, altså motsatt av retningen den kommer fra */}
                <Navigation
                  className="h-4 w-4"
                  style={{ transform: `rotate(${weather.windFromDirection + 180 - 45}deg)` }}
                  aria-hidden="true"
                />
                Fra {compass(weather.windFromDirection)}
              </span>
            </>
          )}

          {!weather && !failed && <span className="text-white/70">Henter været …</span>}
          {failed && <span className="text-white/70">Været er ikke tilgjengelig akkurat nå</span>}
        </div>

        <div className="flex items-center gap-4 text-xs">
          {/* Bare på mobil og nettbrett. På store skjermer vises webkameraet alltid. */}
          {onToggleWebcam && (
            <button
              type="button"
              onClick={onToggleWebcam}
              aria-expanded={webcamOpen}
              className="lg:hidden inline-flex items-center gap-1 text-white/80 hover:text-white underline-offset-2 hover:underline"
            >
              <Camera className="h-3 w-3" /> Webkamera
            </button>
          )}
          <a
            href={externalLinks.weatherYr}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-white/80 hover:text-white underline-offset-2 hover:underline"
          >
            Yr <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href={externalLinks.weatherWindy}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-white/80 hover:text-white underline-offset-2 hover:underline"
          >
            Windy <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
