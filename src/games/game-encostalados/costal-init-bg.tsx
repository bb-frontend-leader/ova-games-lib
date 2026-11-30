import { Bunting } from './costal-world';

import css from './game-encostalados.module.css';

/** Una pila de costales de fique. */
const Sacks: React.FC<{ className: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 100 80" focusable="false">
    <g stroke="#2d1328" strokeWidth="2.500" strokeLinejoin="round">
      <path d="M8 76Q2 48 14 34l-4-10q14 6 28 0l-4 10q14 18 8 42Z" fill="#cf9f5c" />
      <path d="M52 76q-8-24 6-40l-5-11q16 7 32 0l-5 11q16 18 10 40Z" fill="#b8873f" />
      <path d="M14 34q10 4 20 0M58 36q11 4 22 0" fill="none" />
      <path d="M13 56q14 5 26 0M57 58q16 5 30 0" fill="none" stroke="#8a6128" strokeWidth="1.500" />
    </g>
  </svg>
);

/**
 * Fondo de la pantalla de inicio: cielo de fiesta, banderines, la pradera con sus carriles y costales en las esquinas.
 * Es decorativo (aria-hidden); cada adorno se ancla a su borde para que no se recorte con ninguna proporción.
 */
export const CostalInitBg: React.FC = () => (
  <div className={css['init-bg']} aria-hidden="true">
    <svg className={css['init-field']} viewBox="0 0 640 160" preserveAspectRatio="none" focusable="false">
      <path d="M0 56q130-60 260-16t210-10q100-26 170 20v110H0Z" fill="#79b86a" />
      <path d="M0 84h640v76H0Z" fill="#6fbf4b" />
      <path d="M0 96h640M0 126h640M0 154h640" stroke="#ffffff" strokeWidth="3" />
    </svg>
    <svg className={css['init-bunting']} viewBox="0 0 560 64" preserveAspectRatio="xMidYMin slice" focusable="false">
      <Bunting y={6} />
    </svg>
    <Sacks className={css['init-sacks']} />
    <Sacks className={`${css['init-sacks']} ${css['init-sacks-right']}`} />
  </div>
);
