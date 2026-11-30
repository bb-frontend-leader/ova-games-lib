import { FLOWERS } from './lib/constant';

const INK = '#2a1430';
const around = (count: number) => Array.from({ length: count }, (_, i) => (360 / count) * i);

const BLOOMS = {
  rose: (color: string) => (
    <>
      <circle r="15" fill={color} stroke={INK} strokeWidth="2" />
      <path
        d="M-9-6Q0-15 9-6M-11 3Q-6 13 4 11M11 1Q10 10 3 8M-4-2q3-7 9-2 3 6-4 8-7 0-5-6M0 0q3-1 2 2"
        fill="none"
        stroke="#ffc2c9"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </>
  ),
  sunflower: (color: string) => (
    <>
      <g fill={color} stroke={INK} strokeWidth="1.500">
        {around(12).map((angle) => (
          <path key={angle} d="M-4-7Q-5-15 0-18Q5-15 4-7Z" transform={`rotate(${angle})`} />
        ))}
      </g>
      <circle r="8.500" fill="#6b3d12" stroke={INK} strokeWidth="1.500" />
      <path d="M-3-3h0M3-2h0M-1 3h0M4 3h0M-4 2h0" stroke="#d99a4e" strokeWidth="2.200" strokeLinecap="round" />
    </>
  ),
  hydrangea: (color: string) => (
    <>
      {[
        [-8, -8],
        [8, -8],
        [0, 0],
        [-9, 7],
        [9, 7]
      ].map(([x, y]) => (
        <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
          <path
            d="M0 0q-9-1-7-7 6-2 7 7q1-9 7-7 2 6-7 7q9 1 7 7-6 2-7-7q-1 9-7 7-2-6 7-7Z"
            fill={color}
            stroke={INK}
            strokeWidth="1.500"
            strokeLinejoin="round"
          />
          <circle r="1.800" fill="#fff4b8" />
        </g>
      ))}
    </>
  ),
  orchid: (color: string) => (
    <>
      <g fill={color} stroke={INK} strokeWidth="1.800" strokeLinejoin="round">
        {around(5).map((angle) => (
          <path key={angle} d="M0 0Q-11-9 0-18Q11-9 0 0Z" transform={`rotate(${angle})`} />
        ))}
      </g>
      <circle r="5" fill="#ffffff" stroke={INK} strokeWidth="1.500" />
      <circle cy="1" r="2" fill="#f2a900" />
    </>
  )
};

/** La flor de un grupo centrada en el origen (radio 18). Cada grupo cambia de forma, no solo de color. */
export const Bloom: React.FC<{ group: number }> = ({ group }) => {
  const { id, color } = FLOWERS[group % FLOWERS.length];

  return <g>{BLOOMS[id](color)}</g>;
};

/** La flor con sus hojas, como se siembra en la silleta. Sin grupo es un botón sin abrir. */
export const Flower: React.FC<{ group?: number; className?: string }> = ({ group, className }) => (
  <svg className={className} viewBox="-22 -22 44 44" aria-hidden="true" focusable="false">
    <g fill="#2f8a4c" stroke={INK} strokeWidth="1.500">
      <path d="M-4 4Q-18 2-21 18Q-6 22-4 4Z" />
      <path d="M4 4Q18 2 21 18Q6 22 4 4Z" />
    </g>
    {group === undefined ? (
      <g stroke={INK} strokeWidth="1.800" strokeLinejoin="round">
        <path d="M0-17Q13-4 8 8H-8Q-13-4 0-17Z" fill="#8fd08a" />
        <path d="M-8 8Q-12-4-2-9Q2 0 0 8ZM8 8Q12-4 2-9" fill="#4fa860" />
      </g>
    ) : (
      <Bloom group={group} />
    )}
  </svg>
);
