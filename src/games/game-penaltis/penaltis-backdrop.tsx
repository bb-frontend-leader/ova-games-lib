import { GOAL } from './lib/scene';

const CROWD = ['#ffd21f', '#e0393e', '#4c86e8', '#ffffff', '#7ee08a'];

const NET = [
  ...Array.from({ length: 19 }, (_, i) => `M${GOAL.left + i * 20} ${GOAL.top}V${GOAL.ground}`),
  ...Array.from({ length: 8 }, (_, i) => `M${GOAL.left} ${GOAL.top + i * 20}H${GOAL.right}`)
].join('');

/** La tribuna de noche, la cancha y el arco. Es decorativo. */
export const PenaltisBackdrop = () => (
  <g>
    <path d="M-20 0h640v340H-20Z" fill="#14264d" />
    {/* Torres de luz */}
    {[132, 468].map((x) => (
      <g key={x}>
        <circle cx={x} cy="20" r="30" fill="#fff6c9" opacity="0.18" />
        <path d={`M${x - 22} 12h44v16h-44Z`} fill="#fff6c9" stroke="#101c2c" strokeWidth="2" />
        <path d={`M${x} 28v30`} stroke="#8b9bbf" strokeWidth="5" />
      </g>
    ))}
    {/* Público */}
    <path d="M-20 52h640v140H-20Z" fill="#22386b" />
    {Array.from({ length: 6 }, (_, row) =>
      Array.from({ length: 38 }, (__, i) => (
        <circle
          key={`${row}-${i}`}
          cx={-8 + i * 17 + (row % 2) * 8}
          cy={62 + row * 19}
          r="5.500"
          fill={CROWD[(i * 3 + row * 2 + (i % 4)) % CROWD.length]}
          opacity="0.6"
        />
      ))
    )}
    {/* Vallas */}
    <path d="M-20 176h640v28H-20Z" fill="#0d7a4a" />
    <path d="M-20 176h640M-20 204h640" stroke="#ffffff" strokeWidth="3" />
    {/* Césped en franjas */}
    <path d="M-20 204h640v136H-20Z" fill="#2f9b4a" />
    <path d="M-20 224h640v24H-20ZM-20 280h640v34H-20Z" fill="#278a40" />
    <g stroke="#ffffff" strokeWidth="3" fill="none" opacity="0.9">
      <path d={`M-20 ${GOAL.ground}h640`} />
      <path d="M96 208 38 262h524l-58-54" />
      <path d="M226 326q74 -30 148 0" />
    </g>
    <ellipse cx="300" cy="306" rx="9" ry="3.500" fill="#ffffff" />
    {/* Arco */}
    <path d={`M${GOAL.left} ${GOAL.top}H${GOAL.right}V${GOAL.ground}H${GOAL.left}Z`} fill="#0b1834" opacity="0.6" />
    <path d={NET} stroke="#ffffff" strokeWidth="1" opacity="0.35" fill="none" />
    <path
      d={`M${GOAL.left} ${GOAL.ground + 3}V${GOAL.top}H${GOAL.right}V${GOAL.ground + 3}`}
      fill="none"
      stroke="#101c2c"
      strokeWidth="11"
      strokeLinejoin="round"
    />
    <path
      d={`M${GOAL.left} ${GOAL.ground + 3}V${GOAL.top}H${GOAL.right}V${GOAL.ground + 3}`}
      fill="none"
      stroke="#ffffff"
      strokeWidth="6"
      strokeLinejoin="round"
    />
  </g>
);
