import css from './game-golosa.module.css';

const INK = '#1d252c';

/**
 * Fondo de la pantalla de inicio: el cielo y el muro del patio arriba, y el piso con dibujos de tiza abajo. Es
 * decorativo (aria-hidden); cada parte se ancla a su borde para que no se recorte con ninguna proporción.
 */
export const GolosaInitBg: React.FC = () => (
  <div className={css['init-bg']} aria-hidden="true">
    <svg className={css['init-sky']} viewBox="0 0 560 110" preserveAspectRatio="xMidYMin slice" focusable="false">
      <g fill="#ffffff">
        <path d="M70 46a20 20 0 0 1 36-12 24 24 0 0 1 42 12Z" />
        <path d="M400 62a16 16 0 0 1 29-9 19 19 0 0 1 34 9Z" />
      </g>
      <circle cx="505" cy="30" r="18" fill="#ffd23e" stroke={INK} strokeWidth="2" />
      {/* Banderines del patio */}
      <path d="M-10 6q145 34 290 2t290 2" fill="none" stroke={INK} strokeWidth="2" />
      {Array.from({ length: 18 }, (_, i) => {
        const x = 4 + i * 32;
        const t = ((x + 10) % 290) / 290;

        return (
          <path
            key={x}
            d={`M${x} ${7 + 62 * t * (1 - t)}h20l-10 20Z`}
            fill={['#ff5d8f', '#ffd23e', '#2f66c9', '#3fb984'][i % 4]}
            stroke={INK}
            strokeWidth="1.500"
          />
        );
      })}
    </svg>
    <svg className={css['init-land']} viewBox="0 0 560 220" preserveAspectRatio="xMidYMax slice" focusable="false">
      <path d="M0 0h560v90H0Z" fill="#c96a4b" />
      <path
        d={Array.from({ length: 5 }, (_, row) => {
          const joints = Array.from({ length: 13 }, (_, i) => `M${i * 48 + (row % 2) * 24} ${row * 18}v18`).join('');

          return `M0 ${row * 18}h560${joints}`;
        }).join('')}
        stroke="#f0b9a2"
        strokeWidth="2"
      />
      <path d="M0 88h560v132H0Z" fill="#46535e" />
      <path d="M0 88h560" stroke={INK} strokeWidth="5" />
      {/* Dibujos de tiza en el piso */}
      <g fill="none" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M52 150a14 14 0 1 1 0 28 14 14 0 0 1 0-28M52 136v-8M52 192v8M30 164h-8M74 164h8M37 149l-6-6M67 179l6 6M37 179l-6 6M67 149l6-6"
          stroke="#ffe066"
        />
        <path d="M500 196q-26-18-20-32t20 2q14-16 20-2t-20 32Z" stroke="#ff9ebb" />
        <path d="m118 196 9-18 9 18-19-12h20ZM440 124l9-18 9 18-19-12h20Z" stroke="#a8d8ff" />
        <path d="M96 116q14-14 28 0t28 0M392 200q14-14 28 0t28 0" stroke="#8ee6c4" />
      </g>
    </svg>
  </div>
);
