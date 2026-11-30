// Las piezas del dibujo: la represa (cielo, embalse, compuertas, tubería y turbina) y el pueblo

import { BAND, GATES, HOUSES, SCALE } from './lib/dam';
import { crestOf, GATE_BOXES, PLANT, yOf } from './lib/geometry';

import css from './game-hidroelectrica.module.css';

const MARKS = Array.from({ length: SCALE }, (_, i) => i + 1);
const DROPS = [
  [34, 0],
  [50, 0.45],
  [66, 0.2],
  [82, 0.65],
  [98, 0.1],
  [42, 0.75],
  [74, 0.9],
  [90, 0.35]
];

/** La regla del embalse con la franja segura. */
export const Gauge = () => (
  <g>
    <rect
      className={css.board}
      x={PLANT.gauge}
      y={yOf(SCALE) - 12}
      width="34"
      height={yOf(0) - yOf(SCALE) + 12}
      rx="4"
    />
    <rect
      className={css.band}
      x={PLANT.gauge}
      y={yOf(BAND.high) - 10}
      width="34"
      height={yOf(BAND.low) - yOf(BAND.high) + 20}
    />
    {/* El nivel ideal, resaltado */}
    <rect className={css.ideal} x={PLANT.gauge - 3} y={yOf(BAND.ideal) - 10.5} width="40" height="21" rx="4" />
    {MARKS.map((mark) => (
      <text key={mark} className={css.mark} x={PLANT.gauge + 17} y={yOf(mark) + 6}>
        {mark}
      </text>
    ))}
  </g>
);

export const Cloud = () => (
  <g className={css.cloud} transform="translate(0 7)">
    <path d="M32 58a20 20 0 0 1 2-40 27 27 0 0 1 51-4 19 19 0 0 1 25 18 14 14 0 0 1-6 26z" />
  </g>
);

export const Rain = () => (
  <g className={css.rain}>
    {DROPS.map(([x, delay]) => (
      <path key={`${x}-${delay}`} d={`M${x} 68l-4 13`} style={{ animationDelay: `${delay}s` }} />
    ))}
  </g>
);

/** El muro de la represa visto de lado, con sus tres compuertas. */
export const Dam = ({ open }: { open: boolean[] }) => (
  <g>
    <path
      className={css.wall}
      d={`M${PLANT.face} ${PLANT.crest}H${crestOf(PLANT.crest)}L${crestOf(PLANT.floor)} ${PLANT.floor}H${PLANT.face}Z`}
    />
    <rect
      className={css.cap}
      x={PLANT.face - 4}
      y={PLANT.crest - 7}
      width={crestOf(PLANT.crest) - PLANT.face + 8}
      height="9"
      rx="3"
    />

    {GATE_BOXES.map(({ x, y, width, height }, i) => (
      <g key={y} className={css.gate} data-gate={i} data-open={open[i] || undefined}>
        <rect className={css.hole} x={x} y={y} width={width} height={height} rx="3" />
        <path
          className={css.jet}
          d={`M${x + 4} ${y + height * 0.62}q${width / 4} -7 ${(width - 8) / 2} 0t${(width - 8) / 2} 0V${y + height - 3}H${x + 4}Z`}
        />
        {/* La plancha sube al abrir */}
        <rect
          className={css.plate}
          x={x + 2}
          y={y + 2}
          width={width - 4}
          height={height - 4}
          rx="2"
          style={{ transformOrigin: `${x + width / 2}px ${y + 2}px` }}
        />
        <text className={css['gate-number']} x={x + width / 2} y={y + height / 2 + 7}>
          {GATES[i]}
        </text>
      </g>
    ))}
  </g>
);

/** La tubería, la casa de máquinas con su turbina y el río. */
export const Powerhouse = ({ flow }: { flow: number }) => (
  <g>
    <path className={css.pipe} d="M262 268H322" />
    {flow > 0 && <path className={css.stream} d="M262 268H322" style={{ strokeWidth: 3 + flow * 1.6 }} />}

    <path className={css.roof} d="M312 206l56-26 56 26z" />
    <rect className={css.house} x="320" y="206" width="96" height="86" />
    <circle className={css.housing} cx="368" cy="250" r="34" />
    <g transform="translate(368 250)">
      <g className={css.rotor}>
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <path key={angle} d="M0-3C8-8 12-18 8-28C0-25-5-14 0-3Z" transform={`rotate(${angle})`} />
        ))}
        <circle r="7" />
      </g>
    </g>
    <path className={css.insulator} d="M400 195v-20m-7 3h14" />
  </g>
);

/** Una casa del barrio: apagada o con luz en las ventanas. */
const House = ({ x, lit }: { x: number; lit: boolean }) => (
  <g className={css.home} data-lit={lit || undefined} transform={`translate(${x} 3)`}>
    <path className={css['home-roof']} d="M-2 22L17 6l19 16z" />
    <rect className={css['home-wall']} y="22" width="34" height="28" />
    <rect className={css['home-window']} x="5" y="28" width="9" height="9" />
    <rect className={css['home-window']} x="20" y="28" width="9" height="9" />
    <rect className={css['home-door']} x="12" y="39" width="10" height="11" />
  </g>
);

interface PlotProps {
  name: string;
  /** Casas con luz. */
  lit: number;
  progress: string;
  complete: boolean;
  current: boolean;
}

/** El terreno de un barrio, de 138 por 94. */
export const Plot = ({ name, lit, progress, complete, current }: PlotProps) => (
  <g className={css.plot} data-current={current || undefined} data-complete={complete || undefined}>
    <rect className={css.ground} width="138" height="94" rx="12" />
    {Array.from({ length: HOUSES }, (_, i) => (
      <House key={i} x={12 + i * 40} lit={i < lit} />
    ))}
    <text className={css.name} x="69" y="71">
      {name}
    </text>
    <text className={css.progress} x="69" y="89">
      {complete ? `✓ ${progress}` : progress}
    </text>
  </g>
);
