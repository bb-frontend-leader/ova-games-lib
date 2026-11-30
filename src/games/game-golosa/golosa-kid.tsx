const INK = '#1d252c';
const SKIN = '#c98a5c';

/** Cómo está parado: en los dos pies, en uno solo, perdiendo el equilibrio o celebrando. */
export type Pose = 'two' | 'one' | 'slip' | 'cheer';

const LEGS: Record<Pose, string[]> = {
  two: ['M20 40v13', 'M28 40v13'],
  one: ['M23 40v13', 'M28 39q10 1 8 9'],
  slip: ['M20 40 11 52', 'M28 40l11 9'],
  cheer: ['M20 40l-5 13', 'M28 40l5 13']
};

const ARMS: Record<Pose, string[]> = {
  two: ['M17 27q-6 4-6 10', 'M31 27q6 4 6 10'],
  one: ['M17 27Q8 28 5 22', 'M31 27q9 1 12-5'],
  slip: ['M17 27Q8 22 8 12', 'M31 28q10 3 12 10'],
  cheer: ['M17 27Q8 22 9 11', 'M31 27q9-5 8-16']
};

/** Dónde terminan las piernas: ahí van los zapatos. */
const FEET: Record<Pose, [number, number][]> = {
  two: [
    [20, 54],
    [28, 54]
  ],
  one: [
    [23, 54],
    [36, 49]
  ],
  slip: [
    [11, 53],
    [39, 50]
  ],
  cheer: [
    [15, 54],
    [33, 54]
  ]
};

/** Quien juega a la golosa, de frente. El origen está arriba a la izquierda y los pies abajo, al centro. */
export const Kid: React.FC<{ pose: Pose; className?: string }> = ({ pose, className }) => (
  <svg className={className} viewBox="0 0 48 58" aria-hidden="true" focusable="false">
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[...LEGS[pose], ...ARMS[pose]].map((d) => (
        <g key={d}>
          <path d={d} stroke={INK} strokeWidth="7" />
          <path d={d} stroke={SKIN} strokeWidth="4" />
        </g>
      ))}
    </g>
    <g stroke={INK} strokeWidth="1.800" strokeLinejoin="round">
      {FEET[pose].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="5.500" ry="3.200" fill="#ffffff" />
      ))}
      <path d="M17 34h14l2 10h-7l-2-5-2 5h-7Z" fill="#2f66c9" />
      <path d="M18 23h12l4 13H14Z" fill="#ff5d8f" />
      {/* Las trenzas */}
      <path d="M13 12Q5 15 7 25q6 0 7-6ZM35 12q8 3 6 13-6 0-7-6Z" fill="#3a2314" />
      <circle cx="24" cy="14" r="11" fill={SKIN} />
      <path d="M13 13Q13 2 24 2t11 11q-8-1-12-6-4 5-10 6Z" fill="#3a2314" />
    </g>
    <path d="M20 15h.100M28 15h.100" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    {pose === 'slip' ? (
      <circle cx="24" cy="20.500" r="2.200" fill={INK} />
    ) : (
      <path d="M20 19q4 4 8 0" fill="none" stroke={INK} strokeWidth="1.800" strokeLinecap="round" />
    )}
  </svg>
);
