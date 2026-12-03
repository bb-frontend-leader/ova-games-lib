/** Los dibujos de la red, centrados en (0, 0) sobre un cuadro de 100. Los colores van en atributos. */
import { KIND_COLORS } from './lib/constant';

import type { Enemy, Kind } from './types/types';

const INK = '#04211d';

/** La torre de cada defensa: una base redonda y encima su símbolo. */
export const Guard = ({ kind }: { kind: Kind }) => (
  <>
    <circle r="36" fill={INK} stroke={KIND_COLORS[kind]} strokeWidth="6" />
    {kind === 'firewall' && (
      <g fill={KIND_COLORS.firewall} stroke={INK} strokeWidth="2.500">
        {/* Un muro de ladrillos */}
        {[
          [-22, -17, 21],
          [1, -17, 21],
          [-22, -5, 10],
          [-9, -5, 18],
          [12, -5, 10],
          [-22, 7, 21],
          [1, 7, 21]
        ].map(([x, y, width]) => (
          <rect key={`${x}${y}`} x={x} y={y} width={width} height="11" rx="2" />
        ))}
      </g>
    )}
    {kind === 'antivirus' && (
      <>
        <path
          d="M0-24L20-16V0C20 13 11 21 0 25C-11 21-20 13-20 0V-16Z"
          fill={KIND_COLORS.antivirus}
          stroke={INK}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M-9 0l6 7 12-14" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      </>
    )}
    {kind === 'filter' && (
      <>
        <rect x="-22" y="-15" width="44" height="30" rx="4" fill={KIND_COLORS.filter} stroke={INK} strokeWidth="3" />
        <path d="M-20-12L0 4L20-12" fill="none" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      </>
    )}
  </>
);

/** El distintivo de las reforzadas. */
export const Boost = () => (
  <g transform="translate(25 -27)">
    <circle r="15" fill="#7cf5c8" stroke={INK} strokeWidth="3.500" />
    <path d="M0-8V8M-8 0H8" stroke={INK} strokeWidth="5" strokeLinecap="round" />
  </g>
);

export const Intrude = ({ enemy }: { enemy: Enemy }) => (
  <>
    {enemy === 'bug' && (
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <path
          d="M0-34L7-22L23-25L20-10L34 0L20 10L23 25L7 22L0 34L-7 22L-23 25L-20 10L-34 0L-20-10L-23-25L-7-22Z"
          fill="#ff5da2"
        />
        <circle cx="-8" cy="-4" r="5" fill="#ffffff" />
        <circle cx="8" cy="-4" r="5" fill="#ffffff" />
        <path d="M-9 11q9-6 18 0" fill="none" strokeLinecap="round" />
      </g>
    )}
    {enemy === 'worm' && (
      <g stroke={INK} strokeWidth="3">
        <circle cx="-22" cy="8" r="10" fill="#9be034" />
        <circle cx="-8" cy="0" r="13" fill="#b7f34a" />
        <circle cx="13" cy="-2" r="17" fill="#cdfa72" />
        <circle cx="12" cy="-7" r="3.500" fill={INK} />
        <circle cx="23" cy="-6" r="3.500" fill={INK} />
        <path d="M8 5q8 6 15 0" fill="none" strokeLinecap="round" />
      </g>
    )}
    {enemy === 'trojan' && (
      <g stroke={INK} strokeWidth="3.500" strokeLinejoin="round">
        {/* Un caballo de madera con ruedas */}
        <path d="M-28 20V2H4L8-22L16-34L19-24L34-14L29-5L18-9L18 20Z" fill="#b79cff" />
        <circle cx="18" cy="-19" r="3" fill={INK} />
        <path d="M-28 4L-37 14" fill="none" strokeLinecap="round" />
        <circle cx="-19" cy="25" r="8" fill="#ffffff" />
        <circle cx="10" cy="25" r="8" fill="#ffffff" />
      </g>
    )}
  </>
);

/** El servidor que hay que proteger: tres equipos apilados. */
export const Server = () => (
  <g stroke={INK} strokeWidth="3">
    {[-34, -11, 12].map((y) => (
      <g key={y}>
        <rect x="-32" y={y} width="64" height="21" rx="4" fill="#e8f7ff" />
        <circle cx="-20" cy={y + 10.5} r="4" fill="#12b886" />
        <path d={`M-6 ${y + 10.5}H22`} strokeWidth="4" strokeLinecap="round" />
      </g>
    ))}
  </g>
);

/** La nube de internet, por donde entran. */
export const Cloud = () => (
  <path
    d="M-24 20a17 17 0 0 1-2-34a24 24 0 0 1 45-6a20 20 0 0 1 6 40z"
    fill="#c9e8ff"
    stroke={INK}
    strokeWidth="3.500"
    strokeLinejoin="round"
  />
);

/** Cualquiera de los dibujos en su propio cuadro, para botones y listas. */
export const Art = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <svg className={className} viewBox="-43 -45 86 88" aria-hidden="true" focusable="false">
    {children}
  </svg>
);
