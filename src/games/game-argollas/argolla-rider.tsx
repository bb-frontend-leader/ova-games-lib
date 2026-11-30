import { hop, lanceAt, rear } from './lib/layout';

import css from './game-argollas.module.css';

const INK = '#24160c';
const COAT = '#a5602d';
const FAR = '#77431f';

/** Las cuatro patas: trazo, color y el punto (cadera u hombro) sobre el que giran al galopar. */
const FAR_LEGS = [
  { id: 'a', d: 'M-44-88-36-46-46-7', hoof: [-46, -6], origin: '-44px -88px' },
  { id: 'b', d: 'M36-88 52-50 50-7', hoof: [50, -6], origin: '36px -88px' }
];
const NEAR_LEGS = [
  { id: 'c', d: 'M-54-90-68-46-58-7', hoof: [-58, -6], origin: '-54px -90px' },
  { id: 'd', d: 'M26-90 34-46 26-7', hoof: [26, -6], origin: '26px -90px' }
];

const Legs = ({ legs, color }: { legs: typeof FAR_LEGS; color: string }) => (
  <>
    {legs.map(({ id, d, hoof: [x, y], origin }) => (
      <g key={id} className={css.leg} data-leg={id} style={{ transformOrigin: origin }}>
        <path d={d} fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} fill="none" stroke={color} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${x - 8} ${y - 3}h16l3 9h-22Z`} fill={INK} />
      </g>
    ))}
  </>
);

interface Props {
  mood?: 'ready' | 'happy' | 'sad';
  /** Giro inicial de la lanza. En el juego lo mueve la animación, así que no debe cambiar. */
  angle?: number;
  /** Color de la cinta de la argolla ensartada; sin color, la lanza va vacía. */
  prize?: string;
}

const MOUTHS = { ready: 'M0-181h8', happy: 'M-1-183q5 7 10 0Z', sad: 'M0-179q4-5 8 0' };

/**
 * El jinete sanjuanero y su caballo, mirando a la derecha, con los cascos en el origen. Los grupos `data-rear`,
 * `data-hop` y `data-lance` los mueve la animación.
 */
export const Rider: React.FC<Props> = ({ mood = 'ready', angle = 26, prize }) => (
  <g data-rear="" transform={rear(0)}>
    <g data-hop="" transform={hop(0)}>
      <g className={css.horse}>
        <Legs legs={FAR_LEGS} color={FAR} />

        <path
          className={css.tail}
          d="M-64-110q-38 0-44 56q14-12 24-9q-4-24 26-29Z"
          fill="#3a2314"
          stroke={INK}
          strokeWidth="2.500"
        />

        <g fill={COAT} stroke={INK} strokeWidth="3" strokeLinejoin="round">
          <path d="M22-126Q40-152 52-174l24 8q0 34-14 64Z" />
          <path d="M-68-108q8-28 44-22q34 8 58-8q24-4 30 20q2 34-26 44q-44 12-88 2q-28-10-18-36Z" />
          <path d="M56-178l-3-20 14 13Z" />
          <path d="M50-170q6-20 24-16l26 28q6 13-7 17q-13 2-21-10l-22-7Z" />
        </g>
        <path d="M56-182q-20 18-26 38l-14 20q16-2 22-12l18-28q0-8 8-14Z" fill="#3a2314" stroke={INK} strokeWidth="2" />
        <circle cx="74" cy="-167" r="3.500" fill={INK} />
        <circle cx="95" cy="-148" r="2.500" fill={INK} />
        <path d="M70-181 85-142M85-142Q56-124 22-139" fill="none" stroke="#3a1d10" strokeWidth="3" />

        <Legs legs={NEAR_LEGS} color={COAT} />

        {/* El pellón */}
        <path d="M-36-128q24 8 48-2l5 33q-26 11-52 2Z" fill="#c22536" stroke={INK} strokeWidth="2.500" />
        <path d="M-33-104q22 8 47-1" fill="none" stroke="#ffd23f" strokeWidth="4" />

        {/* El jinete: pantalón, camisa blanca, rabo de gallo y sombrero */}
        <path d="M-10-128 12-101 3-76" fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" />
        <path d="M-10-128 12-101 3-76" fill="none" stroke="#2b3f63" strokeWidth="11" strokeLinecap="round" />
        <path d="M-5-77h14l5 9H-3Z" fill={INK} />
        <path d="M-22-128q-4-34 10-48h18q12 12 10 46Z" fill="#fdfbf4" stroke={INK} strokeWidth="2.500" />
        <path d="M-12-175h21l-9 22Z" fill="#d62839" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M-22-132h38" stroke="#2f7d46" strokeWidth="6" />
        <circle cy="-188" r="14" fill="#c98a5c" stroke={INK} strokeWidth="2.500" />
        <circle cx="2" cy="-190" r="2" fill={INK} />
        <circle cx="9" cy="-190" r="2" fill={INK} />
        <path
          d={MOUTHS[mood]}
          fill={mood === 'happy' ? INK : 'none'}
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <g stroke={INK} strokeWidth="2.500" strokeLinejoin="round">
          <ellipse cx="-1" cy="-199" rx="28" ry="6" fill="#eccb73" />
          <path d="M-16-200q1-21 15-21t15 21q-15 5-30 0Z" fill="#eccb73" />
          <path d="M-15-204q14 4 28 0" fill="none" stroke="#c22536" strokeWidth="4.500" />
        </g>

        <path d="M-1-166 0-145 20-140" fill="none" stroke={INK} strokeWidth="12" strokeLinecap="round" />
        <path d="M-1-166 0-145 20-140" fill="none" stroke="#fdfbf4" strokeWidth="8" strokeLinecap="round" />

        {/* La lanza */}
        <g data-lance="" transform={lanceAt(angle)}>
          <path d="M-17-111 108-209" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M-17-111 108-209" stroke="#d9a45b" strokeWidth="3.500" strokeLinecap="round" />
          <path d="m103-210 12-5-6 12Z" fill="#cfd8dc" stroke={INK} strokeWidth="1.500" />
          {prize && (
            <g data-prize="" transform="translate(94 -198)">
              <path d="M-4 12q-16 14-34 12l9 8-12 8q30 2 44-22Z" fill={prize} stroke={INK} strokeWidth="2" />
              <circle r="13" fill="none" stroke={INK} strokeWidth="8" />
              <circle r="13" fill="none" stroke="#ffd23f" strokeWidth="4.500" />
            </g>
          )}
          <circle cx="20" cy="-140" r="6" fill="#c98a5c" stroke={INK} strokeWidth="2" />
        </g>
      </g>
    </g>
  </g>
);
