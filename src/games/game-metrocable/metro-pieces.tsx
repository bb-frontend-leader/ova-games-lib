// Las piezas del dibujo. Todas se dibujan con el pie en (0, 0), menos la cabina, que cuelga de (0, 0).

import { CABIN, SIZES, TOWER } from './lib/line';

import type { Kind } from './types/types';

import css from './game-metrocable.module.css';

/** La torre: dos patas, los travesaños y la cruceta con sus poleas a la altura del cable. */
export const Tower = () => (
  <g className={css.tower}>
    <path d={`M-11 0L-4 ${-TOWER}M11 0L4 ${-TOWER}M-9.5-20L7.5-42M9.5-20L-7.5-42M-7-50L5.5-72M7-50L-5.5-72`} />
    <rect x="-14" y={-TOWER - 4} width="28" height="8" rx="4" />
    <circle cx="-9" cy={-TOWER} r="2.5" />
    <circle cx="9" cy={-TOWER} r="2.5" />
    <rect className={css.base} x="-15" y="-4" width="30" height="7" rx="2" />
  </g>
);

/** Una estación: el andén bajo la cabina, las columnas, el techo y su nombre. */
export const Station = ({ name, end }: { name: string; end?: boolean }) => (
  <g>
    <rect className={css['station-base']} x="-19" y={CABIN.drop - TOWER + 2} width="38" height={TOWER - CABIN.drop} />
    <path className={css['station-door']} d="M-7 0v-22a7 7 0 0 1 14 0V0z" />
    <path
      className={css['station-post']}
      d={`M-19 ${CABIN.drop - TOWER + 2}V${-TOWER - 10}M19 ${CABIN.drop - TOWER + 2}V${-TOWER - 10}`}
    />
    <path className={css['station-roof']} d={`M-30 ${-TOWER - 8}Q0 ${-TOWER - 24} 30 ${-TOWER - 8}Z`} />
    {/* La de llegada puede quedar contra el borde: su nombre crece hacia adentro */}
    <text className={css['station-name']} x={end ? 34 : 0} y={-TOWER - 24} data-end={end || undefined}>
      {name}
    </text>
  </g>
);

const House = () => (
  <g className={css.house}>
    <rect className={css.brick} x="-17" y="-24" width="34" height="24" />
    <path className={css.roof} d="M-19-23L0-34l19 11z" />
    <path className={css.glass} d="M-12-18h8v8h-8zM5-18h8v18H5z" />
  </g>
);

const Tree = () => (
  <g>
    <rect className={css.trunk} x="-3.5" y="-22" width="7" height="22" />
    <circle className={css.leaf} cy="-40" r="16" />
    <circle className={css['leaf-light']} cx="-6" cy="-30" r="10" />
    <circle className={css['leaf-light']} cx="7" cy="-33" r="9" />
  </g>
);

const Block = () => (
  <g>
    <rect className={css.block} x="-16" y="-76" width="32" height="76" />
    <rect className={css.cap} x="-16" y={-SIZES.block.height} width="32" height="6" />
    {[-68, -52, -36, -20].map((y) => (
      <path key={y} className={css.glass} d={`M-11 ${y}h8v9h-8zM3 ${y}h8v9H3z`} />
    ))}
  </g>
);

const SHAPES: Record<Kind, React.FC> = { house: House, tree: Tree, block: Block };

export const Thing = ({ kind, x, y }: { kind: Kind; x: number; y: number }) => {
  const Shape = SHAPES[kind];

  return (
    <g data-thing={kind} transform={`translate(${x} ${y})`}>
      <Shape />
    </g>
  );
};

/** La cabina, colgada del cable en (0, 0). */
export const Cabin = () => (
  <g>
    <circle className={css.grip} r="3.5" />
    <path className={css.hanger} d="M0 0V13" />
    <rect className={css.shell} x={-CABIN.width / 2} y="12" width={CABIN.width} height={CABIN.drop - 12} rx="8" />
    <path className={css.window} d="M-9 17h8v11h-8zM1 17h8v11H1z" />
    <path className={css.stripe} d="M-13 33h26" />
  </g>
);

/** Una casita pintada en la ladera: es paisaje, no estorba. */
export const HillHouse = ({ x, y, tone }: { x: number; y: number; tone: number }) => (
  <g className={css['hill-house']} data-tone={tone} transform={`translate(${x} ${y})`}>
    <path d="M-9 0V-10L0-16l9 6V0z" />
    <rect x="-3" y="-8" width="6" height="5" />
  </g>
);
