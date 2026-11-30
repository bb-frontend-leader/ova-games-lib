import { Cherry, type Ripeness } from './cosecha-art';

import css from './game-cosecha.module.css';

const SPRIG_LEAVES: [number, number, number][] = [
  [28, 8, 35],
  [46, 44, -15],
  [78, 24, 50],
  [96, 62, 0],
  [128, 40, 55]
];

const SPRIG_BEANS: [number, number, Ripeness][] = [
  [58, 28, 'ripe'],
  [70, 42, 'ripe'],
  [108, 48, 'pinton'],
  [118, 62, 'green'],
  [146, 66, 'ripe']
];

/** Rama de café de una esquina de arriba; la de la derecha es la misma, reflejada. */
const Sprig: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <svg className={css['init-sprig']} data-side={side} viewBox="0 -14 176 108" focusable="false">
    <path d="M-6-4Q70 22 164 68" fill="none" stroke="#5a3415" strokeWidth="7" strokeLinecap="round" />
    {SPRIG_LEAVES.map(([x, y, angle]) => (
      <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${angle})`}>
        <ellipse rx="24" ry="11" fill="#1f6b32" stroke="#123f1e" strokeWidth="1.500" />
        <path d="M-20 0h40" stroke="#57a460" strokeWidth="1.500" />
      </g>
    ))}
    {SPRIG_BEANS.map(([x, y, ripeness]) => (
      <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(0.55)`}>
        <Cherry ripeness={ripeness} />
      </g>
    ))}
  </svg>
);

/** Costal de café. */
const Sack: React.FC = () => (
  <svg className={css['init-sack']} viewBox="0 0 120 110" focusable="false">
    <path
      d="M30 26q-24 28-22 66 2 14 18 14h68q16 0 18-14 2-38-22-66Z"
      fill="#b98a52"
      stroke="#4a2a14"
      strokeWidth="3"
    />
    <path d="M30 26q30 12 60 0l6-18q-36 12-72 0Z" fill="#c99d66" stroke="#4a2a14" strokeWidth="3" />
    <path d="M30 27q30 12 60 0" fill="none" stroke="#7a1f1f" strokeWidth="5" />
    <ellipse cx="60" cy="68" rx="17" ry="24" fill="#4a2a14" />
    <path d="M62 46q-16 20-2 44" fill="none" stroke="#b98a52" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

const BASKET_BEANS: [number, number][] = [
  [32, 44],
  [60, 38],
  [88, 44],
  [46, 50],
  [74, 50]
];

/** Canasto lleno de cerezas. */
const Basket: React.FC = () => (
  <svg className={css['init-basket']} viewBox="0 0 120 100" focusable="false">
    {BASKET_BEANS.map(([x, y]) => (
      <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(0.8)`}>
        <Cherry ripeness="ripe" />
      </g>
    ))}
    <path d="M10 50h100L96 92q-2 6-10 6H34q-8 0-10-6Z" fill="#c98d4a" stroke="#4a2a14" strokeWidth="3" />
    <path d="M16 66h88M21 82h78M36 52v44M60 52v44M84 52v44" fill="none" stroke="#8a5a2b" strokeWidth="2.500" />
    <path d="M6 50h108" stroke="#4a2a14" strokeWidth="9" strokeLinecap="round" />
  </svg>
);

/**
 * Fondo de la pantalla de inicio: cielo y lomas cafeteras con ramas, un costal y un canasto en las esquinas. Es
 * decorativo (aria-hidden); cada adorno se ancla a su esquina para que no se recorte con ninguna proporción.
 */
export const CosechaInitBg: React.FC = () => (
  <div className={css['init-bg']} aria-hidden="true">
    <svg className={css['init-hills']} viewBox="0 0 640 220" preserveAspectRatio="none" focusable="false">
      <path d="M0 80 90 22l90 52 100-64 110 70 90-48 90 44 70-34v178H0Z" fill="#6fa98d" />
      <path d="M0 110q90-50 200-14t200-8q120-44 240 12v120H0Z" fill="#3f8647" />
      <path d="M0 168q130-34 280-4t360-14v70H0Z" fill="#2c6633" />
    </svg>
    <Sprig side="left" />
    <Sprig side="right" />
    <Sack />
    <Basket />
  </div>
);
