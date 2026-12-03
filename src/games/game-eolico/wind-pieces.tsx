/** Los dibujos del terreno. Los colores van en atributos para que también sirvan sueltos. */
import type { Block } from './types/types';

const INK = '#2b1640';

/** Un aspa que sale del eje hacia arriba. */
const blade = (length: number) =>
  `M-1.700 0C-3.200 ${-length * 0.35}-1.200 ${-length * 0.85} 0 ${-length}C1.400 ${-length * 0.75} 2.200 ${-length * 0.3} 1.700 0Z`;

/** Las aspas con su eje, centradas en (0, 0). */
export const Rotor = ({ length, angle = 0 }: { length: number; angle?: number }) => (
  <>
    {/* `data-blades` es lo que gira */}
    <g data-blades="">
      <g transform={`rotate(${angle})`}>
        {[0, 120, 240].map((turn) => (
          <path
            key={turn}
            d={blade(length)}
            transform={`rotate(${turn})`}
            fill="#ffffff"
            stroke={INK}
            strokeWidth="1.200"
            strokeLinejoin="round"
          />
        ))}
      </g>
    </g>
    <circle r="2.600" fill="#c2185b" stroke={INK} strokeWidth="1.200" />
  </>
);

/** Un aerogenerador apoyado en (0, 0): la torre grande es más alta y de aspas más largas. */
export const Tower = ({ big, angle }: { big: boolean; angle?: number }) => {
  const height = big ? 33 : 25;

  return (
    <>
      <ellipse cy="0" rx="9" ry="2.400" fill="rgb(0 0 0 / 0.22)" />
      <path
        d={`M-3.200 0L-1.300 ${-height}H1.300L3.200 0Z`}
        fill="#ffffff"
        stroke={INK}
        strokeWidth="1.200"
        strokeLinejoin="round"
      />
      <g transform={`translate(0 ${-height})`}>
        <Rotor length={big ? 18 : 14} angle={angle} />
      </g>
    </>
  );
};

/** El aerogenerador en su propio dibujo, para una casilla. */
export const TurbineArt = ({ big, className }: { big: boolean; className?: string }) => (
  <svg className={className} viewBox="-20 -52 40 55" aria-hidden="true" focusable="false">
    <Tower big={big} />
  </svg>
);

export const Cardon = () => (
  <path
    d="M0 0V-20M0-8h-6V-15M0-11h6V-19"
    fill="none"
    stroke="#2f7d4f"
    strokeWidth="4"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

/** Una casa de la ranchería, con su techo de yotojoro, apoyada en (0, 0). */
export const House = () => (
  <>
    <path d="M-10 0V-9H10V0Z" fill="#c98a52" stroke={INK} strokeWidth="1.300" strokeLinejoin="round" />
    <path d="M-13-8L0-18L13-8Z" fill="#8a5a2b" stroke={INK} strokeWidth="1.300" strokeLinejoin="round" />
    <path d="M-3 0V-6h6V0Z" fill={INK} />
  </>
);

export const Flamingo = () => (
  <g stroke="#a3164f" strokeLinecap="round" strokeLinejoin="round">
    <path d="M-1 0V-8M3 0L1-8" fill="none" strokeWidth="1.300" />
    <path d="M-6-11C-3-15 4-15 6-10C3-6-3-6-6-11Z" fill="#ff6f9f" strokeWidth="1.200" />
    <path d="M4-12C10-14 10-20 6-21" fill="none" strokeWidth="2.200" />
    <path d="M6-21l-4 1.500" fill="none" strokeWidth="2" />
  </g>
);

/** Lo que hay donde no se construye. */
export const BlockArt = ({ block, className }: { block: Block; className?: string }) => (
  <svg className={className} viewBox="0 0 48 34" aria-hidden="true" focusable="false">
    {block === 'home' && (
      <>
        <g transform="translate(14 30)">
          <House />
        </g>
        <g transform="translate(35 32) scale(0.75)">
          <House />
        </g>
      </>
    )}
    {block === 'pond' && (
      <>
        <ellipse cx="21" cy="24" rx="19" ry="8.500" fill="#4bb4d8" stroke="#14607d" strokeWidth="1.500" />
        <path d="M10 23q4-2 8 0M22 27q4-2 8 0" fill="none" stroke="#ffffff" strokeWidth="1.500" strokeLinecap="round" />
        <g transform="translate(40 31)">
          <Cardon />
        </g>
      </>
    )}
    {block === 'lagoon' && (
      <>
        <ellipse cx="24" cy="27" rx="22" ry="6.500" fill="#79cfd6" stroke="#14607d" strokeWidth="1.500" />
        <g transform="translate(16 28)">
          <Flamingo />
        </g>
        <g transform="translate(33 29) scale(-0.85 0.85)">
          <Flamingo />
        </g>
      </>
    )}
  </svg>
);
