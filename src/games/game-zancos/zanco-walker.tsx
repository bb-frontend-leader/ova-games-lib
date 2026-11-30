import { HIP, legPose } from './lib/layout';

import type { Side } from './types/types';

const INK = '#241238';
const SKIN = '#c98a5e';
/** Cada pie tiene el color de su columna de tarjetas. */
const SIDE_COLORS = { left: '#2ec4b6', right: '#ff6b6b' };

/** El sombrero vueltiao, con el centro del ala en (0, 0). */
const Hat = () => (
  <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
    <ellipse rx="23" ry="5.500" fill="#efd9a7" />
    <path d="M-12-1-10-14Q0-19 10-14L12-1Z" fill="#efd9a7" />
    <path d="M-11.500-5Q0-2 11.500-5M-10.500-11Q0-8 10.500-11" fill="none" strokeWidth="2.500" />
    <path d="M-19 1Q0 6 19 1" fill="none" strokeDasharray="4 3" />
  </g>
);

/** La cabeza, centrada en (0, 0) y mirando a la derecha. */
const Head = ({ dizzy }: { dizzy: boolean }) => (
  <>
    <g stroke={INK} strokeWidth="2">
      <circle r="14" fill={SKIN} />
      <path d="M-14 1Q-18-14 0-14Q-8-8-7 3Z" fill="#20130c" />
    </g>
    {dizzy ? (
      <g stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none">
        <path d="m1-5 5 5m0-5-5 5" />
        <circle cx="6" cy="7" r="2.500" />
      </g>
    ) : (
      <>
        <circle cx="6" cy="-2" r="2.200" fill={INK} />
        <path d="M3 6q5 4 9-1" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </>
    )}
  </>
);

/** Una pierna sobre su zanco. La izquierda va atrás (más oscura) y la derecha adelante. */
const Leg = ({ side, lifted }: { side: Side; lifted: boolean }) => {
  const dir = side === 'left' ? -1 : 1;
  const foot = dir * 13;
  const color = SIDE_COLORS[side];
  const pole = `M${foot} -2L${dir * 9} -146`;

  return (
    <g data-leg={side} transform={legPose(0).transform}>
      <path d={pole} stroke={INK} strokeWidth="10" strokeLinecap="round" />
      <path d={pole} stroke="#b57a3f" strokeWidth="6" strokeLinecap="round" />
      <path d={`M${foot} -4L${dir * 11} -80`} stroke={color} strokeWidth="6" strokeDasharray="13 12" />
      {lifted && <path d={pole} stroke="#ffe066" strokeWidth="2.500" strokeLinecap="round" />}
      <path d={`M${dir * 5} ${HIP}L${dir * 11} -104`} stroke={INK} strokeWidth="17" strokeLinecap="round" />
      <path
        d={`M${dir * 5} ${HIP}L${dir * 11} -104`}
        stroke={side === 'left' ? '#8f2f52' : '#c2415f'}
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path d={`M${dir * 6} -150L${dir * 10} -112`} stroke="#ffd23f" strokeWidth="3" strokeDasharray="5 7" />
      {/* El estribo y el zapato */}
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d={`M${foot - 10} -98h24v8h-24Z`} fill={color} />
        <path d={`M${foot - 8} -98q0-12 10-11l11 5q4 3 1 6Z`} fill="#3b2a22" />
      </g>
      <path d={`M${dir * 6 - 6} -138h12`} stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
};

/** Un brazo extendido para guardar el equilibrio. */
const Arm = ({ dir }: { dir: -1 | 1 }) => (
  <g data-arm={dir} transform={`rotate(0 ${dir * 11} -200)`}>
    <path d={`M${dir * 10} -200Q${dir * 27} -196 ${dir * 37} -181`} fill="none" stroke={INK} strokeWidth="11" />
    <path d={`M${dir * 10} -200Q${dir * 27} -196 ${dir * 37} -181`} fill="none" stroke="#ffd23f" strokeWidth="7" />
    <circle cx={dir * 38} cy="-180" r="5" fill={SKIN} stroke={INK} strokeWidth="2" />
  </g>
);

interface Props {
  /** Pie que está en el aire. */
  lifted?: Side | null;
  dizzy?: boolean;
}

/** Quien camina en zancos, con los pies del zanco en el suelo (0, 0) y unos 250 de alto. */
export const Walker = ({ lifted = null, dizzy = false }: Props) => (
  <>
    <Leg side="left" lifted={lifted === 'left'} />
    <Leg side="right" lifted={lifted === 'right'} />
    <Arm dir={-1} />
    <g stroke={INK} strokeWidth="2.500" strokeLinejoin="round">
      <path d={`M-14 ${HIP + 3}-12-203Q0-211 12-203L14 ${HIP + 3}Z`} fill="#ffd23f" />
      <path d="M-12-203 13-170v6L-13-195Z" fill="#3a6ff0" />
      <path d={`M-14 ${HIP - 3}H14v8h-28Z`} fill="#e63946" />
    </g>
    <Arm dir={1} />
    <g transform="translate(0 -221)">
      <Head dizzy={dizzy} />
      <g transform="translate(0 -10)">
        <Hat />
      </g>
    </g>
  </>
);

/** Quien se cayó: sentado en la calle, con los zancos tirados al lado y el sombrero en el suelo. */
export const Fallen = () => (
  <g transform="translate(-20 0)">
    {[
      { d: 'M-40-4 54-16', color: SIDE_COLORS.left },
      { d: 'M-28-22 58-2', color: SIDE_COLORS.right }
    ].map(({ d, color }) => (
      <g key={color} strokeLinecap="round">
        <path d={d} stroke={INK} strokeWidth="10" />
        <path d={d} stroke="#b57a3f" strokeWidth="6" />
        <path d={d} stroke={color} strokeWidth="6" strokeDasharray="13 12" strokeLinecap="butt" />
      </g>
    ))}
    <path d="M-12-14Q12-40 34-12" fill="none" stroke={INK} strokeWidth="17" strokeLinecap="round" />
    <path d="M-12-14Q12-40 34-12" fill="none" stroke="#c2415f" strokeWidth="13" strokeLinecap="round" />
    <path d="M28-16q14-6 18 6l-12 4Z" fill="#3b2a22" stroke={INK} strokeWidth="2" />
    <g stroke={INK} strokeWidth="2.500" strokeLinejoin="round">
      <path d="M-28-8-30-46Q-17-54-6-46L0-10Z" fill="#ffd23f" />
      <path d="M-30-40-2-18l1 7-29-22Z" fill="#3a6ff0" />
    </g>
    <path d="M-26-42Q-46-30-44-8" fill="none" stroke={INK} strokeWidth="11" />
    <path d="M-26-42Q-46-30-44-8" fill="none" stroke="#ffd23f" strokeWidth="7" />
    <circle cx="-44" cy="-7" r="5" fill={SKIN} stroke={INK} strokeWidth="2" />
    <g transform="translate(-17 -63) rotate(-10)">
      <Head dizzy />
    </g>
    <g transform="translate(46 -34) rotate(24)">
      <Hat />
    </g>
  </g>
);

/** Estrellitas del golpe, centradas en (0, 0). */
export const Stars = () => (
  <g fill="#ffe066" stroke={INK} strokeWidth="1.500" strokeLinejoin="round">
    {[
      [-22, 4, 1],
      [0, -8, 1.35],
      [22, 3, 0.9]
    ].map(([x, y, s]) => (
      <path
        key={x}
        transform={`translate(${x} ${y}) scale(${s})`}
        d="M0-8 2.300-2.500 8-2 3.500 1.800 5 7.500 0 4.400-5 7.500-3.500 1.800-8-2-2.300-2.500Z"
      />
    ))}
  </g>
);
