import { useId } from 'react';

import { Cherry, type Ripeness } from './cosecha-art';

/** Cafetos de las lomas: posición y tamaño. */
const BUSHES: [number, number, number][] = [
  [40, 170, 0.7],
  [104, 158, 0.6],
  [170, 176, 0.75],
  [470, 168, 0.75],
  [536, 154, 0.6],
  [602, 172, 0.7],
  [70, 212, 1],
  [150, 224, 0.9],
  [496, 218, 1],
  [580, 226, 0.95]
];

const LEAVES: [number, number, number][] = [
  [178, 36, -35],
  [214, 58, 25],
  [252, 34, -20],
  [286, 54, 40],
  [356, 30, -30],
  [392, 52, 25],
  [430, 26, -45],
  [462, 46, 20]
];

/** Cerezas que se quedan en la rama: adorno, no dicen nada de la afirmación. */
const BUNCH: [number, number, Ripeness][] = [
  [196, 48, 'ripe'],
  [212, 40, 'green'],
  [408, 40, 'pinton'],
  [424, 50, 'ripe'],
  [440, 38, 'green']
];

/** La finca: cielo, montañas, cafetos, la tierra y la rama de la que cuelga el grano. */
export const Farm: React.FC = () => {
  const skyId = `cosecha-sky-${useId().replace(/:/g, '')}`;

  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fc4f0" />
          <stop offset="1" stopColor="#ffe9c2" />
        </linearGradient>
      </defs>

      <rect width="640" height="280" fill={`url(#${skyId})`} />
      <circle cx="164" cy="82" r="24" fill="#ffd23f" />
      <path d="M0 150 80 92l84 50 96-70 100 76 90-58 100 52 90-46v184H0Z" fill="#7fb59a" />
      <path d="M0 180q90-56 190-18t200-6q110-48 250 14v110H0Z" fill="#4f9a52" />
      <path d="M0 216q130-40 280-6t360-12v82H0Z" fill="#3a7d3c" />

      {BUSHES.map(([x, y, s]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}>
          <ellipse cy="-12" rx="30" ry="22" fill="#1f5c2e" />
          <ellipse cx="-12" cy="-20" rx="14" ry="10" fill="#2f7a3c" />
          <path d="M-12-6h.1M4-18h.1M16-4h.1" stroke="#c3162f" strokeWidth="7" strokeLinecap="round" />
        </g>
      ))}

      <path d="M0 244q160-14 320-4t320-6v46H0Z" fill="#8a5630" />
      <path d="M0 262h640" stroke="#6d4122" strokeWidth="3" strokeDasharray="30 14" />

      {/* La rama */}
      <path d="M140 18q84 42 180 24t184-18" fill="none" stroke="#5a3415" strokeWidth="9" strokeLinecap="round" />
      <path d="M320 42v6" stroke="#5a3415" strokeWidth="4" strokeLinecap="round" />
      {LEAVES.map(([x, y, angle]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${angle})`}>
          <ellipse rx="24" ry="11" fill="#1f6b32" stroke="#123f1e" strokeWidth="1.500" />
          <path d="M-20 0h40" stroke="#57a460" strokeWidth="1.500" />
        </g>
      ))}
      {BUNCH.map(([x, y, ripeness]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(0.45)`}>
          <Cherry ripeness={ripeness} />
        </g>
      ))}
    </g>
  );
};
