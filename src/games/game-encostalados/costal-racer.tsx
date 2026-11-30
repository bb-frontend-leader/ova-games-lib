/** Un competidor metido en su costal. Es decorativo: vive dentro de un SVG con `aria-hidden`. */
const SKIN = '#c9885a';

interface Props {
  shirt: string;
  hair: string;
  /** Texto cosido en el costal. */
  name: string;
  /** Cara de susto (tras caerse o tropezar). */
  dizzy?: boolean;
}

/** Los pies quedan en (0, 0) y mira a la derecha. */
export const Racer: React.FC<Props> = ({ shirt, hair, name, dizzy }) => (
  <g stroke="#2d1328" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round">
    {/* Tronco y brazo de atrás */}
    <path d="M-12-56q-2-24 14-24t14 24Z" fill={shirt} />

    {/* Cabeza */}
    <circle cx="4" cy="-92" r="15" fill={SKIN} />
    <path d="M-11-93q-1-19 17-18t14 13q-10-5-15-3-5 8-16 8Z" fill={hair} />
    {dizzy ? (
      <path d="m7-97 6 6m0-6-6 6M7-83q5-4 9 0" fill="none" strokeWidth="2.200" />
    ) : (
      <>
        <circle cx="11" cy="-94" r="2.600" fill="#2d1328" stroke="none" />
        <path d="M7-85q5 5 10-1" fill="none" strokeWidth="2.200" />
      </>
    )}
    <circle cx="3" cy="-87" r="3.200" fill="#e7907a" stroke="none" />

    {/* El costal de fique, con los pies marcados abajo */}
    <path d="M-20-54q22 8 44 0 5 24 1 47 4 9-8 8-7 5-15 0-8 5-15 0-12 1-8-8-4-23 1-47Z" fill="#cf9f5c" />
    <path d="M-20-54q22 9 44 0l1 7q-23 9-46 0Z" fill="#e7c385" />
    <path d="M-15-38q16 5 33 0M-16-12q17 5 36 0M-9-44v36M13-44v36" fill="none" stroke="#a57835" strokeWidth="1.500" />
    <rect x="-17" y="-33" width="38" height="15" rx="3" fill="#fff6e0" strokeWidth="1.500" />
    <text
      x="2"
      y="-22"
      textAnchor="middle"
      fontSize="11"
      fontWeight="900"
      fill="#2d1328"
      stroke="none"
      textLength={name.length > 4 ? 32 : undefined}
      lengthAdjust="spacingAndGlyphs"
    >
      {name}
    </text>

    {/* El brazo de adelante sostiene el borde */}
    <path d="M-1-71 17-66 17-54" fill="none" stroke="#2d1328" strokeWidth="9" />
    <path d="M-1-71 17-66" fill="none" stroke={shirt} strokeWidth="5" />
    <path d="M17-66v12" fill="none" stroke={SKIN} strokeWidth="5" />
    <circle cx="17" cy="-52" r="4.500" fill={SKIN} strokeWidth="2" />
  </g>
);

const STAR = 'm0-7 2 5 5 .5-4 3.500 1.500 5-4.500-3-4.500 3 1.500-5-4-3.500 5-.5Z';

/** Estrellitas del golpe, centradas en (0, 0). */
export const Stars: React.FC = () => (
  <g fill="#ffd60a" stroke="#2d1328" strokeWidth="1.500" strokeLinejoin="round">
    <path d={STAR} transform="translate(-20 4)" />
    <path d={STAR} transform="translate(0 -9) scale(1.250)" />
    <path d={STAR} transform="translate(21 3)" />
  </g>
);
