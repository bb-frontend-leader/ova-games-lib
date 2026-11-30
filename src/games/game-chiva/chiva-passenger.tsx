import { LOOKS } from './lib/constant';

const HAIR = '#2b1b12';

/** El pasajero dibujado con la cintura en el punto (0, 0): mide unas 36 x 58 unidades. Se usa dentro de un SVG. */
export const PassengerShape: React.FC<{ look: number }> = ({ look }) => {
  const { shirt, skin, head } = LOOKS[look % LOOKS.length];

  return (
    <>
      <path d="M-17 0v-11q0-17 17-17t17 17V0Z" fill={shirt} stroke="#1a1a1a" strokeWidth="1.8" />
      <path d="M-5-27 0-19l5-8Z" fill="#ffffff" />
      {head === 'braid' && <path d="M-14-42q-7 14-1 24M14-42q7 14 1 24" stroke={HAIR} strokeWidth="5" fill="none" />}
      <circle cy="-39" r="13" fill={skin} stroke="#1a1a1a" strokeWidth="1.8" />
      <circle cx="-4.5" cy="-40" r="1.8" fill="#1a1a1a" />
      <circle cx="4.5" cy="-40" r="1.8" fill="#1a1a1a" />
      <path d="M-4.5-33.500q4.500 4 9 0" stroke="#1a1a1a" strokeWidth="1.8" fill="none" strokeLinecap="round" />

      {head === 'hat' && (
        // Sombrero vueltiao
        <g stroke="#1a1a1a" strokeWidth="1.8">
          <ellipse cy="-48" rx="20" ry="4.500" fill="#f3e3b5" />
          <path d="M-10-48q0-12 10-12t10 12Z" fill="#f3e3b5" />
          <path d="M-9.500-52h19" strokeWidth="3.500" />
        </g>
      )}
      {head === 'cap' && (
        <path d="M-13-45q1-14 13-14t13 13h7v4h-33Z" fill="#26324d" stroke="#1a1a1a" strokeWidth="1.8" />
      )}
      {(head === 'hair' || head === 'braid') && (
        <path d="M-13.500-39q-3-19 13.500-18t13.500 18q-5-11-13.500-11t-13.500 11Z" fill={HAIR} />
      )}
    </>
  );
};

/** Retrato suelto del pasajero, para el paradero y los puestos. Es decorativo. */
export const Passenger: React.FC<{ look: number; className?: string }> = ({ look, className }) => (
  <svg className={className} viewBox="-22 -62 44 64" aria-hidden="true" focusable="false">
    <PassengerShape look={look} />
  </svg>
);
