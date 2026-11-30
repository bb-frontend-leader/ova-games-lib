import { Bloom } from './silleta-flower';

import css from './game-silleta.module.css';

const INK = '#2a1430';

/**
 * Fondo de la pantalla de inicio: una guirnalda de flores arriba y las montañas con la ciudad abajo. Es decorativo
 * (aria-hidden); cada parte se ancla a su borde para que no se recorte con ninguna proporción.
 */
export const SilletaInitBg: React.FC = () => (
  <div className={css['init-bg']} aria-hidden="true">
    <svg className={css['init-sky']} viewBox="0 0 560 90" preserveAspectRatio="xMidYMin slice" focusable="false">
      <path d="M-10 12q75 44 145 0t145 0 145 0 145 0" fill="none" stroke="#2f8a4c" strokeWidth="7" />
      {Array.from({ length: 19 }, (_, i) => {
        const x = 4 + i * 31;
        const t = (((x + 10) % 145) / 145) * 1;

        return (
          <g key={x} transform={`translate(${x} ${14 + 80 * t * (1 - t)}) scale(0.8)`}>
            <Bloom group={i % 4} />
          </g>
        );
      })}
    </svg>
    <svg className={css['init-land']} viewBox="0 0 560 200" preserveAspectRatio="xMidYMax slice" focusable="false">
      <path d="M0 80 90 16l70 54 90-62 96 76 66-44 70 46 78-34v148H0Z" fill="#6aa982" />
      <g stroke={INK} strokeWidth="1.500">
        {Array.from({ length: 14 }, (_, i) => {
          const tall = 30 + ((i * 29) % 44);

          return (
            <g key={i} transform={`translate(${i * 40} ${136 - tall})`}>
              <path d={`M4 0h30v${tall}H4Z`} fill={['#f6c9a0', '#fdf3df', '#e89a7a', '#d7e6f4'][i % 4]} />
              <path d="M10 8h6v7h-6ZM22 8h6v7h-6ZM10 20h6v7h-6ZM22 20h6v7h-6Z" fill="#5b6f95" stroke="none" />
            </g>
          );
        })}
      </g>
      <path d="M0 134h560v66H0Z" fill="#8b8794" />
      <path d="M0 134h560" stroke="#fdfbf4" strokeWidth="7" />
    </svg>
  </div>
);
