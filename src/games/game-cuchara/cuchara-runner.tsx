/** Quien corre, con la cuchara en la boca. Es decorativo: vive dentro de un SVG con `aria-hidden`. */
import { EGG, MOUTH } from './lib/layout';

const SKIN = '#c9885a';

const Limb: React.FC<{ d: string; color: string; width?: number }> = ({ d, color, width = 11 }) => (
  <>
    <path d={d} fill="none" stroke="#12343b" strokeWidth={width + 4} />
    <path d={d} fill="none" stroke={color} strokeWidth={width} />
  </>
);

const Leg: React.FC<{ side: 'back' | 'front' }> = ({ side }) => (
  // El grupo con `data-leg` es el que se balancea desde la cadera
  <g data-leg={side} transform="rotate(0 0 -60)">
    <Limb
      d={side === 'back' ? 'M0-60-9-32-15-5' : 'M2-60 14-32 13-5'}
      color={side === 'back' ? '#055c66' : '#08808c'}
    />
    <path
      d={side === 'back' ? 'M-18-4h12' : 'M10-4h14'}
      fill="none"
      stroke={side === 'back' ? '#12343b' : '#7a2e12'}
      strokeWidth="8"
    />
  </g>
);

interface Props {
  /** Clase del balanceo continuo del huevo cuando está inestable. */
  rockClass?: string;
  worried?: boolean;
}

/** Los pies quedan en (0, 0) y mira a la derecha. El huevo, la cuchara y las piernas se animan por separado. */
export const Runner: React.FC<Props> = ({ rockClass, worried }) => (
  <g stroke="#12343b" strokeLinecap="round" strokeLinejoin="round">
    <Leg side="back" />
    <Leg side="front" />

    {/* Las manos atrás, como manda la carrera */}
    <Limb d="M-3-96-22-80-14-66" color={SKIN} width={8} />
    <Limb d="M0-62 3-98" color="#ef476f" width={26} />
    <path d="M-8-80h20" fill="none" stroke="#ffffff" strokeWidth="5" />
    <Limb d="M2-96-13-83-6-69" color={SKIN} width={8} />

    <circle cx="6" cy="-126" r="18" fill={SKIN} strokeWidth="2.500" />
    <path d="M-12-128q-2-22 20-20t17 15q-11-6-18-4-8 8-19 9Z" fill="#3a2212" strokeWidth="2.500" />
    <circle cx="14" cy="-130" r="2.800" fill="#12343b" stroke="none" />
    <path d={worried ? 'M9-139l11 4' : 'M9-138q5-3 10-1'} fill="none" strokeWidth="2.200" />
    <circle cx="6" cy="-119" r="4" fill="#e7907a" stroke="none" />

    {worried && (
      <path d="M-20-146q-7 10 0 12t0-12ZM-26-124q-5 8 0 9t0-9Z" fill="#9ee0ff" stroke="#12343b" strokeWidth="1.500" />
    )}

    {/* La cuchara y el huevo se inclinan desde la boca */}
    <g data-spoon="" transform={`rotate(0 ${MOUTH.x} ${MOUTH.y})`}>
      <path d={`M${MOUTH.x - 2} ${MOUTH.y}L${EGG.x - 10} ${MOUTH.y + 3}`} fill="none" strokeWidth="7" />
      <path
        d={`M${MOUTH.x - 2} ${MOUTH.y}L${EGG.x - 10} ${MOUTH.y + 3}`}
        fill="none"
        stroke="#d7dee3"
        strokeWidth="3.500"
      />
      <path d={`M${EGG.x - 17} ${MOUTH.y}q17 16 34 0Z`} fill="#d7dee3" strokeWidth="2.500" />
      <g data-egg="" transform={`translate(0 0) rotate(0 ${EGG.x} ${EGG.y})`} opacity="1">
        <g className={rockClass}>
          <path
            d={`M${EGG.x} ${EGG.y - 16}c8 0 13 11 13 19a13 12 0 0 1-26 0c0-8 5-19 13-19Z`}
            fill="#fff6e0"
            strokeWidth="2.500"
          />
          <path d={`M${EGG.x - 7} ${EGG.y - 2}q0-7 5-10`} fill="none" stroke="#ffffff" strokeWidth="3" />
        </g>
      </g>
    </g>
    <path d="M17-121q4 3 8 1" fill="none" strokeWidth="2.500" />
  </g>
);

/** El huevo estrellado, centrado en (0, 0). */
export const Splat: React.FC = () => (
  <g stroke="#12343b" strokeWidth="2" strokeLinejoin="round">
    <path
      d="M-30 0q-6-8 6-8-2-9 10-6 6-9 16-2 12-6 14 3 16 0 10 8 12 8-6 9-6 8-18 3-12 8-22 0-16 2-10-7Z"
      fill="#ffffff"
    />
    <ellipse cx="2" cy="-3" rx="10" ry="6" fill="#ffc300" />
    <path d="M-22-18l7 5 3-9M16-17l6 4" fill="none" stroke="#c9a878" strokeWidth="3" />
  </g>
);
