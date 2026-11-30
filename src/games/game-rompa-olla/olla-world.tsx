import { GROUND, HEIGHT } from './lib/layout';

const INK = '#2f1708';

/** El patio de la finca: cielo, montañas, la casa de bahareque y el piso de tierra. */
export const Patio: React.FC = () => (
  <g>
    <rect width="560" height={HEIGHT} fill="#aee1fb" />
    <path d="M0 170q80-72 170-20t160-22q80-40 230 26v62H0Z" fill="#8cc08a" />
    <path d="M0 196q120-48 240-8t320-14v44H0Z" fill="#5fa56a" />
    {/* La casa, al fondo y en tonos suaves para que no compita con las ollas */}
    <g stroke="#5c3a24" strokeWidth="2" strokeLinejoin="round">
      <path d="M118 164h164v60H118Z" fill="#f6ead2" />
      <path d="M104 166 122 138h156l18 28Z" fill="#b5603a" />
      <path d="M118 204h164v20H118Z" fill="#5f86a8" />
      <path d="M142 180h24v44h-24ZM234 178h28v22h-28Z" fill="#2f7a5b" />
      <path d="M188 178h28v22h-28Z" fill="#2f7a5b" />
    </g>
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M362 224q10-44 2-70" fill="none" stroke="#7a5230" strokeWidth="7" />
      <path
        d="M364 156q-34-18-50 6 26-10 50-6q-12-34-40-30 30 6 40 30q10-36 40-32-28 8-40 32q34-16 48 10-24-14-48-10Z"
        fill="#3f8f4f"
      />
    </g>
    <path d={`M0 224h560v${HEIGHT - 224}H0Z`} fill="#d9a566" />
    <path
      d="M0 224h560M24 246h18M96 268h26M210 240h14M300 270h22M404 244h18M488 264h28"
      stroke="#a8743c"
      strokeWidth="2.500"
    />
  </g>
);

/** Dos guaduas y la cuerda de la que cuelgan las ollas. */
export const Rope: React.FC<{ places: number[]; width: number; y: number }> = ({ places, width, y }) => {
  const knots = [0, ...places, width];

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path
        d={knots.reduce((d, x, i) => (i ? `${d}Q${(x + knots[i - 1]) / 2} ${y + 9} ${x} ${y}` : `M${x} ${y}`), '')}
        fill="none"
        stroke="#6b4423"
        strokeWidth="3.500"
      />
      {[4, width - 4].map((x) => (
        <g key={x}>
          <path d={`M${x} ${y - 14}V${GROUND - 20}`} stroke={INK} strokeWidth="9" />
          <path d={`M${x} ${y - 14}V${GROUND - 20}`} stroke="#c9b45a" strokeWidth="6" />
          <path d={`M${x - 4} ${y + 40}h8M${x - 4} ${y + 100}h8M${x - 4} ${y + 160}h8`} stroke={INK} strokeWidth="2" />
        </g>
      ))}
    </g>
  );
};

/** Alguien del público, de pie en (0, 0). */
export const Fan: React.FC<{ shirt: string }> = ({ shirt }) => (
  <g stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
    <path d="M-5-18v17M5-18v17" fill="none" strokeWidth="6" />
    <path d="M-11-18Q-13-40 0-40T11-18Z" fill={shirt} />
    <path d="M-9-32-19-46M9-32 19-46" fill="none" strokeWidth="4" />
    <circle cy="-50" r="11" fill="#c98a5e" />
    <path d="M-17-56h34l-9-3q-8-12-16 0Z" fill="#efd9a7" />
    <circle cx="-4" cy="-50" r="1.600" fill={INK} stroke="none" />
    <circle cx="4" cy="-50" r="1.600" fill={INK} stroke="none" />
    <path d="M-4-45q4 4 8 0" fill="none" />
  </g>
);
