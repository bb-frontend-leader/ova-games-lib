import css from './game-domino.module.css';

/** Fichas sueltas de una esquina: posición, giro y puntos de cada mitad. */
const TILES: [number, number, number, [number, number][], [number, number][]][] = [
  [
    10,
    62,
    -24,
    [
      [13, 13],
      [27, 27]
    ],
    [[60, 20]]
  ],
  [
    52,
    84,
    14,
    [[20, 20]],
    [
      [49, 9],
      [60, 20],
      [71, 31]
    ]
  ],
  [
    -14,
    16,
    58,
    [
      [10, 10],
      [30, 10],
      [10, 30],
      [30, 30]
    ],
    [
      [50, 10],
      [70, 30]
    ]
  ]
];

/** Montón de fichas; el de la derecha es el mismo, reflejado. */
const Pile: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <svg className={css['init-pile']} data-side={side} viewBox="-4 -26 158 168" focusable="false">
    {TILES.map(([x, y, angle, first, second]) => (
      <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${angle} 40 20)`}>
        <rect width="80" height="40" rx="6" fill="#f7eed6" stroke="#2a1c10" strokeWidth="2" />
        <path d="M40 5v30" stroke="#2a1c10" strokeWidth="2.500" />
        {[...first, ...second].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill="#2a1c10" />
        ))}
      </g>
    ))}
  </svg>
);

/**
 * Fondo de la pantalla de inicio: paño verde con montones de fichas en las esquinas. Es decorativo (aria-hidden);
 * cada montón se ancla a su esquina para que no se recorte con ninguna proporción.
 */
export const DominoInitBg: React.FC = () => (
  <div className={css['init-bg']} aria-hidden="true">
    <Pile side="left" />
    <Pile side="right" />
  </div>
);
