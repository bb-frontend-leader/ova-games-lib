/** El paisaje de la carrera: cielo, lomas, público, la pista con sus obstáculos y la meta. Todo es decorativo. */
import { useId } from 'react';

import { finishAt, GROUND, obstacleAt, RUNNER_X } from './lib/layout';

const OBSTACLES: React.ReactNode[] = [
  // Charco
  <g key="puddle">
    <ellipse cx="0" cy="3" rx="28" ry="7" fill="#6fc3e8" />
    <path d="M-14 1q8-4 16 0M4 6q6-3 12 0" fill="none" stroke="#ffffff" />
  </g>,
  // Piedra
  <g key="rock">
    <path d="M-20 4q-4-18 12-22 14-8 22 6 12 6 6 16Z" fill="#9aa5ad" />
    <path d="M-8-10 2-14M6-2l8-3" fill="none" />
  </g>,
  // Gallina
  <g key="hen">
    <path d="M-18-16q-8-16 4-14 4 6 14 5 6-14 16-9 8 6 1 14 2 18-16 19t-19-15Z" fill="#fff4e0" />
    <path d="M12-34q2-9 7-3 6-5 4 5" fill="#e63946" />
    <path d="m23-27 9 3-9 4Z" fill="#ffb703" />
    <path d="M14-27h.1" fill="none" strokeWidth="4" />
    <path d="M-5-1v7M8-1v7" fill="none" stroke="#c97a00" strokeWidth="3" />
  </g>,
  // Tronco
  <g key="log">
    <path d="M-24-16h40v20h-40q-8-10 0-20Z" fill="#9c6b3c" />
    <ellipse cx="16" cy="-6" rx="7" ry="10" fill="#e3bd86" />
    <ellipse cx="16" cy="-6" rx="3" ry="4.500" fill="none" />
  </g>,
  // Balde
  <g key="bucket">
    <path d="M-15-22h30l-4 26h-22Z" fill="#2f6fd6" />
    <path d="M-13-22q13-20 26 0" fill="none" />
    <path d="M-14-13h28" fill="none" stroke="#ffffff" />
  </g>,
  // Ahuyama
  <g key="pumpkin">
    <ellipse cx="0" cy="-10" rx="22" ry="15" fill="#f77f00" />
    <path d="M0-25q-9 14 0 30M0-25q9 14 0 30" fill="none" />
    <path d="M-1-25q0-9 8-10" fill="none" stroke="#2d6a4f" strokeWidth="4" />
  </g>
];

/** Público: posición dentro del grupo y color de la ropa. */
const FANS: [number, string][] = [
  [0, '#ef476f'],
  [26, '#ffd60a'],
  [54, '#2f6fd6'],
  [86, '#06a77d']
];

interface WidthProps {
  /** Ancho que debe cubrir el paisaje al desplazarse. */
  width: number;
}

/** Cielo fijo. */
export const Sky: React.FC = () => {
  const skyId = `cuchara-sky-${useId().replace(/:/g, '')}`;

  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5ec8e5" />
          <stop offset="1" stopColor="#e4fbff" />
        </linearGradient>
      </defs>
      <rect width="560" height="300" fill={`url(#${skyId})`} />
      <circle cx="446" cy="46" r="24" fill="#ffe066" />
    </g>
  );
};

/** Lomas y nubes: se desplazan despacio. */
export const Hills: React.FC<WidthProps> = ({ width }) => (
  <g>
    {Array.from({ length: Math.ceil(width / 260) + 1 }, (_, i) => (
      <g key={i} transform={`translate(${i * 260} 0)`}>
        <path d="M30 62q4-22 30-14 14-22 36-4 24-4 22 18Z" fill="#ffffff" />
        <path d="M-10 210q70-110 140-56t140 56Z" fill="#7cc47f" />
        <path d="M90 214q60-70 120-34t90 34Z" fill="#59a862" />
      </g>
    ))}
  </g>
);

/** Cerca, pasto y gente animando: se desplazan a media marcha. */
export const Crowd: React.FC<WidthProps> = ({ width }) => (
  <g>
    <path d={`M0 208h${width}v26H0Z`} fill="#8bcf6f" />
    {Array.from({ length: Math.ceil(width / 250) + 1 }, (_, i) => (
      <g key={i} transform={`translate(${i * 250 + 20} 0)`}>
        <g data-cheer="">
          {FANS.map(([x, color], j) => (
            <g key={x} stroke="#12343b" strokeWidth="2">
              <path d={`M${x - 13} 224q0-30 13-30t13 30Z`} fill={color} />
              <circle cx={x} cy="187" r="9" fill="#c9885a" />
              {j % 2 === 0 && <path d={`M${x + 11} 202l12-20`} fill="none" strokeLinecap="round" />}
            </g>
          ))}
        </g>
      </g>
    ))}
    <path d={`M0 214h${width}M0 224h${width}`} stroke="#b07a45" strokeWidth="3.500" />
    {Array.from({ length: Math.ceil(width / 62) + 1 }, (_, i) => (
      <rect key={i} x={i * 62} y="204" width="6" height="30" rx="2" fill="#8a5a2b" />
    ))}
  </g>
);

interface TrackProps {
  /** Pasos (afirmaciones) de la carrera. */
  steps: number;
  /** Ya se cruzó la cinta. */
  crossed: boolean;
  /** Letrero de la meta. */
  sign: string;
}

/** La pista: salida, un obstáculo por paso y la meta. Avanza a la par de quien corre. */
export const Track: React.FC<TrackProps> = ({ steps, crossed, sign }) => {
  const finish = finishAt(steps);
  const width = finish + 600;

  return (
    <g>
      <path d={`M-40 232H${width}v68H-40Z`} fill="#e3b673" />
      <path d={`M-40 234H${width}M-40 288H${width}`} stroke="#ffffff" strokeWidth="3" strokeDasharray="18 12" />
      {Array.from({ length: Math.ceil(width / 90) }, (_, i) => (
        <path key={i} d={`M${i * 90} ${i % 2 ? 250 : 276}h22`} stroke="#c8955a" strokeWidth="4" strokeLinecap="round" />
      ))}

      {/* Salida */}
      <g stroke="#12343b" strokeWidth="2.500" strokeLinejoin="round">
        <path d={`M${RUNNER_X - 74} ${GROUND + 8}v-86`} fill="none" />
        <path d={`M${RUNNER_X - 74} ${GROUND - 78}l-34 11 34 12Z`} fill="#ffd60a" />
      </g>

      {Array.from({ length: steps }, (_, i) => (
        <g
          key={i}
          transform={`translate(${obstacleAt(i)} ${GROUND + 6})`}
          stroke="#12343b"
          strokeWidth="2.500"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {OBSTACLES[i % OBSTACLES.length]}
        </g>
      ))}

      {/* Meta */}
      {Array.from({ length: 11 }, (_, i) => (
        <rect key={i} x={finish + 30 + (i % 2) * 9} y={234 + i * 6} width="9" height="6" fill="#12343b" />
      ))}
      <g stroke="#12343b" strokeWidth="2.500" strokeLinejoin="round">
        <path d={`M${finish} ${GROUND + 14}V84M${finish + 76} ${GROUND + 14}V84`} fill="none" strokeWidth="6" />
        <rect x={finish - 8} y="62" width="92" height="30" rx="6" fill="#ef476f" />
        <text x={finish + 38} y="83" textAnchor="middle" fontSize="18" fontWeight="900" fill="#ffffff" stroke="none">
          {sign}
        </text>
        {crossed ? (
          <path
            d={`M${finish} ${GROUND - 54}q14 10 8 36M${finish + 76} ${GROUND - 54}q-14 10-8 36`}
            fill="none"
            stroke="#ffd60a"
            strokeWidth="6"
          />
        ) : (
          <path d={`M${finish} ${GROUND - 54}q38 12 76 0`} fill="none" stroke="#ffd60a" strokeWidth="7" />
        )}
      </g>
    </g>
  );
};
