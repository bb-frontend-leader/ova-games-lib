import { useId } from 'react';

import { Cardon, House, Tower } from './wind-pieces';

const WIDTH = 480;
const HEIGHT = 300;
/** Más aerogeneradores no caben: se dibujan estos. */
const SHOWN = 30;

export interface Mill {
  power: number;
  big: boolean;
}

/** Las filas, de atrás hacia adelante: altura, tamaño y corrimiento (para que no queden unos tras otros). */
const ROWS = {
  back: { y: 206, size: 1, shift: 0.25 },
  middle: { y: 230, size: 1.25, shift: 0.75 },
  front: { y: 260, size: 1.55, shift: 0.5 }
};

/** Los reparte en una, dos o tres filas sin que se monten sobre el pueblo; mientras más sean, más pequeños. */
const place = (mills: Mill[]) => {
  const shown = mills.slice(0, SHOWN);
  const rows =
    shown.length > 16
      ? [ROWS.back, ROWS.middle, ROWS.front]
      : shown.length > 6
        ? [ROWS.back, ROWS.front]
        : [ROWS.front];
  const perRow = Math.ceil(shown.length / rows.length);

  return shown.map((mill, i) => {
    const row = rows[Math.floor(i / perRow)];
    const step = 320 / perRow;
    const fit = Math.min(1, Math.max(0.55, step / (34 * row.size)));
    // Los que producen más se ven un poco más grandes
    const size = row.size * fit * (0.82 + Math.min(8, mill.power) * 0.035);

    return { ...mill, x: 22 + step * ((i % perRow) + row.shift), y: row.y, size };
  });
};

const WINDOWS: [number, number][] = [
  [384, 244],
  [398, 244],
  [420, 238],
  [420, 252],
  [434, 238],
  [434, 252],
  [455, 246],
  [466, 246]
];

/** El parque entero al atardecer, con la energía que viaja hasta el pueblo. */
export const Panorama = ({ mills, className, label }: { mills: Mill[]; className?: string; label: string }) => {
  const id = useId();

  return (
    <svg className={className} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} data-panorama="" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d2a78" />
          <stop offset="0.55" stopColor="#c2487f" />
          <stop offset="1" stopColor="#ffb457" />
        </linearGradient>
      </defs>

      <rect x="-900" y="-600" width="2300" height="768" fill={`url(#${id}-sky)`} />
      <circle cx="150" cy="168" r="34" fill="#ffe27a" />
      <rect x="-900" y="168" width="2300" height="24" fill="#1d6f86" />
      <path d="M60 176h44M130 182h60M210 175h30" stroke="#ffd98a" strokeWidth="2" strokeLinecap="round" />
      <path d="M-900 192C-100 178 80 204 220 190S420 182 520 192S900 188 1400 192V900H-900Z" fill="#c4803f" />
      <path d="M-900 236C-200 220 90 250 260 232S440 244 700 232S1100 240 1400 236V900H-900Z" fill="#9d5c2c" />

      {place(mills).map(({ x, y, size, big }, i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${size})`}>
          <g data-mill="">
            <Tower big={big} angle={(i * 47) % 120} />
          </g>
        </g>
      ))}

      {[16, 238, 352].map((x, i) => (
        <g key={x} transform={`translate(${x} ${286 - i * 4}) scale(0.9)`}>
          <Cardon />
        </g>
      ))}

      {/* La línea que lleva la energía al pueblo */}
      <path d="M10 274Q190 286 372 262" fill="none" stroke="#2b1640" strokeWidth="2.500" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} data-pulse="" r="4" cx="372" cy="262" fill="#fff3a6" stroke="#8a5a00" />
      ))}

      <g data-town="" transform="translate(-5 0)">
        {[
          [392, 262, 1.7],
          [428, 264, 2.1],
          [461, 262, 1.5]
        ].map(([x, y, size]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
            <House />
          </g>
        ))}
        {WINDOWS.map(([x, y]) => (
          <rect key={`${x}-${y}`} data-window="" x={x - 3} y={y} width="7" height="7" rx="1" fill="#ffe27a" />
        ))}
        <text x="428" y="287" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff6e0">
          {label}
        </text>
      </g>
    </svg>
  );
};
