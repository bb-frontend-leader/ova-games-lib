/** El paseo de olla: el río, el fogón de tres piedras, la olla y quien cocina. Todo es decorativo. */
import { POT } from './lib/constant';
import { IngredientShape } from './sancocho-ingredients';

import type { IngredientId, Mood } from './types/types';

const INK = '#2f1d0e';
const SKIN = '#b9784c';

/** El cielo, los cerros, el río y la playa. `edge` es el borde izquierdo visible: ahí se pegan las hojas. */
export const Landscape: React.FC<{ edge?: number }> = ({ edge = 100 }) => (
  <g>
    <path d="M-10-10h620v200H-10Z" fill="#a9e0ee" />
    <circle cx="436" cy="46" r="26" fill="#ffe27a" />
    <path d="M-10 150Q70 60 160 112Q230 40 330 108Q420 50 500 104Q560 70 610 98V180H-10Z" fill="#4f9a6a" />
    <path d="M-10 160Q90 112 200 148Q300 104 400 146Q500 110 610 148V190H-10Z" fill="#2f7a4c" />
    {/* Río */}
    <path d="M-10 160Q150 150 300 164T610 156V238Q450 224 300 240T-10 234Z" fill="#3aa5c4" />
    <g data-water="" stroke="#d8f5fb" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.8">
      <path d="M20 182q14-6 28 0t28 0M180 200q14-6 28 0t28 0M420 180q14-6 28 0t28 0M505 212q14-6 28 0t28 0M90 218q14-6 28 0t28 0M420 214q14-6 28 0" />
    </g>
    {/* Playa */}
    <path d="M-10 232Q150 218 300 236T610 222V370H-10Z" fill="#e8c98c" />
    <path d="M-10 300Q200 272 400 306T610 292V370H-10Z" fill="#dab673" />
    {[
      [128, 262, 17],
      [150, 268, 10],
      [465, 258, 20],
      [489, 267, 11],
      [60, 300, 13]
    ].map(([x, y, r]) => (
      <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={r} ry={r * 0.65} fill="#9aa3a6" stroke={INK} strokeWidth="2" />
    ))}
    {/* Palmas */}
    {[
      [118, 150, 1],
      [482, 142, -1]
    ].map(([x, y, side]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${side} 1)`}>
        <path d="M-4 92Q-12 40 4 0" fill="none" stroke="#7a4d25" strokeWidth="9" strokeLinecap="round" />
        <g data-leaves="" fill="#2e8b3d" stroke={INK} strokeWidth="2" strokeLinejoin="round">
          <path d="M4 0Q-26-26-54-6Q-24-12 4 0Z" />
          <path d="M4 0Q-8-42-34-44Q-6-28 4 0Z" />
          <path d="M4 0Q22-40 48-36Q18-24 4 0Z" />
          <path d="M4 0Q36-16 54 10Q28-8 4 0Z" />
        </g>
      </g>
    ))}
    {/* Hojas de plátano en las orillas */}
    <g fill="#3f9a35" stroke="#1f5a1c" strokeWidth="2.500">
      <path d="M96 366Q104 300 168 312Q138 330 128 366Z" transform={`translate(${edge - 100} 0)`} />
      <path d="M504 366Q496 296 424 322Q466 332 472 366Z" transform={`translate(${100 - edge} 0)`} />
    </g>
  </g>
);

const FLAME = 'M0 0Q-17-6-13-24Q-11-14-6-17Q-12-34 3-50Q0-34 9-27Q19-18 12-6Q8 1 0 0Z';

const Flame: React.FC<{ x: number; size: number; delay: number }> = ({ x, size, delay }) => (
  <g transform={`translate(${x} 0) scale(${size})`}>
    <g data-flame="" style={{ animationDelay: `${delay}s` }}>
      <path d={FLAME} fill="#f2701d" stroke="#a83a08" strokeWidth="2" strokeLinejoin="round" />
      <path d={FLAME} transform="translate(0 -2) scale(0.55)" fill="#ffd33a" />
    </g>
  </g>
);

/** El fogón y la olla con lo que ya se ha echado. `data-fire` fija el tamaño de las llamas. */
export const Pot: React.FC<{ fire: number; contents: IngredientId[] }> = ({ fire, contents }) => {
  const broth = ['#d9d6b0', '#dec981', '#e3bb55', '#e2a83c', '#d9932c'][Math.min(4, Math.ceil(contents.length / 2))];
  const shown = contents.slice(-SLOTS.length);

  return (
    <g transform={`translate(${POT.x} ${POT.y})`}>
      {/* Humo y vapor */}
      <g data-steam="" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" opacity="0.7">
        <path d="M-30-24q-12-14 0-28t0-28" />
        <path d="M6-30q12-14 0-28t0-28" />
        <path d="M38-22q-12-14 0-26t0-24" />
      </g>
      {/* Leña y brasas */}
      <ellipse cx="0" cy="96" rx="76" ry="13" fill="#6b3d1c" opacity="0.5" />
      <path d="M-70 100-8 88M70 100 8 88M-52 86 40 102" stroke={INK} strokeWidth="14" strokeLinecap="round" />
      <path d="M-70 100-8 88M70 100 8 88M-52 86 40 102" stroke="#8a5328" strokeWidth="9" strokeLinecap="round" />
      <g transform="translate(0 98)">
        <g data-fire={fire}>
          <Flame x={-54} size={1.15} delay={0} />
          <Flame x={54} size={1.2} delay={0.25} />
          <Flame x={-28} size={0.9} delay={0.4} />
          <Flame x={30} size={0.95} delay={0.1} />
        </g>
      </g>
      {/* Olla */}
      <path d="M-66-4Q-80 72-30 80Q0 86 30 80Q80 72 66-4Z" fill="#343a40" stroke={INK} strokeWidth="3" />
      <path d="M-56 14Q-58 54-30 66" fill="none" stroke="#7c868f" strokeWidth="5" strokeLinecap="round" />
      <path d="M-68 8q-18 2-14 16q3 8 15 4M68 8q18 2 14 16q-3 8-15 4" fill="none" stroke={INK} strokeWidth="6" />
      <ellipse cx="0" cy="-3" rx="69" ry="19" fill="#4b535b" stroke={INK} strokeWidth="3" />
      <ellipse cx="0" cy="-2" rx="60" ry="14" fill={broth} data-broth="" />
      {shown.map((id, i) => (
        <g key={contents.length - shown.length + i} transform={`translate(${SLOTS[i][0]} ${SLOTS[i][1]}) scale(0.48)`}>
          <g data-floating="" style={{ animationDelay: `${(i % 4) * 0.3}s` }}>
            <IngredientShape id={id} />
          </g>
        </g>
      ))}
      <g data-bubbles="" fill="#fff6d6">
        <circle cx="-30" cy="3" r="3" />
        <circle cx="14" cy="6" r="2.500" />
        <circle cx="42" cy="-3" r="3.500" />
      </g>
      {/* Las llamas del frente y las piedras */}
      <g transform="translate(0 106)">
        <g data-fire={fire}>
          <Flame x={-10} size={0.62} delay={0.18} />
          <Flame x={16} size={0.5} delay={0.32} />
        </g>
      </g>
      {[
        [-52, 104, 23],
        [50, 105, 25],
        [2, 116, 20]
      ].map(([x, y, r]) => (
        <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.55} fill="#8d969a" stroke={INK} strokeWidth="2.500" />
      ))}
    </g>
  );
};

/** Dónde flota cada ingrediente dentro de la olla. */
const SLOTS = [
  [-34, -4],
  [24, -7],
  [-6, 2],
  [42, 0],
  [-46, 1],
  [6, -9],
  [-20, 5],
  [26, 4]
];

const MOUTHS: Record<Mood, string> = {
  idle: 'M-7 9q7 5 14 0',
  happy: 'M-9 7q9 11 18 0',
  worried: 'M-7 13q7-7 14 0',
  cheer: 'M-9 7q9 15 18 0Z'
};

/**
 * Quien cocina, con sombrero y delantal; el origen está entre los pies. Con el brazo abajo revuelve la olla y con el
 * brazo arriba lanza el ingrediente.
 */
export const Cook: React.FC<{ mood: Mood; tossing?: boolean }> = ({ mood, tossing }) => (
  <g data-mood={mood} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-16-52-20-4M16-52 20-4" stroke={INK} strokeWidth="17" />
    <path d="M-16-52-20-4M16-52 20-4" stroke="#2f5d8a" strokeWidth="12" />
    <path d="M-28-3h14M14-3h14" stroke={INK} strokeWidth="9" />
    {/* Brazo de atrás */}
    <path d="M-24-104Q-48-88-40-62" fill="none" stroke={INK} strokeWidth="14" />
    <path d="M-24-104Q-48-88-40-62" fill="none" stroke={SKIN} strokeWidth="9" />
    <path d="M-28-116q28-10 56 0l5 68h-66Z" fill="#e5534b" stroke={INK} strokeWidth="3" />
    <path d="M-17-96h34l7 54h-48Z" fill="#fff4dc" stroke={INK} strokeWidth="2.500" />
    <path d="M-17-96-22-112M17-96 22-112M-8-70h16" fill="none" stroke={INK} strokeWidth="2.500" />
    <g transform="translate(0 -142)">
      <circle r="24" fill={SKIN} stroke={INK} strokeWidth="3" />
      {mood === 'cheer' ? (
        <path d="M-13-1q4-6 8 0M5-1q4-6 8 0" fill="none" stroke={INK} strokeWidth="3" />
      ) : (
        <path d="M-9-1h.100M9-1h.100" stroke={INK} strokeWidth="5.500" />
      )}
      {mood === 'worried' && <path d="M-14-10-5-7M14-10 5-7" stroke={INK} strokeWidth="2.500" />}
      <path d={MOUTHS[mood]} fill={mood === 'cheer' ? '#6a1a20' : 'none'} stroke={INK} strokeWidth="2.800" />
      {/* Sombrero */}
      <ellipse cx="0" cy="-17" rx="39" ry="9" fill="#f3e2b3" stroke={INK} strokeWidth="2.500" />
      <path d="M-20-19q0-22 20-22t20 22q-20 7-40 0Z" fill="#f3e2b3" stroke={INK} strokeWidth="2.500" />
      <path d="M-20-23q20 8 40 0" fill="none" stroke={INK} strokeWidth="5" />
    </g>
    {/* Brazo de adelante */}
    {tossing ? (
      <g>
        <path d="M24-104Q52-112 58-146" fill="none" stroke={INK} strokeWidth="14" />
        <path d="M24-104Q52-112 58-146" fill="none" stroke={SKIN} strokeWidth="9" />
      </g>
    ) : (
      <g data-stir="">
        <path d="M24-104Q44-86 62-100" fill="none" stroke={INK} strokeWidth="14" />
        <path d="M24-104Q44-86 62-100" fill="none" stroke={SKIN} strokeWidth="9" />
        {/* Cucharón de palo hasta el caldo */}
        <path d="M54-114 108-104" stroke={INK} strokeWidth="9" />
        <path d="M54-114 108-104" stroke="#c68b4e" strokeWidth="5" />
        <ellipse cx="112" cy="-103" rx="11" ry="7" fill="#c68b4e" stroke={INK} strokeWidth="2.500" />
        <circle cx="63" cy="-101" r="7.500" fill={SKIN} stroke={INK} strokeWidth="2.500" />
      </g>
    )}
  </g>
);

/** El plato servido, para el final. */
export const Bowl: React.FC = () => (
  <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
    <path d="M-42 0q4 34 42 34T42 0Z" fill="#b9602c" />
    <ellipse cx="0" cy="0" rx="43" ry="13" fill="#d9932c" />
    <g transform="translate(-14 -5) scale(0.5)">
      <IngredientShape id="mazorca" />
    </g>
    <g transform="translate(15 -3) scale(0.45)">
      <IngredientShape id="yuca" />
    </g>
    <g transform="translate(1 -9) scale(0.4)">
      <IngredientShape id="cilantro" />
    </g>
  </g>
);
