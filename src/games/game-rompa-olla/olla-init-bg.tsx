import css from './game-rompa-olla.module.css';

const COLORS = ['#e0306a', '#ffd34d', '#2fa56b', '#3b82d6', '#ff7a1a', '#8e4ad1'];

/**
 * Fondo de la pantalla de inicio: cielo, festones de papel, montañas y el piso de tierra con dulces. Es decorativo
 * (aria-hidden); cada adorno se ancla a su borde para que no se recorte con ninguna proporción.
 */
export const OllaInitBg: React.FC = () => (
  <div className={css['init-bg']} aria-hidden="true">
    <svg className={css['init-garland']} viewBox="0 0 560 46" preserveAspectRatio="xMidYMin slice" focusable="false">
      <path d="M0 6q140 22 280 0t280 0" fill="none" stroke="#6b4423" strokeWidth="2.500" />
      {Array.from({ length: 22 }, (_, i) => {
        const x = 8 + i * 26;
        const y = 7 + Math.abs(Math.sin(((x % 280) / 280) * Math.PI)) * 10;

        return <path key={i} d={`M${x} ${y}h18l-9 20Z`} fill={COLORS[i % COLORS.length]} />;
      })}
    </svg>
    <svg className={css['init-ground']} viewBox="0 0 560 150" preserveAspectRatio="xMidYMax slice" focusable="false">
      <path d="M0 66q80-60 170-16t160-20q80-32 230 24v96H0Z" fill="#8cc08a" />
      <path d="M0 80q120-36 240-6t320-10v86H0Z" fill="#5fa56a" />
      <path d="M0 104h560v46H0Z" fill="#d9a566" />
      <path d="M0 104h560M30 120h18M110 138h26M240 116h14M330 142h22M440 120h18" stroke="#a8743c" strokeWidth="2.500" />
      {[60, 84, 170, 205, 360, 396, 470, 505].map((x, i) => (
        <g key={x} transform={`translate(${x} ${122 + (i % 3) * 8}) rotate(${i * 37})`}>
          <path d="M-5 0-10-4v8ZM5 0l5-4v8Z" fill={COLORS[(i + 2) % COLORS.length]} />
          <circle r="5.500" fill={COLORS[i % COLORS.length]} />
        </g>
      ))}
    </svg>
  </div>
);
