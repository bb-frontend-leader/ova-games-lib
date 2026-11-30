import { carrierSize, SIDE } from './lib/layout';
import { Bloom } from './silleta-flower';

import css from './game-silleta.module.css';

const INK = '#2a1430';

interface Props {
  /** El grupo (su posición) de cada flor, fila por fila. */
  flowers: number[];
  cols: number;
}

/**
 * El silletero visto de espaldas, con la silleta que se armó. El origen está en el suelo, entre sus pies; la silleta
 * crece hacia arriba.
 */
export const Carrier: React.FC<Props> = ({ flowers, cols }) => {
  const { width, height } = carrierSize(flowers.length, cols);
  const top = -78 - height;
  const left = -width / 2;

  return (
    <g stroke={INK} strokeLinejoin="round" strokeLinecap="round">
      {/* Piernas y alpargatas */}
      {[-1, 1].map((side) => (
        <g key={side} className={css.step} data-step={side}>
          <path d={`M${side * 20} -84V-10`} fill="none" strokeWidth="21" />
          <path d={`M${side * 20} -84V-10`} fill="none" stroke="#f4efe4" strokeWidth="16" />
          <path d={`M${side * 20 - 13} -10h26l4 10h-34Z`} fill="#d9a45b" strokeWidth="2.500" />
        </g>
      ))}

      {/* Sombrero y cabeza, asomados sobre la silleta */}
      <circle cy={top - 10} r="20" fill="#c98a5c" strokeWidth="2.500" />
      <path
        d={`M-42 ${top - 18}q42 12 84 0q-8-8-24-9q-2-24-18-24t-18 24q-16 1-24 9Z`}
        fill="#eccb73"
        strokeWidth="2.500"
      />
      <path d={`M-18 ${top - 28}q18 6 36 0`} fill="none" stroke="#2a1430" strokeWidth="5" />

      {/* Los brazos que sostienen las cargaderas */}
      {[-1, 1].map((side) => (
        <g key={side}>
          <path d={`M${side * (width / 2 - 6)} -96q${side * 26} -6 ${side * 8} -42`} fill="none" strokeWidth="17" />
          <path
            d={`M${side * (width / 2 - 6)} -96q${side * 26} -6 ${side * 8} -42`}
            fill="none"
            stroke="#fdfbf4"
            strokeWidth="12"
          />
          <circle cx={side * (width / 2 + 2)} cy="-140" r="8" fill="#c98a5c" strokeWidth="2" />
        </g>
      ))}

      {/* La silleta: marco de madera y las flores */}
      <rect x={left} y={top} width={width} height={height} rx="12" fill="#9a622f" strokeWidth="3" />
      <rect x={left + 9} y={top + 9} width={width - 18} height={height - 18} rx="6" fill="#256b3d" strokeWidth="2" />
      {flowers.map((group, i) => (
        <g
          key={i}
          data-bloom=""
          transform={`translate(${left + 14 + (i % cols) * SIDE + SIDE / 2} ${top + 14 + Math.floor(i / cols) * SIDE + SIDE / 2})`}
        >
          <path d="M-22 4q8-14 18-4M22-6q-8 16-18 6M-6-22q14 6 4 18" fill="none" stroke="#5cb874" strokeWidth="5" />
          <g transform="scale(1.1)">
            <Bloom group={group} />
          </g>
        </g>
      ))}
      <path
        d={`M${left + 12} ${top - 2}v${height + 12}M${-left - 12} ${top - 2}v${height + 12}`}
        fill="none"
        stroke="#6d421c"
        strokeWidth="5"
      />
    </g>
  );
};
