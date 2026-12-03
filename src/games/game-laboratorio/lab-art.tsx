import { DOSE_COLOR, INK, liquid } from './lib/shapes';

import type { Dose } from './types/types';

const DOSES: Dose[] = [5, 10, 20];

/**
 * Los líquidos de las pipetas: cada uno con su color y, además, con su trama, para que no se distingan solo por el
 * color (puntos, rayas o cuadrícula).
 */
export const LiquidDefs = ({ uid }: { uid: string }) => (
  <>
    {DOSES.map((dose) => (
      <linearGradient key={dose} id={`${uid}-liq${dose}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={DOSE_COLOR[dose]} />
        <stop offset="1" stopColor={DOSE_COLOR[dose]} stopOpacity=".78" />
      </linearGradient>
    ))}

    <pattern id={`${uid}-pat5`} width="9" height="9" patternUnits="userSpaceOnUse">
      <circle cx="4.500" cy="4.500" r="1.700" fill={INK} fillOpacity=".55" />
    </pattern>
    <pattern id={`${uid}-pat10`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="3" height="8" fill={INK} fillOpacity=".5" />
    </pattern>
    <pattern id={`${uid}-pat20`} width="10" height="10" patternUnits="userSpaceOnUse">
      <path d="M0 5H10M5 0V10" stroke={INK} strokeOpacity=".5" strokeWidth="2" />
    </pattern>
  </>
);

/** Una muestra pequeña del líquido de una pipeta, para los botones. */
export const Swatch = ({ dose, uid }: { dose: Dose; uid: string }) => {
  const { fill, pattern } = liquid(uid, dose);

  return (
    <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true" focusable="false">
      <defs>
        <LiquidDefs uid={uid} />
      </defs>
      <path
        d="M13 3H27V9L33 33Q34 37 30 37H10Q6 37 7 33L13 9Z"
        fill={INK}
        fillOpacity=".35"
        stroke="currentColor"
        strokeWidth="2.500"
        strokeLinejoin="round"
      />
      <path d="M10.500 20H29.500L33 33Q34 37 30 37H10Q6 37 7 33Z" fill={fill} />
      <path d="M10.500 20H29.500L33 33Q34 37 30 37H10Q6 37 7 33Z" fill={pattern} />
      <path
        d="M13 3H27V9L33 33Q34 37 30 37H10Q6 37 7 33L13 9Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.500"
        strokeLinejoin="round"
      />
    </svg>
  );
};
