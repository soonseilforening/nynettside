// Dekorativ illustrasjon av årshjulet: tolv måneder i en ring, farget etter
// årstid, med en seilbåt i midten. Ren SVG, ingen bilder eller avhengigheter.

const CX = 160;
const CY = 160;
const R_OUTER = 150;
const R_INNER = 100;
const R_LABEL = 125;

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

// Årstidsfarger: vinter mørk, sommer lys. Alle er nyanser av profilfargen #0C1C8C.
const SEASON_COLORS = [
  '#0C1C8C', '#0C1C8C', // jan, feb (vinter)
  '#2B3FB0', '#2B3FB0', '#2B3FB0', // mar–mai (vår)
  '#4F6BD8', '#4F6BD8', '#4F6BD8', // jun–aug (sommer)
  '#2B3FB0', '#2B3FB0', '#2B3FB0', // sep–nov (høst)
  '#0C1C8C', // des (vinter)
];

// Måneder som får en rød prikk – illustrerer at det skjer noe (regatta, kurs, dugnad).
const HIGHLIGHT_MONTHS = [3, 4, 5, 7, 8];

function polar(r: number, angleDeg: number) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
}

function segmentPath(index: number) {
  const gap = 1.2;
  const start = index * 30 + gap;
  const end = (index + 1) * 30 - gap;
  const o1 = polar(R_OUTER, start);
  const o2 = polar(R_OUTER, end);
  const i1 = polar(R_INNER, end);
  const i2 = polar(R_INNER, start);
  return [
    `M ${o1.x} ${o1.y}`,
    `A ${R_OUTER} ${R_OUTER} 0 0 1 ${o2.x} ${o2.y}`,
    `L ${i1.x} ${i1.y}`,
    `A ${R_INNER} ${R_INNER} 0 0 0 ${i2.x} ${i2.y}`,
    'Z',
  ].join(' ');
}

export default function AnnualWheelIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 320"
      className={className}
      role="img"
      aria-label="Årshjul med tolv måneder og en seilbåt i midten"
    >
      {/* Månedsringen */}
      {MONTHS.map((label, i) => {
        const mid = polar(R_LABEL, i * 30 + 15);
        return (
          <g key={i}>
            <path d={segmentPath(i)} fill={SEASON_COLORS[i]} />
            <text
              x={mid.x}
              y={mid.y}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#ffffff"
              fontFamily="Sora, system-ui, sans-serif"
              fontSize="15"
              fontWeight="600"
            >
              {label}
            </text>
          </g>
        );
      })}

      {/* Prikker for aktiviteter */}
      {HIGHLIGHT_MONTHS.map((i) => {
        const p = polar(R_OUTER + 0.5, i * 30 + 15);
        return <circle key={i} cx={p.x} cy={p.y} r="5" fill="#dc2626" stroke="#ffffff" strokeWidth="2" />;
      })}

      {/* Midten: sjø og himmel */}
      <circle cx={CX} cy={CY} r={R_INNER - 8} fill="#eef9ff" />
      <clipPath id="wheel-center">
        <circle cx={CX} cy={CY} r={R_INNER - 8} />
      </clipPath>
      <g clipPath="url(#wheel-center)">
        {/* Sol */}
        <circle cx="198" cy="112" r="13" fill="#fde68a" />
        {/* Sjø */}
        <rect x="60" y="192" width="200" height="70" fill="#b3e7ff" />
        <path
          d="M60 192 q 12 -6 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0"
          fill="none"
          stroke="#6fd3ff"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M72 212 q 10 -5 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.8"
        />
      </g>

      {/* Seilbåt */}
      <g>
        {/* Mast */}
        <line x1="158" y1="98" x2="158" y2="186" stroke="#0C1C8C" strokeWidth="3" strokeLinecap="round" />
        {/* Storseil */}
        <path d="M161 102 L161 180 L204 180 Z" fill="#ffffff" stroke="#0C1C8C" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Fokk */}
        <path d="M155 108 L155 180 L120 180 Z" fill="#ffffff" stroke="#0C1C8C" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Stripe i storseilet */}
        <line x1="161" y1="150" x2="187" y2="150" stroke="#dc2626" strokeWidth="3" />
        {/* Vimpel */}
        <path d="M158 98 L170 101 L158 104 Z" fill="#dc2626" />
        {/* Skrog */}
        <path d="M112 186 L208 186 L196 202 L124 202 Z" fill="#0C1C8C" />
      </g>
    </svg>
  );
}
