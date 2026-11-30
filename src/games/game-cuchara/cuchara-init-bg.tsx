import css from './game-cuchara.module.css';

const Cloud: React.FC<{ className: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 100 50" focusable="false">
    <path d="M8 44q-6-20 18-18Q30 4 52 10t18 16q26-4 22 18Z" fill="#ffffff" />
  </svg>
);

/** La bandera de cuadros de la meta. */
const Flag: React.FC = () => (
  <svg className={css['init-flag']} viewBox="0 0 80 110" focusable="false">
    <path d="M10 108V6" stroke="#12343b" strokeWidth="6" strokeLinecap="round" />
    <g stroke="#12343b" strokeWidth="2">
      <path d="M12 8h60v40H12Z" fill="#ffffff" />
      {Array.from({ length: 12 }, (_, i) => {
        const col = (i % 3) * 2 + (Math.floor(i / 3) % 2);

        return <rect key={i} x={12 + col * 10} y={8 + Math.floor(i / 3) * 10} width="10" height="10" fill="#12343b" />;
      })}
    </g>
  </svg>
);

/** Una canasta con huevos. */
const Eggs: React.FC = () => (
  <svg className={css['init-eggs']} viewBox="0 0 100 80" focusable="false">
    <g stroke="#12343b" strokeWidth="2.500" strokeLinejoin="round">
      <path d="M22 18c8 0 13 11 13 19a13 12 0 0 1-26 0c0-8 5-19 13-19Z" fill="#fff6e0" transform="translate(8 0)" />
      <path d="M50 8c8 0 13 11 13 19a13 12 0 0 1-26 0c0-8 5-19 13-19Z" fill="#fff6e0" />
      <path d="M70 18c8 0 13 11 13 19a13 12 0 0 1-26 0c0-8 5-19 13-19Z" fill="#f2d3a0" />
      <path d="M8 40h84l-12 36H20Z" fill="#b5762f" />
      <path d="M13 52h74M17 64h66" fill="none" strokeWidth="1.500" />
    </g>
  </svg>
);

/**
 * Fondo de la pantalla de inicio: cielo, nubes, la pradera y, en las esquinas, la bandera de la meta y una canasta de
 * huevos. Es decorativo (aria-hidden); cada adorno se ancla a su borde para que no se recorte con ninguna proporción.
 */
export const CucharaInitBg: React.FC = () => (
  <div className={css['init-bg']} aria-hidden="true">
    <svg className={css['init-hills']} viewBox="0 0 640 160" preserveAspectRatio="none" focusable="false">
      <path d="M0 62q110-70 230-24t200-18q120-34 210 28v112H0Z" fill="#59a862" />
      <path d="M0 96h640v64H0Z" fill="#e3b673" />
      <path d="M0 106h640M0 150h640" stroke="#ffffff" strokeWidth="3" strokeDasharray="18 12" />
    </svg>
    <Cloud className={css['init-cloud']} />
    <Cloud className={`${css['init-cloud']} ${css['init-cloud-right']}`} />
    <Flag />
    <Eggs />
  </div>
);
