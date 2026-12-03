import { HONEY, INK } from './lib/shapes';

/** Una abeja de lado, mirando a la izquierda. Mide unas 44 × 34 unidades y se centra en el origen. */
export const Bee = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <ellipse
      cx="-2"
      cy="-13"
      rx="8"
      ry="5.500"
      fill="#ffffff"
      stroke={INK}
      strokeWidth="2"
      transform="rotate(-28 -2 -13)"
    />
    <ellipse
      cx="7"
      cy="-12"
      rx="8"
      ry="5.500"
      fill="#ffffff"
      stroke={INK}
      strokeWidth="2"
      transform="rotate(14 7 -12)"
    />
    <path d="M13 4h8" stroke={INK} strokeWidth="3" />
    <ellipse cx="1" cy="3" rx="14" ry="10" fill={HONEY} stroke={INK} strokeWidth="2.500" />
    <path d="M-3 -6.500Q-5.500 3 -3 12.500M5 -6.800Q7.500 3 5 12.800" fill="none" stroke={INK} strokeWidth="4.500" />
    <circle cx="-16" cy="3" r="7" fill="#fff4cc" stroke={INK} strokeWidth="2.500" />
    <circle cx="-18" cy="1.500" r="1.800" fill={INK} stroke="none" />
    <path d="M-19 -3.500L-23 -9M-15 -3.800L-14 -10" fill="none" stroke={INK} strokeWidth="2" />
  </g>
);

/** Una flor de seis pétalos, de unas 40 unidades de ancho, centrada en el origen. */
export const Flower = () => (
  <g stroke={INK} strokeWidth="1.500">
    {Array.from({ length: 6 }, (_, k) => (
      <circle
        key={k}
        cx={(10 * Math.cos((Math.PI / 3) * k)).toFixed(2)}
        cy={(10 * Math.sin((Math.PI / 3) * k)).toFixed(2)}
        r="7.500"
        fill="#ffffff"
      />
    ))}
    <circle r="5.500" fill={HONEY} />
  </g>
);

/** Una gota de miel, de 20 unidades de alto, con la punta arriba y centrada en el origen. */
export const Drop = ({ fill = HONEY }: { fill?: string }) => (
  <path
    d="M0 -10C6.500 -2.500 9.500 2.500 9.500 5.500A9.500 9.500 0 0 1 -9.500 5.500C-9.500 2.500 -6.500 -2.500 0 -10Z"
    fill={fill}
    stroke={INK}
    strokeWidth="2.500"
    strokeLinejoin="round"
  />
);

/** Dibujo suelto para leyendas y portada: un `svg` con su caja y sin voz. */
export const Art = ({ box, className, children }: { box: string; className?: string; children: React.ReactNode }) => (
  <svg className={className} viewBox={box} aria-hidden="true" focusable="false">
    {children}
  </svg>
);
