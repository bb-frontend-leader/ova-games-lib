import { GROUND, HEIGHT } from './lib/layout';

const INK = '#241238';
/** Dónde termina la calle y empiezan las casas. */
const CURB = 230;
/** Ancho máximo de la caja: el pueblo se dibuja completo y la calle angosta lo recorta. */
const SPAN = 620;

/** Casas: posición, ancho, alto, pared y techo. Tonos apagados para que quien camina se distinga. */
const HOUSES = [
  [-6, 78, 70, '#6d4c86', '#8e3f4d'],
  [74, 64, 90, '#4d5f8c', '#7a3b52'],
  [140, 86, 62, '#85527a', '#9a4a42'],
  [228, 70, 80, '#4f6f80', '#823d4c'],
  [300, 80, 66, '#755086', '#92433f'],
  [382, 66, 92, '#8a5470', '#733650'],
  [450, 74, 68, '#4d5f8c', '#99493f'],
  [526, 60, 82, '#6d4c86', '#823d4c'],
  [588, 66, 64, '#85527a', '#9a4a42']
] as const;

/** Cielo del atardecer y los cerros. */
export const Sky: React.FC = () => (
  <g>
    <rect width={SPAN} height={CURB} fill="#43306f" />
    <rect y="62" width={SPAN} height={CURB - 62} fill="#80447f" />
    <rect y="112" width={SPAN} height={CURB - 112} fill="#c4607a" />
    <rect y="156" width={SPAN} height={CURB - 156} fill="#f29a6b" />
    <circle cx="204" cy="162" r="32" fill="#ffd27a" />
    <path d="M0 178q70-50 150-14t140-14q90-42 160 8t110-6q36-8 60 0v78H0Z" fill="#5a3a66" />
  </g>
);

/** Las casas del pueblo, con las ventanas encendidas. */
export const Houses: React.FC = () => (
  <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
    {HOUSES.map(([x, width, height, wall, roof]) => {
      const top = CURB - height;

      return (
        <g key={x}>
          <path d={`M${x} ${top}h${width}v${height}h${-width}Z`} fill={wall} />
          <path d={`M${x - 5} ${top}l12-16h${width - 14}l12 16Z`} fill={roof} />
          <path d={`M${x + 10} ${top + 12}h14v14h-14ZM${x + width - 24} ${top + 12}h14v14h-14Z`} fill="#ffd98a" />
          <path d={`M${x + width / 2 - 9} ${CURB}v-26q9-9 18 0v26Z`} fill="#3a2149" />
        </g>
      );
    })}
  </g>
);

/** Adoquines: filas intercaladas. */
const COBBLES = [0, 1, 2, 3].flatMap((row) =>
  Array.from({ length: 17 }, (_, i) => ({ x: i * 38 + (row % 2 ? 19 : 2), y: CURB + 10 + row * 16 }))
);

export const Street: React.FC = () => (
  <g>
    <rect y={CURB} width={SPAN} height={HEIGHT - CURB} fill="#8f7a8c" />
    <path d={`M0 ${CURB}h${SPAN}`} stroke={INK} strokeWidth="3" />
    {COBBLES.map(({ x, y }) => (
      <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="15" ry="6" fill="#a8919f" stroke="#6d586c" strokeWidth="1.500" />
    ))}
    <path d={`M0 ${GROUND + 3}h${SPAN}`} stroke="#3a2149" strokeWidth="2" opacity="0.35" />
  </g>
);

/** La cuerda de faroles: cada paso enciende el suyo. */
export const Lanterns: React.FC<{ places: number[]; lit: number; width: number }> = ({ places, lit, width }) => {
  const knots = [0, ...places, width];

  return (
    <g stroke={INK} strokeWidth="1.800" strokeLinejoin="round">
      <path
        d={knots.reduce((d, x, i) => (i ? `${d}Q${(x + knots[i - 1]) / 2} 22 ${x} 12` : `M${x} 12`), '')}
        fill="none"
        stroke="#f4e3ff"
        strokeWidth="1.500"
      />
      {places.map((x, i) => {
        const on = i < lit;

        return (
          <g key={x} transform={`translate(${x} 12)`} data-lantern={on ? 'on' : 'off'}>
            {on && <circle cy="15" r="19" fill="#ffd23f" opacity="0.3" stroke="none" />}
            <path d="M0 0v6" />
            <path d="M-7 8q7-5 14 0 4 8 0 15-7 5-14 0-4-7 0-15Z" fill={on ? '#ffd23f' : '#7d6a99'} />
            <path d="M-5 6h10M-5 25h10" strokeWidth="3" />
          </g>
        );
      })}
    </g>
  );
};

/** Lo que hay en la calle, dibujado sobre (0, 0) y de unos 40 de ancho. */
const OBSTACLES = [
  // Charco
  <g key="puddle">
    <ellipse cy="1" rx="23" ry="7" fill="#79c9f2" />
    <path d="M-12 0q7-3 13 0M4 4q5-2 9-1" fill="none" stroke="#ffffff" />
  </g>,
  // Tambora
  <g key="drum">
    <path d="M-16-28h32v28q-16 7-32 0Z" fill="#d1495b" />
    <path d="m-16-24 8 24 8-24 8 24 8-24" fill="none" stroke="#ffe9a8" />
    <ellipse cy="-28" rx="16" ry="5" fill="#f4dfc0" />
  </g>,
  // Canasta de flores
  <g key="flowers">
    <circle cx="-11" cy="-23" r="7" fill="#ff6b9a" />
    <circle cx="2" cy="-29" r="8" fill="#ffd23f" />
    <circle cx="13" cy="-22" r="7" fill="#b388ff" />
    <path d="M-19-19h38L13 2h-26Z" fill="#c98f4e" />
    <path d="M-17-12h34M-15-5h30" fill="none" />
  </g>,
  // Piedras
  <g key="rocks">
    <path d="M-22 3q0-20 15-20t14 20Z" fill="#c3bccb" />
    <path d="M0 3q1-14 12-14t11 14Z" fill="#a79fb3" />
  </g>,
  // Perro dormido
  <g key="dog">
    <ellipse cx="3" cy="-8" rx="18" ry="10" fill="#d69a5c" />
    <circle cx="-14" cy="-9" r="9" fill="#d69a5c" />
    <path d="M-17-17q-9 0-6 11l6-2Z" fill="#8a5a32" />
    <path d="M-17-9q3 2 6 0M20-9q9-1 5 8" fill="none" />
    <path d="M-3-30h8l-8 9h8M9-40h6l-6 7h6" fill="none" stroke="#ffffff" />
  </g>,
  // Matera
  <g key="plant">
    <path d="M0-18Q-18-24-16-40Q-2-36 0-18Q2-40 17-42Q17-24 0-18Z" fill="#58b368" />
    <path d="M-14-18h28L9 2H-9Z" fill="#d9734e" />
    <path d="M-16-18h32" fill="none" strokeWidth="5" />
  </g>
];

export const Obstacle: React.FC<{ index: number; x: number; scale: number }> = ({ index, x, scale }) => (
  <g
    transform={`translate(${x} ${GROUND}) scale(${scale})`}
    stroke={INK}
    strokeWidth="2"
    strokeLinejoin="round"
    strokeLinecap="round"
  >
    {OBSTACLES[index % OBSTACLES.length]}
  </g>
);

/** El poste de llegada. */
export const Finish: React.FC<{ x: number; sign: string }> = ({ x, sign }) => (
  <g stroke={INK} strokeWidth="2.500" strokeLinejoin="round">
    <path d={`M${x} ${GROUND}V118`} fill="none" stroke="#f4e3ff" strokeWidth="5" />
    <path d={`M${x} 114l26-12-26-11Z`} fill="#2ec4b6" />
    <rect x={x - 32} y="118" width="64" height="26" rx="6" fill="#ffd23f" />
    <text x={x} y="136" textAnchor="middle" fontSize="14" fontWeight="900" fill={INK} stroke="none">
      {sign}
    </text>
  </g>
);
