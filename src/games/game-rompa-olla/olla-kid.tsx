import { ARM, SHOULDER, swing } from './lib/layout';

const INK = '#2f1708';
const SKIN = '#c98a5e';

interface Props {
  /** Tiene la venda puesta. */
  blind?: boolean;
  /** Le cayó agua o harina. */
  soaked?: 'water' | 'flour' | null;
  /** Inclinación inicial del brazo con el palo. */
  arm?: number;
}

/** Quien rompe las ollas: de pie en (0, 0), con la venda, el palo y unos 115 de alto. */
export const Kid = ({ blind = true, soaked = null, arm = ARM.rest }: Props) => (
  <g stroke={INK} strokeWidth="2.500" strokeLinejoin="round" strokeLinecap="round">
    <path d="M-9-42-15-4M7-42 13-4" fill="none" strokeWidth="13" />
    <path d="M-9-42-15-4M7-42 13-4" fill="none" stroke="#3d4a66" strokeWidth="9" />
    <path d="M-24 0q1-8 12-6l1 6ZM6 0l1-6q12-2 14 6Z" fill="#e9d3a2" />
    <path d="M-10-76Q-20-62-22-50" fill="none" strokeWidth="10" />
    <path d="M-10-76Q-20-62-22-50" fill="none" stroke="#ffffff" strokeWidth="6" />
    <circle cx="-23" cy="-47" r="5" fill={SKIN} />
    <path d="M-13-80Q0-86 13-80L15-40H-15Z" fill="#ffffff" />
    <path d="M-15-45h30v7h-30Z" fill="#2fa56b" />
    <path d="M-9-80 0-66 9-80" fill="#e0306a" />

    {/* La cabeza */}
    <g>
      <circle cy="-98" r="17" fill={SKIN} />
      <path d="M-17-99Q-21-121 2-117Q20-119 17-99Q10-110 0-108Q-10-110-17-99Z" fill="#231208" />
      <path d="M-6-88q7 7 14-1" fill="none" />
      {blind ? (
        <g data-blind="">
          <path d="M-18-106Q0-111 18-106v10Q0-101-18-96Z" fill="#e0306a" />
          <path d="M-17-101-31-108-26-96-33-90-17-96Z" fill="#e0306a" />
        </g>
      ) : (
        <>
          <circle cx="-5" cy="-100" r="2.200" fill={INK} stroke="none" />
          <circle cx="7" cy="-100" r="2.200" fill={INK} stroke="none" />
        </>
      )}
    </g>

    {soaked === 'water' && (
      <g data-soaked="" fill="#7fd0ff" strokeWidth="1.500">
        {[
          [-14, -118],
          [3, -124],
          [16, -112],
          [-20, -82],
          [19, -74],
          [-2, -62]
        ].map(([x, y]) => (
          <path key={x} d={`M${x} ${y - 7}q7 9 0 12-7-3 0-12Z`} />
        ))}
      </g>
    )}
    {soaked === 'flour' && (
      <g data-soaked="" fill="#fffaf0" strokeWidth="1.500">
        <path d="M-19-104q-3-17 12-16 8-9 17 0 13 2 9 15-7-7-12-3-7-8-13 0-7-5-13 4Z" />
        <circle cx="9" cy="-90" r="4" />
        <path d="M-14-76q8-9 13 0 9-5 11 5-12 8-24-5ZM-6-56q6-5 10 1-4 6-10-1Z" />
      </g>
    )}

    {/* El brazo con el palo, apuntando hacia arriba antes de girarlo */}
    <g data-arm="" transform={swing(arm).transform}>
      <path d={`M${SHOULDER.x} ${SHOULDER.y}v-26`} fill="none" strokeWidth="11" />
      <path d={`M${SHOULDER.x} ${SHOULDER.y}v-26`} fill="none" stroke="#ffffff" strokeWidth="7" />
      <path d={`M${SHOULDER.x} ${SHOULDER.y - 20}v-72`} fill="none" strokeWidth="9" />
      <path d={`M${SHOULDER.x} ${SHOULDER.y - 20}v-72`} fill="none" stroke="#d9a85c" strokeWidth="5" />
      <circle cx={SHOULDER.x} cy={SHOULDER.y - 29} r="6" fill={SKIN} />
    </g>
  </g>
);
