import { PrizeArt } from './vara-prizes';

import css from './game-vara-premios.module.css';

const FLAGS: [number, number, string][] = Array.from({ length: 15 }, (_, i) => {
  const x = 22 + i * 42.5;
  const sag = Math.sin(((i % 5) / 4) * Math.PI) * 14;

  return [x, 12 + sag, ['#c1121f', '#ffffff', '#2a9d4a'][i % 3]];
});

/** Banderines de lado a lado: se escalan con el ancho, así no se recortan. */
const Bunting: React.FC = () => (
  <svg className={css['init-bunting']} viewBox="0 0 640 60" preserveAspectRatio="xMidYMin meet" focusable="false">
    <path d="M0 8q106 32 213 4t213 0 214-4" fill="none" stroke="#3b1d0a" strokeWidth="2" />
    {FLAGS.map(([x, y, color]) => (
      <path key={x} d={`M${x - 13} ${y}h26l-13 26Z`} fill={color} stroke="#3b1d0a" strokeWidth="1.500" />
    ))}
  </svg>
);

/** La tambora de la parranda. */
const Drum: React.FC = () => (
  <svg className={css['init-drum']} viewBox="0 0 110 96" focusable="false">
    <g stroke="#3b1d0a" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M14 26v48q36 22 72 0V26Z" fill="#b5762f" />
      <path d="m14 34 18 46 18-40 18 40 18-46" fill="none" stroke="#fff4d6" />
      <ellipse cx="50" cy="26" rx="36" ry="13" fill="#fff4d6" />
      <path d="M66 22 104 4M40 28 8 6" strokeWidth="5" />
    </g>
  </svg>
);

/** Una canasta con frutas. */
const Basket: React.FC = () => (
  <svg className={css['init-basket']} viewBox="-28 -28 56 52" focusable="false">
    <PrizeArt icon="frutas" />
  </svg>
);

/**
 * Fondo de la pantalla de inicio: atardecer, banderines, las lomas y, en las esquinas, una tambora y una canasta. Es
 * decorativo (aria-hidden); cada adorno se ancla a su borde para que no se recorte con ninguna proporción.
 */
export const VaraInitBg: React.FC = () => (
  <div className={css['init-bg']} aria-hidden="true">
    <svg className={css['init-hills']} viewBox="0 0 640 160" preserveAspectRatio="none" focusable="false">
      <path d="M0 54q110-64 220-20t210-16q120-32 210 26v116H0Z" fill="#5d8c63" />
      <path d="M0 104q160-22 320-4t320-8v68H0Z" fill="#d9ad74" />
    </svg>
    <Bunting />
    <Drum />
    <Basket />
  </div>
);
