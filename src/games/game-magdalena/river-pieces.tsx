/* Las piezas del río, dibujadas alrededor del punto (0, 0). */

/** Caja de carga. */
export const Crate = () => (
  <g>
    <rect x="-13" y="-13" width="26" height="26" rx="3" fill="#c98a3f" stroke="#4a2a0c" strokeWidth="3" />
    <path d="M-11-11L11 11M11-11L-11 11" stroke="#4a2a0c" strokeWidth="2.5" />
  </g>
);

/** El vapor visto desde arriba, con la proa a la derecha y la rueda atrás. `load` son las cajas a bordo. */
export const Steamboat = ({ load = 0 }: { load?: number }) => (
  <g>
    {/* La rueda de paletas */}
    <g stroke="#4a0f06" strokeWidth="2">
      <rect x="-54" y="-19" width="14" height="38" rx="3" fill="#c8432b" />
      <path d="M-54-10h14M-54 0h14M-54 10h14" fill="none" />
    </g>
    <path d="M-40-20H18Q46-15 52 0Q46 15 18 20H-40Z" fill="#fffaf0" stroke="#2b1a10" strokeWidth="3.5" />
    <path d="M-34-13H14Q30-9 36 0Q30 9 14 13H-34Z" fill="#e8d3a4" />
    {[0, 1, 2].map((slot) =>
      slot < load ? (
        <g key={slot} transform={`translate(${18 - slot * 20} 0) scale(0.66)`} data-aboard="">
          <Crate />
        </g>
      ) : null
    )}
    {/* La chimenea */}
    <circle cx="-31" cy="0" r="7" fill="#2b1a10" stroke="#c8432b" strokeWidth="3" />
  </g>
);

/** El remolcador que saca el vapor de la arena. */
export const Tugboat = () => (
  <g>
    <path d="M-24-13H8Q24-9 28 0Q24 9 8 13H-24Z" fill="#c8432b" stroke="#2b1a10" strokeWidth="3" />
    <rect x="-14" y="-7" width="18" height="14" rx="3" fill="#fff3cf" stroke="#2b1a10" strokeWidth="2.5" />
    <circle cx="-5" cy="0" r="3.500" fill="#2b1a10" />
  </g>
);

/** Palma de la orilla o de una isla. */
export const Palm = () => (
  <g>
    <circle r="4" fill="#6b4217" />
    <g fill="#6fb34a" stroke="#1f4d1c" strokeWidth="1.500">
      <path d="M0 0Q10-14 24-8Q10-6 0 0Z" />
      <path d="M0 0Q-10-14-24-8Q-10-6 0 0Z" />
      <path d="M0 0Q16 2 18 18Q6 8 0 0Z" />
      <path d="M0 0Q-16 2-18 18Q-6 8 0 0Z" />
      <path d="M0 0Q-5-16 4-24Q8-12 0 0Z" />
    </g>
  </g>
);

/** El banco de arena de un brazo: entre menos agua, más grande. */
export const Sand = ({ depth }: { depth: number }) => {
  if (depth >= 4) return null;

  const [rx, ry] = depth === 1 ? [62, 30] : depth === 2 ? [44, 18] : [24, 9];

  return (
    <g>
      <ellipse rx={rx} ry={ry} fill="#e8c46a" stroke="#fff0bd" strokeWidth="3" strokeDasharray="10 8" />
      <path
        d={`M${-rx * 0.6} ${-ry * 0.2}q${rx * 0.2} -7 ${rx * 0.4} 0M${rx * 0.1} ${ry * 0.35}q${rx * 0.2} -7 ${rx * 0.4} 0`}
        fill="none"
        stroke="#a97f2d"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  );
};

/** Un dibujo suelto de una pieza. */
export const Art = ({
  className,
  box = '-56 -34 112 68',
  children
}: {
  className?: string;
  box?: string;
  children: React.ReactNode;
}) => (
  <svg className={className} viewBox={box} aria-hidden="true" focusable="false">
    {children}
  </svg>
);
