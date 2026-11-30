import { useId } from 'react';

import css from './game-plaza.module.css';

/** Casas de la plaza: posición, ancho, alto y colores de fachada y puertas. */
const HOUSES: [number, number, number, string, string][] = [
  [0, 112, 92, '#ffd166', '#1d6fd1'],
  [112, 96, 112, '#f4f1e8', '#17803d'],
  [208, 74, 84, '#ef8354', '#5a3410'],
  [358, 90, 96, '#8ecae6', '#c1121f'],
  [448, 100, 118, '#f7b2ad', '#17803d'],
  [548, 92, 90, '#b7e4a8', '#7b2cbf']
];

const FLAGS = ['#ffbe0b', '#1d6fd1', '#e63946', '#17803d'];

/**
 * La plaza del pueblo: cielo, casas de colores con techo de teja, la iglesia y banderines. Es decorativa
 * (aria-hidden) y se recorta con `slice` apoyada abajo.
 */
export const PlazaBackdrop: React.FC = () => {
  const skyId = `plaza-sky-${useId().replace(/:/g, '')}`;

  return (
    <svg
      className={css.backdrop}
      viewBox="0 0 640 220"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fd0ff" />
          <stop offset="1" stopColor="#fff0cf" />
        </linearGradient>
      </defs>

      <rect width="640" height="220" fill={`url(#${skyId})`} />
      <path d="M0 130 90 70l80 48 90-72 100 82 80-56 110 60 90-44v132H0Z" fill="#7fb59a" />

      {/* Iglesia */}
      <g>
        <path d="M282 200V86h76v114Z" fill="#fffaf0" />
        <path d="M276 88 320 56l44 32Z" fill="#b5502f" />
        <path d="M305 56V34h30v22Z" fill="#fffaf0" />
        <path d="M301 35 320 16l19 19Z" fill="#b5502f" />
        <path d="M320 16V4M314 9h12" stroke="#5a3410" strokeWidth="3" />
        <circle cx="320" cy="112" r="11" fill="#8ecae6" stroke="#5a3410" strokeWidth="3" />
        <path d="M305 200v-40q15-22 30 0v40Z" fill="#7a4a24" />
      </g>

      {HOUSES.map(([x, w, h, wall, door]) => (
        <g key={x}>
          <rect x={x} y={200 - h} width={w} height={h} fill={wall} />
          <path d={`M${x - 5} ${202 - h}l10-18h${w - 10}l10 18Z`} fill="#c25a34" />
          <path d={`M${x + 12} ${216 - h}h20v24h-20ZM${x + w - 32} ${216 - h}h20v24h-20Z`} fill={door} />
          <path d={`M${x + w / 2 - 13} 200v-38h26v38Z`} fill={door} />
        </g>
      ))}

      <path d="M0 8q160 34 320 6t320 4" stroke="#5a3410" strokeWidth="1.5" fill="none" />
      {Array.from({ length: 20 }, (_, i) => {
        const x = i * 33 + 4;
        const y = i < 10 ? 9 + Math.sin((i / 10) * Math.PI) * 17 : 12 - Math.sin(((i - 10) / 10) * Math.PI) * 4;

        return <path key={x} d={`M${x} ${y}h18l-9 17Z`} fill={FLAGS[i % FLAGS.length]} />;
      })}

      <rect y="198" width="640" height="22" fill="#c9a07a" />
      <path d="M0 209h640" stroke="#a97f5b" strokeWidth="2" strokeDasharray="26 8" />
    </svg>
  );
};
