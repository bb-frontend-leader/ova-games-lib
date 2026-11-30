import css from './game-tuberias.module.css';

const INK = '#1b2a38';

/**
 * Fondo de la pantalla de inicio: cielo, montañas con la quebrada y la finca sobre el potrero. Es decorativo
 * (aria-hidden); cada parte se ancla a su borde para que no se recorte con ninguna proporción.
 */
export const TuberiaInitBg: React.FC = () => (
  <div className={css['init-bg']} aria-hidden="true">
    <svg className={css['init-sky']} viewBox="0 0 560 150" preserveAspectRatio="xMidYMin slice" focusable="false">
      <circle cx="170" cy="40" r="20" fill="#ffd34d" />
      {[
        [96, 54, 1],
        [372, 34, 1.2],
        [486, 70, 0.8]
      ].map(([x, y, size]) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) scale(${size})`}
          d="M-28 8q-12-2-6-12 4-8 14-6 4-14 20-10 14 2 14 14 16-2 14 10 0 6-10 6Z"
          fill="#ffffff"
        />
      ))}
    </svg>
    <svg className={css['init-land']} viewBox="0 0 560 200" preserveAspectRatio="xMidYMax slice" focusable="false">
      <path d="M0 84 76 22l62 48 82-66 90 74 72-52 80 56 98-44v162H0Z" fill="#5f9a6c" />
      <path d="M220 4q-14 36 6 52t-8 44" fill="none" stroke="#bdeeff" strokeWidth="7" strokeLinecap="round" />
      <path d="M0 98q120-44 270-6t290-18v126H0Z" fill="#6ea84f" />
      <path d="M0 134q150-26 300 0t260-8v74H0Z" fill="#86c267" />
      {[34, 70, 128, 420, 468, 524].map((x, i) => (
        <g key={x} transform={`translate(${x} ${150 + (i % 3) * 14})`} stroke={INK} strokeWidth="1.500">
          <circle cx="-8" r="11" fill="#2f7d46" />
          <circle cx="9" cy="-1" r="10" fill="#3a8f52" />
          <circle cy="-9" r="10" fill="#47a05e" />
          <circle cx="-6" cy="2" r="2.500" fill="#d6402f" stroke="none" />
          <circle cx="7" cy="-6" r="2.500" fill="#d6402f" stroke="none" />
        </g>
      ))}
    </svg>
  </div>
);
