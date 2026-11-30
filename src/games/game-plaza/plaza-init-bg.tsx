import css from './game-plaza.module.css';

const FLAGS = ['#ffbe0b', '#1d9bf0', '#e63946', '#2a9d4a'];

/** Frutas amontonadas en una esquina: posición, radio y color. */
const FRUITS: [number, number, number, string][] = [
  [26, 54, 22, '#ff9f1c'],
  [62, 66, 17, '#e63946'],
  [22, 82, 18, '#2a9d4a'],
  [92, 76, 12, '#ffd23f'],
  [54, 88, 15, '#b5649f']
];

/** Montón de frutas; la de la derecha es la misma, reflejada. */
const Pile: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <svg className={css['init-fruit']} data-side={side} viewBox="0 0 110 100" focusable="false">
    {FRUITS.map(([x, y, r, color]) => (
      <g key={`${x}-${y}`}>
        <circle cx={x} cy={y} r={r} fill={color} />
        <path d={`M${x} ${y - r}q6-9 13-6-5 8-13 6Z`} fill="#7fd08a" />
      </g>
    ))}
  </svg>
);

/**
 * Fondo de la pantalla de inicio: banderines arriba y frutas en las esquinas sobre un color tierra. Es decorativo
 * (aria-hidden); cada dibujo se ancla a su borde para que no se recorte con ninguna proporción.
 */
export const PlazaInitBg: React.FC = () => (
  <div className={css['init-bg']} aria-hidden="true">
    <svg className={css['init-bunting']} viewBox="0 0 400 46" focusable="false">
      <path d="M-4 4q204 30 408 0" stroke="#f3e3b5" strokeWidth="1.5" fill="none" />
      {Array.from({ length: 13 }, (_, i) => {
        const y = 4 + Math.sin((i / 12) * Math.PI) * 15;

        return <path key={i} d={`M${i * 33 - 10} ${y}h22l-11 20Z`} fill={FLAGS[i % FLAGS.length]} />;
      })}
    </svg>
    <Pile side="left" />
    <Pile side="right" />
  </div>
);
