/** Las piezas del patio: las canicas, la tiradora, la mano y quien juega. Todo es decorativo. */
import { COLORS } from './lib/constant';
import { RADIUS } from './lib/physics';

import type { Color, Mood } from './types/types';

const INK = '#33150b';
const SKIN = '#c98a5c';

const ALL = Object.keys(COLORS) as Color[];

/** Los degradados de vidrio. `id` evita choques entre varios dibujos en la misma página. */
export const MarbleDefs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    {ALL.map((color) => {
      const [light, middle, dark] = COLORS[color];

      return (
        <radialGradient key={color} id={`${id}-${color}`} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor={light} />
          <stop offset="0.5" stopColor={middle} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
      );
    })}
    <radialGradient id={`${id}-shooter`} cx="0.35" cy="0.3" r="0.75">
      <stop offset="0" stopColor="#ffffff" />
      <stop offset="0.6" stopColor="#e4eef2" />
      <stop offset="1" stopColor="#7f96a3" />
    </radialGradient>
  </defs>
);

/** Una canica centrada en su origen. La dorada lleva estrella. */
export const MarbleShape: React.FC<{ id: string; color: Color; radius?: number }> = ({
  id,
  color,
  radius = RADIUS.marble
}) => (
  <g>
    <ellipse cx="3" cy={radius * 0.45} rx={radius} ry={radius * 0.75} fill={INK} opacity="0.25" />
    <circle r={radius} fill={`url(#${id}-${color})`} stroke={INK} strokeWidth="1.500" />
    {color === 'gold' ? (
      <path d="m0-7 2 4.500 5 .500-3.800 3.300 1.200 5L0 3.800l-4.400 2.500 1.200-5L-7-2l5-.500Z" fill="#fffbe6" />
    ) : (
      <path
        d={`M${-radius * 0.7} ${radius * 0.25}Q0 ${-radius * 0.55} ${radius * 0.75} ${radius * 0.1}`}
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.500"
        strokeLinecap="round"
        opacity="0.75"
      />
    )}
    <circle cx={-radius * 0.35} cy={-radius * 0.4} r={radius * 0.18} fill="#ffffff" />
  </g>
);

/** La tiradora (o el bolón), con vetas rojas y azules. */
export const ShooterShape: React.FC<{ id: string; big?: boolean }> = ({ id, big }) => {
  const r = big ? RADIUS.big : RADIUS.shooter;

  return (
    <g>
      <ellipse cx="3" cy={r * 0.45} rx={r} ry={r * 0.75} fill={INK} opacity="0.25" />
      <circle r={r} fill={`url(#${id}-shooter)`} stroke={big ? '#9a6a00' : INK} strokeWidth={big ? 3 : 1.5} />
      <path
        d={`M${-r * 0.8} ${-r * 0.1}Q0 ${r * 0.8} ${r * 0.8} ${-r * 0.2}`}
        fill="none"
        stroke="#e0393e"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d={`M${-r * 0.55} ${r * 0.5}Q${r * 0.1} ${-r * 0.2} ${r * 0.5} ${-r * 0.65}`}
        fill="none"
        stroke="#2f6fd6"
        strokeWidth="2.500"
        strokeLinecap="round"
      />
      <circle cx={-r * 0.35} cy={-r * 0.42} r={r * 0.17} fill="#ffffff" />
    </g>
  );
};

/** La mano que tira, vista desde arriba. El origen es la tiradora y el tiro va hacia arriba. */
export const Hand: React.FC = () => (
  <g data-hand="" strokeLinejoin="round" strokeLinecap="round">
    {/* Manga */}
    <path d="M-30 78 -24 46h40l12 32Z" fill="#2f6fd6" stroke={INK} strokeWidth="2.500" />
    {/* Palma y dedos recogidos */}
    <path
      d="M-24 48q-8-16-2-28q4-6 9 0q-1-9 6-9t8 8q2-7 8-5t5 11q8-1 9 8q1 12-9 23Z"
      fill={SKIN}
      stroke={INK}
      strokeWidth="2.500"
    />
    <path d="M-17 21q1 8 4 12M-3 19q0 8 1 12M10 22q-2 6-2 10" fill="none" stroke={INK} strokeWidth="1.500" />
    {/* El pulgar, que dispara */}
    <g data-thumb="">
      <path d="M-22 40q4-14 16-20q8-3 9 3q1 5-6 8q-8 5-9 14Z" fill="#d99b6c" stroke={INK} strokeWidth="2.200" />
    </g>
  </g>
);

const MOUTHS: Record<Mood, string> = {
  idle: 'M-7 9q7 5 14 0',
  focus: 'M-5 11h10',
  cheer: 'M-9 7q9 14 18 0Z',
  sad: 'M-7 13q7-7 14 0'
};

/** La cara de quien juega, con gorra; cambia según cómo va el tiro. */
export const Player: React.FC<{ mood: Mood }> = ({ mood }) => (
  <g data-mood={mood}>
    <path d="M-30 46q2-24 30-24t30 24Z" fill="#f5bd16" stroke={INK} strokeWidth="2.500" />
    <circle r="25" fill={SKIN} stroke={INK} strokeWidth="2.500" />
    <path d="M-25-4q0-27 25-27t25 27q-12-12-25-9t-25 9Z" fill="#e0393e" stroke={INK} strokeWidth="2.500" />
    <path d="M12-13q22-4 24 8q-12 2-22-2Z" fill="#b3262b" stroke={INK} strokeWidth="2" />
    {mood === 'cheer' ? (
      <path d="M-13 0q4-6 8 0M5 0q4-6 8 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    ) : (
      <path d="M-9 0h.100M9 0h.100" stroke={INK} strokeWidth="5.500" strokeLinecap="round" />
    )}
    <path
      d={MOUTHS[mood]}
      fill={mood === 'cheer' ? '#7a1f2b' : 'none'}
      stroke={INK}
      strokeWidth="2.500"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

/** Un número entre 0 y 1 que siempre es el mismo para cada semilla. */
const noise = (seed: number) => {
  const value = Math.sin(seed * 12.9898) * 43758.5453;

  return value - Math.floor(value);
};

/** Piedritas y granos del suelo: siempre en el mismo sitio. */
const SPECKS = Array.from({ length: 150 }, (_, i) => ({
  x: Math.round(noise(i + 1) * 600),
  y: Math.round(noise(i + 401) * 400),
  r: 0.8 + (i % 5) * 0.45
}));

/** El patio de tierra con el ruedo trazado. */
export const Ground: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <g>
    <path d="M-10-10h620v420H-10Z" fill="#e5bd7f" />
    <ellipse cx="170" cy="90" rx="150" ry="80" fill="#eccb93" />
    <ellipse cx="450" cy="300" rx="170" ry="100" fill="#dbaf70" />
    {SPECKS.map((speck, i) => (
      <circle key={i} cx={speck.x} cy={speck.y} r={speck.r} fill={i % 3 ? '#a8743d' : '#fbe6bd'} opacity="0.7" />
    ))}
    {/* Matas de pasto en las orillas */}
    {[
      [128, 44],
      [468, 70],
      [478, 366],
      [60, 250],
      [548, 210]
    ].map(([x, y]) => (
      <path
        key={`${x}-${y}`}
        d={`M${x - 16} ${y + 8}q2-14 8-18q0 8 5 12q0-14 7-20q0 12 3 19q3-8 10-12q-4 9-3 19Z`}
        fill="#4f9a3c"
        stroke="#2c6020"
        strokeWidth="1.500"
        strokeLinejoin="round"
      />
    ))}
    {/* El ruedo, marcado con un palo */}
    <circle cx={cx} cy={cy} r={r} fill="#f3d7a4" opacity="0.65" />
    <circle cx={cx} cy={cy + 2} r={r} fill="none" stroke="#fff0cc" strokeWidth="5" />
    <circle cx={cx} cy={cy} r={r} fill="none" stroke="#7a4318" strokeWidth="4" strokeLinejoin="round" />
  </g>
);
