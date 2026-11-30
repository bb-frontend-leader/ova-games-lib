import css from './game-argollas.module.css';

const INK = '#24160c';
const FLAGS = ['#c22536', '#ffd23f', '#2f7d46', '#fdfbf4', '#1668a8'];

/**
 * Fondo de la pantalla de inicio: el festón arriba y la plaza del pueblo con su pista abajo. Es decorativo
 * (aria-hidden); cada parte se ancla a su borde para que no se recorte con ninguna proporción.
 */
export const ArgollaInitBg: React.FC = () => (
  <div className={css['init-bg']} aria-hidden="true">
    <svg className={css['init-sky']} viewBox="0 0 560 120" preserveAspectRatio="xMidYMin slice" focusable="false">
      <path d="M0 8Q140 46 280 12t280-4" fill="none" stroke={INK} strokeWidth="1.500" />
      {Array.from({ length: 22 }, (_, i) => {
        const x = 12 + i * 26;
        const t = (x % 280) / 280;
        const y = x < 280 ? 8 * (1 - t) * (1 - t) + 92 * t * (1 - t) + 12 * t * t : 12 - 4 * t - 44 * t * (1 - t);

        return (
          <path
            key={x}
            d={`M${x - 9} ${y - 1}h18l-9 17Z`}
            fill={FLAGS[i % FLAGS.length]}
            stroke={INK}
            strokeWidth="1.200"
          />
        );
      })}
    </svg>
    <svg className={css['init-land']} viewBox="0 0 560 200" preserveAspectRatio="xMidYMax slice" focusable="false">
      <path d="M0 84 82 20l66 50 86-62 92 70 70-46 74 48 90-40v160H0Z" fill="#6fae7d" />
      <path d="M0 106q150-46 300-8t260-18v120H0Z" fill="#4f9460" />
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        {[
          [24, 98],
          [96, 108],
          [408, 104],
          [486, 94]
        ].map(([x, y], i) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path d="M0 14h46v30H0Z" fill={i % 2 ? '#ffe9c4' : '#fdfbf4'} />
            <path d="M-5 16 23-4l28 20Z" fill="#c4562f" />
            <path d="M18 28h10v16H18Z" fill={i % 2 ? '#2f7d46' : '#1668a8'} />
          </g>
        ))}
      </g>
      <path d="M0 142h560v58H0Z" fill="#d6a566" />
      <g stroke="#8a6a2c" strokeWidth="7" strokeLinecap="round">
        <path d="M0 138h560" />
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} d={`M${i * 56} 126v28`} />
        ))}
      </g>
    </svg>
  </div>
);
