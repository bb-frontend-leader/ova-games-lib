import { wrench } from './lib/layout';

const INK = '#1b2a38';
const SKIN = '#c98a5e';

interface Props {
  mood?: 'ready' | 'happy' | 'muddy';
  /** Giro inicial de la llave. */
  angle?: number;
}

/** El fontanero de la vereda: de pie en (0, 0), con sombrero, overol y su llave. Mide unos 75 de alto. */
export const Worker = ({ mood = 'ready', angle = 0 }: Props) => (
  <g stroke={INK} strokeWidth="2.200" strokeLinejoin="round" strokeLinecap="round">
    <path d="M-6-20v18M6-20v18" fill="none" strokeWidth="8" />
    <path d="M-12 1q0-8 10-5v5ZM2 1v-5q10-3 10 5Z" fill="#3a2a1c" />
    <path d="M-12-44Q0-49 12-44l2 25h-28Z" fill="#ffd34d" />
    <path d="M-9-36H9l3 18h-24Z" fill="#2f6fb0" />
    <path d="M-9-36-7-45M9-36 7-45" fill="none" />
    <path d="M-11-40q-12 6-9 18" fill="none" strokeWidth="5" />
    <circle cx="-20" cy="-21" r="3.500" fill={SKIN} />
    <circle cy="-57" r="12" fill={SKIN} />
    {mood === 'happy' ? (
      <>
        <path d="M-7-59q3-4 6 0M2-59q3-4 6 0" fill="none" />
        <path d="M-6-52q6 9 12 0Z" fill="#7a2a1c" />
      </>
    ) : (
      <>
        <circle cx="-4" cy="-58" r="1.700" fill={INK} stroke="none" />
        <circle cx="5" cy="-58" r="1.700" fill={INK} stroke="none" />
        <path d={mood === 'muddy' ? 'M-4-50q4-4 9 0' : 'M-4-52q4 4 9 0'} fill="none" />
      </>
    )}
    <path d="M-22-65q22 8 44 0l-10-3q-2-13-12-13t-12 13Z" fill="#f1dda6" />
    <path d="M-11-68q11 5 22 0" fill="none" stroke="#a8321f" strokeWidth="3" />

    {mood === 'muddy' && (
      <g fill="#7a5130" strokeWidth="1.200">
        <circle cx="-7" cy="-53" r="3.500" />
        <circle cx="9" cy="-63" r="2.500" />
        <path d="M-9-33q6-6 11 0 8-2 5 7-11 5-16-7Z" />
        <circle cx="6" cy="-12" r="4" />
      </g>
    )}

    {/* El brazo con la llave */}
    <g data-wrench="" transform={wrench(angle).transform}>
      <path d="M10-40q8 2 7 7" fill="none" strokeWidth="5" />
      <path d="M17-34 28-54" fill="none" strokeWidth="7" />
      <path d="M17-34 28-54" fill="none" stroke="#d3dce6" strokeWidth="3.500" />
      <path d="M22-57q-1-9 8-11l-2 7 6 3 5-5q2 10-8 12Z" fill="#d3dce6" />
      <circle cx="17" cy="-34" r="3.800" fill={SKIN} />
    </g>
  </g>
);
