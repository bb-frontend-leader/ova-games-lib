/** Los ingredientes, centrados en su origen y en una caja de 48 x 48. Son decorativos: el nombre siempre va escrito. */
import type { IngredientId } from './types/types';

const INK = '#2f1d0e';

const SHAPES: Record<IngredientId, React.ReactNode> = {
  yuca: (
    <>
      <path d="M-20 8q-3-8 6-12l24-12q10-3 12 6t-8 13L-7 17q-10 3-13-9Z" fill="#8a5a33" />
      <ellipse cx="15" cy="-5" rx="7" ry="9.500" transform="rotate(-27 15 -5)" fill="#fff6e0" />
      <path d="M-12 2l5 3M-3-5l5 4M-9 11l6 1" fill="none" />
    </>
  ),
  mazorca: (
    <>
      <path d="M-14 16Q-24-4 2-18q16-8 20-2q4 6-6 18Q2 18-14 16Z" fill="#ffcf2e" />
      <path
        d="M-9 6q12-2 24-18M-6 12q14-2 24-16M-12-2q10-2 20-14M-4-8l12 20M5-13l9 15M-11 0l9 14"
        fill="none"
        strokeWidth="1.200"
      />
      <path d="M-18 20q-8-14 4-26q-2 14 10 18q6 3 14 0q-12 16-28 8Z" fill="#6cae3a" />
    </>
  ),
  gallina: (
    <>
      <path d="M-4 4Q-18-12-6-18t22 4q8 12-2 18T-4 4Z" fill="#d98f45" />
      <path d="M-2 2-14 14" fill="none" strokeWidth="8.500" strokeLinecap="round" />
      <path d="M-2 2-14 14" fill="none" stroke="#fff4dc" strokeWidth="5" strokeLinecap="round" />
      <circle cx="-17" cy="12" r="4" fill="#fff4dc" />
      <circle cx="-12" cy="18" r="4" fill="#fff4dc" />
      <path d="M0-12q8-3 13 4" fill="none" stroke="#f3bd7c" />
    </>
  ),
  platano: (
    <>
      <path d="M-21-6q8-8 14-2q10 16 28 8q6 4 0 10Q4 24-12 10q-8-8-9-16Z" fill="#8fbf36" />
      <path d="M-15-5q8 18 30 12" fill="none" strokeWidth="1.500" />
      <path d="m-21-6-2-6 7-1 1 5" fill="#5d4a1c" />
    </>
  ),
  papa: (
    <>
      <path d="M-18 2q-2-16 16-17t21 12q3 14-13 18T-18 2Z" fill="#d7a860" />
      <path d="M-8-5h.100M5 4h.100M9-6h.100M-7 7h.100" fill="none" strokeWidth="3.500" strokeLinecap="round" />
    </>
  ),
  ahuyama: (
    <>
      <path d="M-21-8q21-12 42 0q-4 24-21 24T-21-8Z" fill="#4f8a2f" />
      <path d="M-17-7q17-9 34 0q-4 18-17 18T-17-7Z" fill="#ff9422" />
      <path
        d="M-6-5q-1 4 2 6M3-6q2 4 0 7M10-4q0 3-3 5"
        fill="none"
        stroke="#fff0c4"
        strokeWidth="2.500"
        strokeLinecap="round"
      />
    </>
  ),
  cebolla: (
    <>
      <path d="M-2-14q2-8 10-9q-5 5-4 9M1-14q-4-6-9-6q4 3 5 8" fill="#6cae3a" />
      <path d="M0-15q3 6 12 10q10 7 5 16T0 19q-12 1-17-8t5-16q9-4 12-10Z" fill="#b2578f" />
      <path d="M-4-9q-9 12-3 25M5-9q9 12 2 26" fill="none" stroke="#f1c8de" strokeWidth="1.800" />
    </>
  ),
  tomate: (
    <>
      <path d="M0-9q20-6 20 11T0 19Q-20 19-20 2T0-9Z" fill="#e5392d" />
      <path d="m0-8-9-5 7 0 2-7 2 7 7 0-9 5Z" fill="#4f9a3c" />
      <path d="M-13 0q1-4 5-5" fill="none" stroke="#ffb0a4" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  cilantro: (
    <>
      <path d="M-3 20Q0 6-10-4M-2 20Q0 4 1-8M0 20Q3 8 12-1" fill="none" stroke="#2f7a2a" strokeWidth="3" />
      {[
        [-13, -7],
        [-6, -14],
        [1, -12],
        [8, -16],
        [14, -5],
        [-3, -5],
        [8, -4]
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="6.500" fill="#4fb03a" />
      ))}
      <path d="M-8 15h13" fill="none" stroke="#e9d9a8" strokeWidth="3.500" strokeLinecap="round" />
    </>
  )
};

/** El ingrediente dentro de otro SVG. */
export const IngredientShape: React.FC<{ id: IngredientId }> = ({ id }) => (
  <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
    {SHAPES[id]}
  </g>
);

/** El ingrediente como imagen suelta. */
export const IngredientImage: React.FC<{ id: IngredientId; className?: string }> = ({ id, className }) => (
  <svg className={className} viewBox="-26 -26 52 52" aria-hidden="true" focusable="false">
    <IngredientShape id={id} />
  </svg>
);
