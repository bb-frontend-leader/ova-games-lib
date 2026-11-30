import type { BirdId, DecoyId, Side } from './types/types';

/*
 * Los dibujos: ocho aves, tres cosas que engañan, las hojas y la selva de niebla. Cada ave cabe en un cuadro de -50 a
 * 50, mira a la derecha (la cabeza queda a la derecha y la cola a la izquierda) y se posa a la altura 30.
 */

const eye = (x: number, y: number, r = 2.6) => (
  <>
    <circle cx={x} cy={y} r={r} fill="#14100c" />
    <circle cx={x + 0.8} cy={y - 0.8} r={r * 0.3} fill="#ffffff" />
  </>
);

const legs = <path d="M-4 20v10M8 20v10M-8 30h8M4 30h8" stroke="#6b5a48" strokeWidth="2.5" strokeLinecap="round" />;

const BIRDS: Record<BirdId, React.ReactNode> = {
  condor: (
    <>
      {/* Cola ancha */}
      <path d="M-20 6-48 22l2 8-6 4 4 8 30-18Z" fill="#17171c" />
      <path d="M-46 26l24-14M-46 34l26-16M-44 40l26-18" stroke="#f4f4f4" strokeWidth="2.4" />
      {legs}
      <ellipse cx="-4" cy="5" rx="27" ry="18" transform="rotate(-22 -4 5)" fill="#1f1f26" />
      <path d="M-22 6q18-18 36-8-8 22-34 18Z" fill="#101014" />
      <path d="M-16 12q16-4 24-14M-14 18q14-2 22-10" fill="none" stroke="#e9e9ee" strokeWidth="3" />
      {/* Collar y cabeza sin plumas */}
      <ellipse cx="15" cy="-10" rx="12" ry="8" transform="rotate(-35 15 -10)" fill="#ffffff" />
      <path d="M17-14q-1-18 13-18 12 3 8 14-8 8-21 4Z" fill="#a87470" />
      <path d="M22-30q6-12 16-3-6-1-9 4Z" fill="#6d4442" />
      <path d="M36-25q12 0 11 12-3-5-12-4Z" fill="#efe2c2" />
      {eye(30, -24)}
    </>
  ),
  tucan: (
    <>
      <path d="M-14 16-38 42l12 4 22-24Z" fill="#14141a" />
      <ellipse cx="-14" cy="24" rx="8" ry="6" transform="rotate(-40 -14 24)" fill="#d7262b" />
      {legs}
      <ellipse cx="-3" cy="5" rx="19" ry="23" transform="rotate(20 -3 5)" fill="#1b1b22" />
      <circle cx="6" cy="-19" r="13" fill="#1b1b22" />
      <path d="M13-22q12 14 2 28-12 2-12-10 0-14 10-18Z" fill="#ffd530" />
      {/* El pico de colores */}
      <path d="M14-29q24-9 35 6 4 12-3 16-4-8-14-8l-18 1Z" fill="#7cc832" />
      <path d="M14-29q24-9 35 6l-10 1q-9-7-25-3Z" fill="#f28a1b" />
      <path d="M16-17l16-1q8 1 12 7-14 2-27 0Z" fill="#2fa8e0" />
      <path d="M47-21q5 9-1 14-2-6-7-7Z" fill="#c4242c" />
      <circle cx="9" cy="-22" r="5.5" fill="#b9e04a" />
      {eye(9, -22)}
    </>
  ),
  colibri: (
    <>
      <path d="M-10 2-38 14l16-1-12 17 28-19Z" fill="#1464d6" />
      <path d="M-34 14l22-9M-30 27l20-17" stroke="#4fd0ff" strokeWidth="2" />
      <path d="M-4-4q-20-14-16-36 20 6 26 30Z" fill="#7fe3d0" opacity="0.85" />
      <ellipse cx="-2" cy="1" rx="15" ry="9" transform="rotate(-27 -2 1)" fill="#119a70" />
      <ellipse cx="3" cy="5" rx="9" ry="4.5" transform="rotate(-27 3 5)" fill="#d8f6ec" />
      <circle cx="10" cy="-9" r="8.5" fill="#13b58a" />
      <path d="M8-5q8 4 10-5-3 12-12 10Z" fill="#8a3fd1" />
      <path d="M17-12 49-24" stroke="#14100c" strokeWidth="2" strokeLinecap="round" />
      {eye(12, -11, 2.2)}
    </>
  ),
  gallito: (
    <>
      <path d="M-16 12-42 24l6 12 28-14Z" fill="#17171c" />
      {legs}
      <ellipse cx="-2" cy="5" rx="23" ry="19" transform="rotate(-18 -2 5)" fill="#f0591a" />
      <path d="M-24 8q12-18 32-9-6 20-30 17Z" fill="#17171c" />
      <path d="M-24 9q12-10 26-6-8 10-24 10Z" fill="#b9bec4" />
      <circle cx="12" cy="-13" r="13" fill="#f4621c" />
      {/* La cresta redonda */}
      <path d="M-4-16C-6-48 38-48 36-10c-6-3-14-3-18 0-5-8-12-9-22-6Z" fill="#ff7a14" />
      <path d="M1-26q8-18 24-12" fill="none" stroke="#c63c0c" strokeWidth="2.5" />
      <path d="M32-9l8 3-8 4Z" fill="#ffd530" />
      <circle cx="20" cy="-14" r="4.6" fill="#fff1c4" />
      {eye(20, -14, 2.4)}
    </>
  ),
  guacamaya: (
    <>
      <path d="M-12 10-50 44l8 5 40-31Z" fill="#d5202a" />
      <path d="M-50 44l8 5 8-6-6-7Z" fill="#1d6fd0" />
      {legs}
      <ellipse cx="-3" cy="3" rx="18" ry="23" transform="rotate(32 -3 3)" fill="#e1232c" />
      <path d="M-16 0q16-12 24 2-8 18-24 22Z" fill="#ffd02e" />
      <path d="M-18 12q10-6 20 2-10 14-24 18Z" fill="#1d6fd0" />
      <circle cx="11" cy="-18" r="14" fill="#e1232c" />
      <ellipse cx="17" cy="-17" rx="9" ry="10" fill="#fdf6ee" />
      <path d="M13-20h8M12-15h9M14-10h6" stroke="#d5202a" strokeWidth="1" />
      <path d="M21-27q20 1 16 22-2-9-12-9Z" fill="#f0e2c4" />
      <path d="M25-13q9 0 9 6-6 4-10 0Z" fill="#17120e" />
      {eye(17, -21, 2.3)}
    </>
  ),
  barranquero: (
    <>
      {/* La cola de raquetas */}
      <path d="M-14 12-36 34M-8 18-24 40" stroke="#2e6b44" strokeWidth="2.4" fill="none" />
      <g fill="#1f9bc4" stroke="#12232b" strokeWidth="1.6">
        <ellipse cx="-42" cy="39" rx="9" ry="5.5" transform="rotate(-44 -42 39)" />
        <ellipse cx="-28" cy="45" rx="9" ry="5.5" transform="rotate(-60 -28 45)" />
      </g>
      {legs}
      <ellipse cx="-2" cy="5" rx="20" ry="17" transform="rotate(-28 -2 5)" fill="#5c9a35" />
      <ellipse cx="6" cy="10" rx="12" ry="10" fill="#9aa83c" />
      <circle cx="6" cy="9" r="2.6" fill="#17120e" />
      <path d="M-20 8q14-16 28-8-8 14-26 14Z" fill="#2f7a4c" />
      <circle cx="12" cy="-13" r="12.5" fill="#6aa83a" />
      <path d="M0-18q10-18 25-6-12-5-25 6Z" fill="#2fd0e6" stroke="#2fd0e6" strokeWidth="4" strokeLinejoin="round" />
      <path d="M2-15q14-8 24 1-10 8-24-1Z" fill="#14100c" />
      <path d="M23-12q14-1 20 7-10-1-20 0Z" fill="#22201e" />
      <circle cx="15" cy="-14" r="2.4" fill="#c63c2c" />
    </>
  ),
  garza: (
    <>
      <path d="M-12 14-14 46M0 14 6 46M-20 46h9M4 46h10" stroke="#17171c" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M-18 2-42 14l14 0-12 9 28-8Z" fill="#ffffff" stroke="#8fa6ae" strokeWidth="1.4" />
      <ellipse
        cx="-7"
        cy="6"
        rx="21"
        ry="12"
        transform="rotate(-16 -7 6)"
        fill="#ffffff"
        stroke="#8fa6ae"
        strokeWidth="1.4"
      />
      <path d="M-22 8q14-10 30-6" fill="none" stroke="#c3d3d8" strokeWidth="2" />
      {/* El cuello en ese */}
      <path d="M8 2C28-4 2-24 19-33" fill="none" stroke="#8fa6ae" strokeWidth="10" strokeLinecap="round" />
      <path d="M8 2C28-4 2-24 19-33" fill="none" stroke="#ffffff" strokeWidth="7.4" strokeLinecap="round" />
      <circle cx="21" cy="-34" r="6.4" fill="#ffffff" stroke="#8fa6ae" strokeWidth="1.2" />
      <path d="M26-37l24 6-24 3Z" fill="#f5b50a" />
      {eye(22, -35, 1.8)}
    </>
  ),
  carpintero: (
    <>
      <path d="M-8 20-20 48l9-4 3 5 10-26Z" fill="#15151a" />
      {legs}
      <ellipse cx="0" cy="6" rx="14" ry="23" transform="rotate(22 0 6)" fill="#1c1c23" />
      <path d="M4 4q10 8-2 20-10 2-12-4Z" fill="#efe6cf" />
      <path d="M3 9l10 3M0 14l11 3M-4 19l11 3" stroke="#1c1c23" strokeWidth="2" />
      <circle cx="10" cy="-19" r="11" fill="#1c1c23" />
      <path d="M-4-22Q-6-46 6-40l-1-8 10 8 3-5q8 8 4 20-10-8-26 3Z" fill="#e01f26" />
      <path d="M24-15Q10-12 8-4T0 10" fill="none" stroke="#ffffff" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M18-14q8 4 6 6-8 0-10-4Z" fill="#e01f26" />
      <path d="M19-24l25 5-25 4Z" fill="#9aa2a8" />
      <circle cx="15" cy="-21" r="3.8" fill="#fff0b0" />
      {eye(15, -21, 2)}
    </>
  )
};

/** Un ave entera. */
export const Bird = ({ id }: { id: BirdId }) => <g data-bird={id}>{BIRDS[id]}</g>;

const DECOYS: Record<DecoyId, React.ReactNode> = {
  heliconia: (
    <>
      <path d="M0 40V-34" stroke="#3f7d2e" strokeWidth="4" />
      {[-30, -12, 6, 24].map((y, i) => {
        const to = i % 2 ? -1 : 1;

        return (
          <path
            key={y}
            d={`M0 ${y}q${to * 20} 2 ${to * 38}-12 ${-to * 8} 24 ${-to * 38} 24Z`}
            fill="#df2a2a"
            stroke="#ffd530"
            strokeWidth="3"
          />
        );
      })}
    </>
  ),
  mariposa: (
    <>
      <path
        d="M-3-2Q-30-36-42-16q-2 18 38 22ZM3-2q27-34 39-14 2 18-38 22Z"
        fill="#1486f0"
        stroke="#10161f"
        strokeWidth="4"
      />
      <path
        d="M-4 6q-34 2-30 22 20 12 32-16ZM4 6q34 2 30 22-20 12-32-16Z"
        fill="#35b6ff"
        stroke="#10161f"
        strokeWidth="4"
      />
      <path
        d="M0-8v34M-2-8q-4-12-12-14M2-8q4-12 12-14"
        fill="none"
        stroke="#10161f"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </>
  ),
  frutas: (
    <>
      <path d="M-44-24Q0-30 44-16M0-24v14" stroke="#7a5230" strokeWidth="5" fill="none" strokeLinecap="round" />
      {[
        [-20, -4],
        [0, -8],
        [20, -2],
        [-30, 14],
        [-9, 11],
        [12, 13],
        [30, 15],
        [-18, 28],
        [3, 28],
        [-4, 42]
      ].map(([x, y]) => (
        <g key={`${x},${y}`}>
          <circle cx={x} cy={y} r="10.5" fill="#f58a14" stroke="#b85a07" strokeWidth="1.6" />
          <circle cx={x - 3} cy={y - 3} r="3" fill="#ffd28a" />
        </g>
      ))}
    </>
  )
};

export const Decoy = ({ id }: { id: DecoyId }) => <g data-decoy={id}>{DECOYS[id]}</g>;

/** La rama donde se posa lo que se asoma. */
export const Branch = () => (
  <path d="M-54 33Q-10 27 54 32M24 31q8 8 18 9" fill="none" stroke="#74492a" strokeWidth="5" strokeLinecap="round" />
);

const LEAF = 'M-20 0Q-6-15 20 0-6 15-20 0Z';
const GREENS = ['#1f6b3a', '#2f8a45', '#4aa84a', '#185a35'];

/** Dónde va cada hoja del montón: posición, giro y tamaño. */
const CLUMP = [
  [-40, -36, 30, 1.15],
  [-16, -38, 150, 1],
  [-34, -18, -20, 1.3],
  [-12, -16, 40, 1.05],
  [-42, 2, 200, 1.2],
  [-16, 2, -8, 1.25],
  [-34, 20, 35, 1.3],
  [-11, 22, 165, 1.05],
  [-42, 38, -30, 1.15],
  [-17, 40, 12, 1.2],
  [-2, -30, 100, 0.75],
  [0, 10, 75, 0.8],
  [-3, 36, 120, 0.7]
];

/**
 * El montón de hojas que tapa la mitad: al mostrar la cabeza cubre la izquierda, y al mostrar la cola, la derecha. Sin
 * lado, cubre todo. Al tapar solo una mitad, el montón se corre hacia afuera para que se vea bien la otra.
 */
export const Leaves = ({ side }: { side?: Side }) => (
  <g data-leaves={side ?? 'all'}>
    {(side ? [side] : (['head', 'tail'] as Side[])).map((half) => (
      <g key={half} transform={`${half === 'tail' ? 'scale(-1 1)' : ''} ${side ? 'translate(-9 0)' : ''}`.trim()}>
        {CLUMP.map(([x, y, turn, size], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
            <path d={LEAF} fill={GREENS[i % GREENS.length]} stroke="#0f3f26" strokeWidth="1.2" />
            <path d="M-16 0H14" stroke="#8fd07a" strokeWidth="1" opacity="0.6" />
          </g>
        ))}
      </g>
    ))}
  </g>
);

/** Una palma de cera del Quindío, a lo lejos. */
const Palm = ({ x, y, h }: { x: number; y: number; h: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M0 0Q-3-${h / 2} 2-${h}`} stroke="#5f7f72" strokeWidth="4" fill="none" />
    <path
      d={`M2-${h}q-22-8-30 8 18-4 30-8q-14-18-28-14 16 4 28 14q4-22 18-24-8 12-18 24q18-12 30-4-16-2-30 4q20 2 24 18-10-12-24-18Z`}
      fill="#4f786a"
    />
  </g>
);

/** El bosque de niebla: cielo, montañas, palmas, quebrada y plantas. En 600 x 400. */
export const Forest = () => (
  <g>
    <rect x="-20" y="-20" width="640" height="440" fill="#bfe4ee" />
    <circle cx="470" cy="60" r="30" fill="#fff3c4" />
    <path d="M-20 190 90 80l80 74 90-104 110 112 90-80 180 130v80H-20Z" fill="#8fbcb4" />
    <path d="M-20 230 70 150l110 76 130-94 120 92 100-60 110 70v90H-20Z" fill="#6aa08c" />
    <g opacity="0.75">
      <ellipse cx="150" cy="170" rx="170" ry="18" fill="#eef8f6" />
      <ellipse cx="450" cy="205" rx="180" ry="20" fill="#eef8f6" />
    </g>
    <Palm x={236} y={250} h={132} />
    <Palm x={286} y={262} h={96} />
    <Palm x={372} y={246} h={112} />
    <path d="M-20 268q150-52 320-8t320-20v180H-20Z" fill="#3f7d4a" />
    <path d="M330 262q-40 40 6 66t-26 92h86q40-60-4-92t-12-66Z" fill="#8fd2e0" />
    <path d="M-20 330q130-34 260 6 40 30 10 84H-20ZM620 306q-130-24-190 36-30 36-4 78h194Z" fill="#2c6139" />
    {/* Troncos y helechos de los lados */}
    <path d="M-20-20h54q-12 150 12 300t-20 140h-46Z" fill="#5b3d28" />
    <path d="M620-20h-40q14 130-10 260t24 180h26Z" fill="#5b3d28" />
    <g fill="none" stroke="#1d4f2e" strokeWidth="5" strokeLinecap="round">
      <path d="M40 400q4-50-30-70M44 400q14-40 50-50M44 398q0-60 22-86" />
      <path d="M566 400q-4-50 30-70M560 400q-14-40-50-50M560 398q0-60-22-86" />
    </g>
    <g fill="#2f8a45">
      <path d="M-20-20h240q-60 14-70 44-40-24-64 6-30-20-48 10-30-14-58 14ZM620-20H390q50 16 62 42 36-26 62 2 30-22 44 8 34-10 62 18Z" />
    </g>
  </g>
);

/** Las aves que salen volando al fallar. */
export const Flock = () => (
  <g data-flock="" fill="none" stroke="#1d2b33" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
    {[
      [170, 130, 1.1],
      [250, 80, 0.85],
      [330, 150, 1.25],
      [400, 96, 0.75],
      [440, 180, 0.95]
    ].map(([x, y, size], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${size})`}>
        <path d="M-22-8q12-10 22 8 10-18 22-8" style={{ '--i': i } as React.CSSProperties} />
      </g>
    ))}
  </g>
);
