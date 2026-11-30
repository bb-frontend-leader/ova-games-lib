import { PIVOT, RADIUS } from './lib/geometry';

import css from './game-coca.module.css';

const INK = '#3a2414';

/** Cómo está el jugador: se le nota en la cara. */
export type Mood = 'idle' | 'focus' | 'happy' | 'oops';

/** El patio: la pared con dibujos de tiza y el piso de baldosas. */
export const Yard: React.FC = () => (
  <g>
    <path d="M-60-60h720v370H-60Z" fill="#f4c794" />
    <path d="M-60-60h720v62H-60Z" fill="#a8defa" />
    <path d="M-60 2h720v12H-60Z" fill="#b86a45" />
    {/* Dibujos de tiza */}
    <g fill="none" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={0.75}>
      <circle cx="62" cy="68" r="17" />
      <path d="M62 40v-11M62 96v11M34 68H23M90 68h11M42 48l-8-8M82 88l8 8M82 48l8-8M42 88l-8 8" />
      <path d="M40 232h34v-32H40Zm0-32h34v-32H40Zm-17-32h34v-32H23Zm34 0h34v-32H57Z" />
      <path d="M245 52c-10-18-38-4-22 14l22 20 22-20c16-18-12-32-22-14Z" />
      <path d="m528 190 9 20 22 2-17 15 5 22-19-12-19 12 5-22-17-15 22-2Z" />
    </g>
    <path d="M-60 292h720v18H-60Z" fill="#b86a45" />
    <path d="M-60 310h720v150H-60Z" fill="#d6ccbc" />
    <path
      d="M-60 346h720M-60 386h720M40 310 5 460M140 310l-24 150M240 310l-10 150M340 310v150M440 310l10 150M540 310l24 150"
      fill="none"
      stroke="#b9ac98"
      strokeWidth={2}
    />
  </g>
);

/** El tablero de la pared: una raya de tiza por cada encajada, en grupos de cinco. */
export const Tally: React.FC<{ count: number; label: string }> = ({ count, label }) => {
  const marks = Math.min(count, 15);

  return (
    <g>
      <rect x="414" y="30" width="132" height="94" rx="6" fill="#1f5a48" stroke="#8a5a30" strokeWidth={7} />
      <text x="480" y="52" textAnchor="middle" fontSize="15" fontWeight="800" fill="#ffffff">
        {label}
      </text>
      {Array.from({ length: marks }, (_, i) => {
        const group = Math.floor(i / 5);
        const at = i % 5;
        const x = 428 + group * 38;

        return (
          <path
            key={i}
            data-mark=""
            d={at === 4 ? `M${x - 4} 92 ${x + 28} 68` : `M${x + at * 8} 64v32`}
            fill="none"
            stroke="#ffffff"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        );
      })}
      <text x="480" y="115" textAnchor="middle" fontSize="15" fontWeight="800" fill="#ffd95a">
        {count}
      </text>
    </g>
  );
};

const MOUTH: Record<Mood, React.ReactNode> = {
  idle: <path d="M174 174q12 9 24 0" fill="none" />,
  focus: (
    <>
      <path d="M175 175h22" fill="none" />
      <path d="M188 176q10 14 12 1Z" fill="#e8766a" />
    </>
  ),
  happy: <path d="M170 170q16 28 32 0Z" fill="#ffffff" />,
  oops: <ellipse cx="187" cy="178" rx="8" ry="10" fill="#6b2a1c" />
};

/** Quien juega: de uniforme, con el brazo estirado y la coca en la mano. */
export const Player: React.FC<{ mood: Mood }> = ({ mood }) => (
  <g data-player={mood} stroke={INK} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="178" cy="374" rx="70" ry="8" fill="#000000" opacity={0.15} stroke="none" />
    <path d="m150 282-6 78h26l8-56 8 56h26l-8-78Z" fill="#b9774e" />
    <path d="M144 355h28v18h-38q0-14 10-18ZM184 355h28q12 4 12 18h-38Z" fill="#2b2b2b" />
    <path d="M144 262h70l6 52h-30l-11-28-11 28h-30Z" fill="#23345c" />
    {/* El brazo que cuelga */}
    <path d="M148 206q-34 24-26 70l16 2q0-34 26-48Z" fill="#b9774e" />
    <path d="M146 198q34-14 68 0l4 70h-76Z" fill="#2f6fd0" />
    <path d="m166 194 14 18 14-18" fill="#ffffff" />
    <circle cx="180" cy="150" r="42" fill="#b9774e" />
    <path d="M138 150q-4-52 44-48 44 2 40 44-18-6-24-22-20 22-60 26Z" fill="#2c1a12" />
    <g data-eyes="">
      {mood === 'happy' ? (
        <path d="M168 152q6-9 12 0M194 152q6-9 12 0" fill="none" />
      ) : (
        <>
          <circle cx="175" cy="150" r={mood === 'oops' ? 6 : 4.5} fill={INK} stroke="none" />
          <circle cx="200" cy="150" r={mood === 'oops' ? 6 : 4.5} fill={INK} stroke="none" />
        </>
      )}
    </g>
    {MOUTH[mood]}
    <circle cx="164" cy="165" r="6" fill="#e8766a" opacity={0.55} stroke="none" />
  </g>
);

/** El palo de la coca y la mano que lo sostiene (van delante del jugador y detrás de la bola). */
export const Handle: React.FC = () => (
  <g stroke={INK} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
    <path d="M198 206q42 26 96 18h36v24h-40q-62 6-100-20Z" fill="#b9774e" />
    <path d="M196 200q22 10 34 20l-12 22q-18-6-30-22Z" fill="#2f6fd0" />
    {/* Punta, copa y mango */}
    <path d="m337 102 6 0 6 62h-18Z" fill="#e6b070" />
    <path d="M314 160h52l-12 30h-28Z" fill="#c98d4f" />
    <path d="M328 190h24l-4 72q-8 9-16 0Z" fill="#c98d4f" />
    <path d="M321 170h38M330 247h20" fill="none" stroke="#8a5a30" />
    <rect x="316" y="212" width="42" height="38" rx="15" fill="#b9774e" />
    <path d="M322 224h28M322 236h28" fill="none" />
    <circle cx={PIVOT.x} cy={PIVOT.y} r="4" fill="#ffffff" />
  </g>
);

/** La bola, dibujada en su centro con el hoyo arriba. */
export const Ball: React.FC = () => (
  <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
    <circle data-halo="" className={css.halo} r={RADIUS + 9} fill="#fff3a6" stroke="#ffb300" />
    <circle r={RADIUS} fill="#e8452f" />
    <path d="M-29-8Q0 2 29-8L29 8Q0 18-29 8Z" fill="#ffd95a" />
    <path d="M-24 17Q0 26 24 17" fill="none" stroke="#1d8f8a" strokeWidth={6} />
    <ellipse cy={-RADIUS + 6} rx="11" ry="6" fill="#4a1f0c" />
    <circle cx="-14" cy="-13" r="5" fill="#ffffff" opacity={0.65} stroke="none" />
  </g>
);

/** Los compañeros que miran y celebran. */
export const Friend: React.FC<{ x: number; shirt: string; hair: string; cheer: boolean }> = ({
  x,
  shirt,
  hair,
  cheer
}) => (
  <g transform={`translate(${x} 0)`}>
    <g data-friend={cheer || undefined} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cy="344" rx="26" ry="5" fill="#000000" opacity={0.15} stroke="none" />
      <path d="M-9 310v30M9 310v30" fill="none" stroke="#23345c" strokeWidth={9} />
      <path
        d={cheer ? 'M-14 272-28 238M14 272 28 238' : 'M-14 272-26 304M14 272 26 304'}
        fill="none"
        stroke="#b9774e"
        strokeWidth={8}
      />
      <path d="M-17 264h34l5 50h-44Z" fill={shirt} />
      <circle cy="246" r="21" fill="#c98a60" />
      <path d="M-21 244q-2-28 21-25 23-3 21 25-10-4-14-12-10 12-28 12Z" fill={hair} />
      <circle cx="-7" cy="247" r="2.6" fill={INK} stroke="none" />
      <circle cx="8" cy="247" r="2.6" fill={INK} stroke="none" />
      <path d={cheer ? 'M-8 255q8 12 16 0Z' : 'M-6 257q6 4 12 0'} fill={cheer ? '#ffffff' : 'none'} />
    </g>
  </g>
);
