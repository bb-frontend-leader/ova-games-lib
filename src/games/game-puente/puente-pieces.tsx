/* Los dibujos: el terreno sobre el plano, las vigas, la grúa y los vehículos */
import { between, endsOf, type Point, type Scene } from './lib/geometry';

import type { Material, Pieces, Slot, VehicleId } from './types/types';

import css from './game-puente.module.css';

const lines = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

const grid = ({ width, height }: Scene, step: number) =>
  [...lines(0, width, step).map((x) => `M${x} 0V${height}`), ...lines(0, height, step).map((y) => `M0 ${y}H${width}`)]
    .join('')
    .trim();

/** El terreno dibujado como en un plano: cuadrícula, montañas, las dos orillas, el río y los apoyos. */
export const Landscape = ({ scene }: { scene: Scene }) => {
  const { width, height, left, right, deck, river } = scene;
  const wave = (y: number, shift: number) => `M${shift} ${y}q15 -7 30 0t30 0`.concat(' t30 0'.repeat(20));
  /** Una orilla: desde su borde del dibujo hasta el apoyo. `side` es -1 a la izquierda y 1 a la derecha. */
  const bank = (support: number, edge: number, side: 1 | -1) => (
    <g>
      <path
        className={css.bank}
        d={`M${edge} ${deck + 4}H${support - side * 14}L${support - side * 4} ${deck + 26}L${support - side * 20} ${height}H${edge}Z`}
      />
      <path
        className={css.hatch}
        d={lines(deck + 22, height - 18, 22)
          .map((y) => `M${support + side * 12} ${y}l${side * 12} -12M${support + side * 32} ${y + 8}l${side * 12} -12`)
          .join('')}
      />
    </g>
  );

  return (
    <g>
      <rect className={css.paper} width={width} height={height} />
      <path className={css.grid} d={grid(scene, 20)} />
      <path className={css['grid-major']} d={grid(scene, 100)} />
      <path
        className={css.contour}
        d={`M0 ${deck - 60}L${width * 0.14} ${deck - 118}L${width * 0.25} ${deck - 84}L${width * 0.42} ${deck - 150}L${width * 0.6} ${deck - 82}L${width * 0.76} ${deck - 132}L${width} ${deck - 62}`}
      />
      <path
        className={css.contour}
        d={`M0 ${deck - 30}Q${width * 0.2} ${deck - 76} ${width * 0.4} ${deck - 38}T${width} ${deck - 40}`}
      />

      <rect className={css.river} y={river} width={width} height={height - river} />
      <path className={css.wave} d={`${wave(river + 12, -20)}${wave(river + 30, -44)}`} />

      {/* La medida de la luz del puente */}
      <path
        className={css.measure}
        d={`M${left} ${deck + 36}H${right}M${left} ${deck + 28}v16M${right} ${deck + 28}v16M${left + 10} ${deck + 31}l-10 5 10 5M${right - 10} ${deck + 31}l10 5-10 5`}
      />
      <text className={css.figure} x={(left + right) / 2} y={deck + 31} textAnchor="middle">
        24 m
      </text>

      {bank(left, 0, -1)}
      {bank(right, width, 1)}

      {/* Apoyo fijo a la izquierda y de rodillo a la derecha, como se dibujan en ingeniería */}
      <path className={css.support} d={`M${left} ${deck + 6}l-12 16h24z`} />
      <path className={css.support} d={`M${right} ${deck + 6}l-11 12h22z`} />
      <circle className={css.support} cx={right - 6} cy={deck + 22} r="3.5" />
      <circle className={css.support} cx={right + 6} cy={deck + 22} r="3.5" />
    </g>
  );
};

type Look = Material | 'deck' | 'empty';

/** Una barra de la obra: según el material, se pinta distinta (no solo por el color). */
export const Beam = ({ a, b, look, ...props }: { a: Point; b: Point; look: Look } & React.SVGProps<SVGGElement>) => {
  const at = { x1: a.x, y1: a.y, x2: b.x, y2: b.y };

  return (
    <g className={css.beam} data-look={look} {...props}>
      {look === 'empty' ? (
        <line className={css.ghost} {...at} />
      ) : (
        <>
          <line className={css.halo} {...at} />
          <line className={css.edge} {...at} />
          <line className={css.core} {...at} />
          <line className={css.mark} {...at} />
        </>
      )}
    </g>
  );
};

export type BeamState = {
  /** Acaba de llegar desde la grúa. */
  landing?: Point;
  welded?: boolean;
  weak?: boolean;
  broken?: boolean;
};

interface BridgeProps {
  nodes: Record<string, Point>;
  slots: Slot[];
  pieces: Pieces;
  stateOf?: (slot: Slot) => BeamState;
}

/** El puente como está: la calzada, las barras montadas o su hueco punteado y las uniones. */
export const Bridge = ({ nodes, slots, pieces, stateOf }: BridgeProps) => {
  const panels = Object.keys(nodes).filter((key) => key.startsWith('b')).length - 1;

  return (
    <g>
      {slots.map((slot) => {
        const [from, to] = endsOf(slot);
        const a = nodes[from];
        const b = nodes[to];
        const piece = pieces[slot.id];
        const { landing, welded, weak, broken } = stateOf?.(slot) ?? {};
        const middle = between(a, b);
        const style = landing
          ? ({
              '--dx': `${landing.x - middle.x}px`,
              '--dy': `${landing.y - middle.y}px`,
              '--turn': `${(Math.atan2(a.y - b.y, b.x - a.x) * 180) / Math.PI}deg`
            } as React.CSSProperties)
          : undefined;

        return (
          <g key={slot.id}>
            <Beam
              a={a}
              b={b}
              look={piece?.material ?? 'empty'}
              style={style}
              data-member={slot.id}
              data-a={from}
              data-b={to}
              data-stress={slot.stress}
              data-landing={landing ? '' : undefined}
              data-welded={welded || undefined}
              data-weak={weak || undefined}
              data-broken={broken || undefined}
            />
            {broken && (
              <path
                className={css.crack}
                data-crack={`${from} ${to}`}
                transform={`translate(${middle.x} ${middle.y})`}
                d="M-11 -9 0 -2-5 2 11 10"
              />
            )}
          </g>
        );
      })}
      {Array.from({ length: panels }, (_, i) => (
        <Beam
          key={i}
          a={nodes[`b${i}`]}
          b={nodes[`b${i + 1}`]}
          look="deck"
          data-member="deck"
          data-a={`b${i}`}
          data-b={`b${i + 1}`}
          data-stress="pull"
        />
      ))}
      {Object.entries(nodes).map(([key, { x, y }]) => (
        <circle key={key} className={css.joint} data-node={key} cx={x} cy={y} r="6" />
      ))}
    </g>
  );
};

/** La grúa de la orilla derecha. Con una viga en la mano, la sostiene sobre el puente. */
export const Crane = ({ scene, hand, falling }: { scene: Scene; hand: Material | null; falling: Material | null }) => {
  const { deck, crane } = scene;
  const { mast, hook, jib, load } = crane;
  const carried = hand ?? falling;
  const end = carried ? load - 24 : jib + 24;

  return (
    <g>
      <path
        className={css.crane}
        d={`M${mast - 8} ${deck + 4}V${jib}M${mast + 8} ${deck + 4}V${jib}${lines(jib + 14, deck - 14, 28)
          .map((y) => `M${mast - 8} ${y}l16 14-16 14`)
          .join(
            ''
          )}M${hook - 14} ${jib}H${mast + 22}M${mast} ${jib - 16}L${hook + 4} ${jib}M${mast} ${jib - 16}L${mast + 20} ${jib}M${mast} ${jib - 16}V${jib}`}
      />
      <rect className={css.weight} x={mast + 12} y={jib + 2} width="16" height="16" />
      <path className={css.cable} d={`M${hook} ${jib}V${end}`} />
      <path className={css.hook} d={`M${hook} ${end}v6a5 5 0 1 1-7 4`} />
      {hand && (
        <g className={css.hanging}>
          <path className={css.cable} d={`M${hook - 40} ${load}L${hook} ${end + 8}L${hook + 40} ${load}`} />
          <Beam a={{ x: hook - 46, y: load }} b={{ x: hook + 46, y: load }} look={hand} />
        </g>
      )}
      {falling && (
        <g className={css.falling} style={{ '--fall': `${scene.river - load + 14}px` } as React.CSSProperties}>
          <Beam a={{ x: hook - 46, y: load }} b={{ x: hook + 46, y: load }} look={falling} />
        </g>
      )}
    </g>
  );
};

/** El chapuzón donde cae la viga. */
export const Splash = ({ scene }: { scene: Scene }) => (
  <g transform={`translate(${scene.crane.hook} ${scene.river + 14})`}>
    <g className={css.splash}>
      <path d="M-44 0q8 -30 18 -6M-18 -6q6 -42 16 -2M4 -6q12 -40 18 0M26 0q14 -26 22 -2" />
      <ellipse rx="56" ry="9" />
    </g>
  </g>
);

const Wheel = ({ x, r = 7 }: { x: number; r?: number }) => (
  <g>
    <circle className={css.tyre} cx={x} cy={-r} r={r} />
    <circle className={css.hub} cx={x} cy={-r} r={r * 0.38} />
  </g>
);

const DRAWINGS: Record<VehicleId, React.ReactNode> = {
  moto: (
    <>
      <path className={css.paint} fill="#ff7a2f" d="M-12 -12h13l5 -9h5l3 8-8 3h-14z" />
      <path className={css.paint} fill="#4a6fd8" d="M-9 -14l6 -15h8l6 10-5 2-4 -6-2 10z" />
      <circle className={css.paint} fill="#ffffff" cx="2" cy="-33" r="5.5" />
      <Wheel x={-11} />
      <Wheel x={12} />
    </>
  ),
  carro: (
    <>
      <path className={css.paint} fill="#45c9b5" d="M-28 -7v-13l12 -2 8 -12h20l9 12 7 3v12z" />
      <path className={css.glass} d="M-10 -22l6 -9h7v9zM7 -22v-9h4l7 9z" />
      <Wheel x={-16} />
      <Wheel x={17} />
    </>
  ),
  chiva: (
    <>
      <path className={css.paint} fill="#8a5a2b" d="M-31 -46q6 -12 13 0zM-17 -46q8 -14 15 0zM0 -46q5 -10 12 0z" />
      <path className={css.paint} fill="#e2402b" d="M-38 -9v-33q0 -4 4 -4h52q6 0 8 8l3 14 9 4v11z" />
      <path className={css.glass} d="M-33 -39h11v14h-11zM-19 -39h11v14h-11zM-5 -39h11v14h-11zM9 -39h10l3 14h-13z" />
      <path fill="#ffd23c" d="M-38 -22h66v5h-66z" />
      <path fill="#2b59c3" d="M-38 -17h70v4h-70z" />
      <Wheel x={-23} r={8} />
      <Wheel x={23} r={8} />
    </>
  ),
  volqueta: (
    <>
      <path className={css.paint} fill="#9aa5ad" d="M-34 -36q6 -14 14 -5 8 -13 18 -2 7 -8 10 7z" />
      <path className={css.paint} fill="#ffc233" d="M-41 -36h50l-5 24h-41z" />
      <path className={css.paint} fill="#ffa51f" d="M12 -11v-29h17q4 0 6 4l5 12 1 13z" />
      <path className={css.glass} d="M17 -35h11l5 12h-16z" />
      <path className={css.paint} fill="#44576b" d="M-39 -12h78v4h-78z" />
      <Wheel x={-29} r={8} />
      <Wheel x={-11} r={8} />
      <Wheel x={27} r={8} />
    </>
  ),
  mula: (
    <>
      <path className={css.paint} fill="#eef4fb" d="M-62 -46h86v32h-86z" />
      <path className={css.ribs} d="M-50 -42v24M-38 -42v24M-26 -42v24M-14 -42v24M-2 -42v24M10 -42v24" />
      <path className={css.paint} fill="#44576b" d="M-62 -14h100v5h-100z" />
      <path className={css.paint} fill="#e2402b" d="M28 -10v-34h15q5 0 7 5l5 12 7 3v14z" />
      <path className={css.glass} d="M33 -39h10l5 13h-15z" />
      <Wheel x={-51} />
      <Wheel x={-36} />
      <Wheel x={-2} />
      <Wheel x={34} r={8} />
      <Wheel x={53} r={8} />
    </>
  )
};

/** Un vehículo mirando a la derecha, apoyado en el punto (0, 0) por el centro de sus llantas. */
export const Vehicle = ({ id }: { id: VehicleId }) => <>{DRAWINGS[id]}</>;
