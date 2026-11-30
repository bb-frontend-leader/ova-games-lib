/** La plaza del pueblo en fiestas: cielo, casas, banderines, público, la pista de pasto y la meta. Todo es decorativo. */
import { useId } from 'react';

import { FINISH_X, HORIZON, START_X, type Track } from './lib/layout';

const FLAG_COLORS = ['#ffd60a', '#ef233c', '#3a86ff', '#06a77d', '#ff7b00'];
const HOUSES = [
  { x: 8, w: 74, wall: '#fff3d6', door: '#3a86ff' },
  { x: 92, w: 62, wall: '#ffd1c9', door: '#06a77d' },
  { x: 164, w: 88, wall: '#d9f0ff', door: '#ef233c' },
  { x: 262, w: 66, wall: '#e8ffd9', door: '#8338ec' },
  { x: 338, w: 80, wall: '#fff3d6', door: '#ff7b00' },
  { x: 428, w: 58, wall: '#f1e0ff', door: '#3a86ff' },
  { x: 496, w: 70, wall: '#ffd1c9', door: '#06a77d' }
];

/** Una guirnalda de banderines que cuelga entre dos puntos. */
export const Bunting: React.FC<{ y: number; width?: number }> = ({ y, width = 560 }) => (
  <g>
    <path d={`M-6 ${y}Q${width / 2} ${y + 34} ${width + 6} ${y}`} fill="none" stroke="#2d1328" strokeWidth="1.500" />
    {Array.from({ length: 19 }, (_, i) => {
      const t = (i + 0.5) / 19;
      const x = -6 + t * (width + 12);

      return (
        <path
          key={i}
          d={`M${x - 8} ${y + 68 * t * (1 - t)}h16l-8 17Z`}
          fill={FLAG_COLORS[i % FLAG_COLORS.length]}
          stroke="#2d1328"
          strokeWidth="1.200"
          strokeLinejoin="round"
        />
      );
    })}
  </g>
);

export const Town: React.FC = () => {
  const skyId = `costal-sky-${useId().replace(/:/g, '')}`;

  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6cc5f5" />
          <stop offset="1" stopColor="#ffe8c2" />
        </linearGradient>
      </defs>
      <rect width="560" height="140" fill={`url(#${skyId})`} />
      <path d="M-10 112q80-70 170-28t150-14q110-40 260 22v50H-10Z" fill="#79b86a" />

      <g stroke="#2d1328" strokeWidth="2" strokeLinejoin="round">
        {HOUSES.map(({ x, w, wall, door }, i) => {
          const top = i % 2 ? 78 : 86;

          return (
            <g key={x}>
              <rect x={x} y={top} width={w} height={132 - top} fill={wall} />
              <path d={`M${x - 6} ${top}l10-16h${w - 8}l10 16Z`} fill="#c2501f" />
              <rect x={x + w / 2 - 8} y="108" width="16" height="24" fill={door} />
              <rect x={x + 8} y={top + 10} width="13" height="13" fill={door} />
              <rect x={x + w - 21} y={top + 10} width="13" height="13" fill={door} />
            </g>
          );
        })}
      </g>

      <Bunting y={18} />
    </g>
  );
};

/** La gente en la orilla: salta cuando alguien cruza la meta. */
export const Crowd: React.FC = () => (
  <g stroke="#2d1328" strokeWidth="1.800">
    {Array.from({ length: 19 }, (_, i) => (
      <g key={i} transform={`translate(${10 + i * 30} ${i % 3 === 1 ? 24 : 21}) scale(0.72)`}>
        <g data-fan="">
          <path d="M-12 144q0-26 12-26t12 26Z" fill={FLAG_COLORS[(i * 2) % FLAG_COLORS.length]} />
          <circle cy="112" r="8" fill={i % 4 === 2 ? '#8d5a3b' : '#c9885a'} />
          {i % 3 === 0 && <path d="m9 126 11-17" fill="none" strokeLinecap="round" />}
        </g>
      </g>
    ))}
  </g>
);

/** Franjas de la meta: dos columnas a cuadros que siguen la inclinación de los carriles. */
const checkers = ({ height, slanted }: Track) =>
  Array.from({ length: Math.ceil((height - HORIZON) / 10) }, (_, i) => {
    const top = HORIZON + i * 10;
    const [a, b] = [slanted(FINISH_X, top), slanted(FINISH_X, top + 10)];

    return [-9, 0].map((from, column) => ({
      key: `${i}-${column}`,
      d: `M${a + from} ${top}h9L${b + from + 9} ${top + 10}h-9Z`,
      fill: (i + column) % 2 ? '#2d1328' : '#ffffff'
    }));
  }).flat();

/** Pasto con las rayas de los carriles, la salida y la meta. */
export const Field: React.FC<{ track: Track; sign: string }> = ({ track, sign }) => {
  const { height, lanes, slanted } = track;
  const post = slanted(FINISH_X, HORIZON);
  // Las rayas pasan un poco por debajo de los pies de los carriles de atrás
  const [first, second] = [lanes[0].y + 12, lanes[1].y + 14];
  const bottom = height - 2;

  return (
    <g>
      <rect y={HORIZON} width="560" height={height - HORIZON} fill="#6fbf4b" />
      <path d={`M0 ${first}h560V${second}H0Z`} fill="#63b141" />
      <path
        d={`M0 ${HORIZON + 2}h560M0 ${first}h560M0 ${second}h560M0 ${bottom}h560`}
        stroke="#ffffff"
        strokeWidth="3"
      />
      <path
        d={`M${slanted(START_X - 30, HORIZON)} ${HORIZON}L${slanted(START_X - 30, height)} ${height}`}
        stroke="#ffffff"
        strokeWidth="5"
      />

      {checkers(track).map(({ key, d, fill }) => (
        <path key={key} d={d} fill={fill} />
      ))}
      <g stroke="#2d1328" strokeWidth="2.500" strokeLinejoin="round">
        <path d={`M${post} ${HORIZON}V66`} fill="none" strokeWidth="6" />
        <rect x={post - 38} y="48" width="76" height="27" rx="6" fill="#ffd60a" />
        <text x={post} y="68" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2d1328" stroke="none">
          {sign}
        </text>
      </g>
    </g>
  );
};
