import { Houses, Lanterns, Street } from './zanco-world';

import css from './game-zancos.module.css';

/**
 * Fondo de la pantalla de inicio: el atardecer, los faroles y la calle del pueblo. Es decorativo (aria-hidden); cada
 * adorno se ancla a su borde para que no se recorte con ninguna proporción.
 */
export const ZancoInitBg: React.FC = () => (
  <div className={css['init-bg']} aria-hidden="true">
    <svg className={css['init-lanterns']} viewBox="0 0 560 50" preserveAspectRatio="xMidYMin slice" focusable="false">
      <g transform="translate(0 -6)">
        <Lanterns places={[70, 175, 280, 385, 490]} lit={5} width={560} />
      </g>
    </svg>
    <svg className={css['init-town']} viewBox="0 110 560 180" preserveAspectRatio="xMidYMax slice" focusable="false">
      <Houses />
      <Street />
    </svg>
  </div>
);
