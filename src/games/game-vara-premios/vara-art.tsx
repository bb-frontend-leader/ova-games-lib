/** Dibujos de quien trepa y de la vara. Son decorativos: viven dentro de un SVG con `aria-hidden`. */

const SKIN = '#c9885a';

const Limb: React.FC<{ d: string; color: string; width?: number }> = ({ d, color, width = 9 }) => (
  <>
    <path d={d} fill="none" stroke="#3b1d0a" strokeWidth={width + 4} />
    <path d={d} fill="none" stroke={color} strokeWidth={width} />
  </>
);

interface ClimberProps {
  /** Llegó a la cima: saluda con el sombrero. */
  waving?: boolean;
  /** Premios que lleva en el morral. */
  carried?: number;
}

/** Quien trepa, abrazado a la vara por la izquierda, con la cadera en (-16, 0) y la vara en x = 0. */
export const Climber: React.FC<ClimberProps> = ({ waving, carried = 0 }) => (
  <g stroke="#3b1d0a" strokeLinecap="round" strokeLinejoin="round">
    {carried > 0 && (
      <g>
        <path d="M-34-30q-18 4-16 24t22 14q8-16 4-34Z" fill="#f4ecd8" strokeWidth="2.500" />
        <path d="M-47-14h19M-47-5h19" fill="none" stroke="#7a3b10" strokeWidth="3" />
        <circle cx="-44" cy="-30" r="10" fill="#c1121f" strokeWidth="2.500" />
        <text x="-44" y="-25.500" textAnchor="middle" fontSize="13" fontWeight="800" fill="#ffffff" stroke="none">
          {carried}
        </text>
      </g>
    )}

    <Limb d="M-16-2-30 17 2 25" color="#26407a" width={10} />
    <Limb d="M-14 0-18 8 7 8" color="#2f4f94" width={10} />
    <Limb d="M-17-3-19-29" color="#ffffff" width={17} />
    {/* Rabo de gallo: el pañuelo rojo del San Juan */}
    <path d="M-29-32q10 7 21 0l-8 16Z" fill="#c1121f" strokeWidth="2" />

    {waving ? (
      <g>
        <Limb d="M-23-28-40-44-40-60" color={SKIN} width={7} />
        <path d="M-23-28-33-37" fill="none" stroke="#ffffff" strokeWidth="9" />
        <ellipse cx="-41" cy="-64" rx="15" ry="5" fill="#f2e3bd" strokeWidth="2" />
        <path d="M-48-64q0-13 7-13t7 13Z" fill="#fff4d6" strokeWidth="2" />
      </g>
    ) : (
      <Limb d="M-21-26-12-33 5-47" color={SKIN} width={7} />
    )}
    <Limb d="M-12-25 0-17 9-27" color={SKIN} width={7} />
    <path d="M-15-26-8-21" fill="none" stroke="#ffffff" strokeWidth="9" />

    <circle cx="-17" cy="-42" r="11" fill={SKIN} strokeWidth="2" />
    <path d="M-11-43h.1" fill="none" strokeWidth="3.500" />
    <path d="M-15-36q4 3 8-1" fill="none" strokeWidth="2" />

    {!waving && (
      <g strokeWidth="2">
        <ellipse cx="-19" cy="-51" rx="19" ry="5" fill="#f2e3bd" />
        <path d="M-28-52q0-14 10-14t10 14Z" fill="#fff4d6" />
        <path d="M-27.500-55h19" fill="none" stroke="#c1121f" strokeWidth="3" />
      </g>
    )}
  </g>
);

/** La vara engrasada, con la rueda y las cintas de la cima. */
export const Pole: React.FC = () => (
  <g strokeLinecap="round">
    <path d="M270 300 273 46h14l3 254Z" fill="#a9682c" stroke="#3b1d0a" strokeWidth="2.500" />
    {/* La grasa brilla */}
    <path d="M276 62v52M276 138v30M276 196v62M283 90v18M283 220v26" stroke="#ffe9b0" strokeWidth="2.500" />
    <g data-ring="">
      <path
        d="M248 46q-6 18 2 32M262 50q4 14-2 26M298 50q-4 14 2 28M312 46q6 16-2 30"
        fill="none"
        stroke="#c1121f"
        strokeWidth="4"
      />
      <path d="M255 48q4 16-4 24M305 48q-4 18 4 26" fill="none" stroke="#2a9d4a" strokeWidth="4" />
      <ellipse cx="280" cy="45" rx="36" ry="8" fill="none" stroke="#3b1d0a" strokeWidth="7" />
      <ellipse cx="280" cy="45" rx="36" ry="8" fill="none" stroke="#ffc928" strokeWidth="3.500" />
      <path d="M280 44V22l22 7-22 8" fill="#c1121f" stroke="#3b1d0a" strokeWidth="2" strokeLinejoin="round" />
    </g>
  </g>
);
