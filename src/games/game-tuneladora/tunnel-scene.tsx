import { useCallback, useId, useRef } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import {
  CELL,
  isHazard,
  MIDDLE,
  MOVES,
  rowOf,
  ROWS,
  seen,
  spot,
  STEPS,
  SURFACE,
  tally,
  TOP,
  VIEW,
  wayOf
} from './lib/bore';
import { i18n } from './lib/constant';
import { Find, Machine, Portal, Vehicle } from './tunnel-pieces';

import type { Dug, Move, Phase, Point, Radar, Stretch } from './types/types';

import css from './game-tuneladora.module.css';

const LEVELS = Array.from({ length: ROWS }, (_, row) => row);
const RINGS = Array.from({ length: STEPS }, (_, step) => step);
const VEHICLES = [0, 1, 2];
/** Distancia (en anillos) entre un vehículo y el siguiente. */
const GAP = 1.15;
/** Dónde queda en el marco el primer vehículo mientras la cámara lo sigue. */
const EYE = 260;
/** El cerro del fondo: empalma consigo mismo cada `VIEW.width`. */
const RIDGE = 'M0 64L0 52L60 26L112 44L190 8L258 40L322 22L390 46L440 30L480 52V64Z';

/** Un punto sobre una línea quebrada, con `s` contando tramos (con decimales), y su inclinación en grados. */
const along = (points: Point[], s: number) => {
  const i = Math.max(0, Math.min(points.length - 2, Math.floor(s)));
  const a = points[i];
  const b = points[i + 1];
  const u = Math.max(0, Math.min(1, s - i));

  return {
    x: a.x + (b.x - a.x) * u,
    y: a.y + (b.y - a.y) * u,
    angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
  };
};

const line = (points: Point[]) => (points.length ? `M${points.map(({ x, y }) => `${x} ${y}`).join('L')}` : '');

/** Por dónde ha pasado la máquina, desde la entrada. */
const pathOf = (stretches: { route: number[] }[]) => [
  spot(0, MIDDLE),
  ...stretches.flatMap(({ route }, i) => route.map((row, step) => spot(i * STEPS + step + 1, row)))
];

interface Props {
  phase: Phase;
  turn: number;
  total: number;
  done: Dug[];
  stretch: Stretch;
  route: number[];
  radar: Radar;
  onTap: (move: Move) => void;
  /** La máquina terminó de excavar un anillo. */
  onMoved: () => void;
  /** Los vehículos cruzaron el túnel. */
  onDrove: () => void;
}

/** La montaña en corte: el túnel que se va abriendo, el radar, la tuneladora y, al final, los vehículos. */
export const TunnelScene: React.FC<Props> = ({
  phase,
  turn,
  total,
  done,
  stretch,
  route,
  radar,
  onTap,
  onMoved,
  onDrove
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const id = useId();

  const finished = phase === 'drive' || phase === 'done';
  const moving = phase === 'move';
  const stretches = finished ? done : [...done, { stretch, route }];
  /** El tramo a la vista y su primera columna. */
  const index = stretches.length - 1;
  const origin = index * STEPS;
  const path = pathOf(stretches);
  const settled = moving ? path.slice(0, -1) : path;
  const entrance = { x: path[0].x - 52, y: path[0].y };
  const exit = stretch.exit === null ? null : spot(origin + STEPS, stretch.exit);
  const mouth = exit && { x: exit.x + 36, y: exit.y };

  const camera = useRef(origin * CELL.width);
  const worldRef = useRef<SVGGElement>(null);
  const ridgeRef = useRef<SVGGElement>(null);
  const machineRef = useRef<SVGGElement>(null);
  const liveRef = useRef<SVGGElement>(null);
  const heading = useRef(0);
  const fleetRef = useRef<(SVGGElement | null)[]>([]);
  const movedRef = useRef(onMoved);
  movedRef.current = onMoved;
  const droveRef = useRef(onDrove);
  droveRef.current = onDrove;

  /** La cámara y el cerro del fondo (que se mueve mucho menos) solo se mueven aquí. */
  const look = useCallback((x: number) => {
    camera.current = x;
    worldRef.current?.setAttribute('transform', `translate(${-x} 0)`);
    ridgeRef.current?.setAttribute('transform', `translate(${-((x * 0.2) % VIEW.width)} 0)`);
  }, []);

  /** La máquina y, si está excavando, el pedazo de túnel que va dejando. */
  const place = (point: Point, angle: number, from: Point | null) => {
    heading.current = angle;
    machineRef.current?.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle})`);
    liveRef.current?.querySelectorAll('path').forEach((el) => el.setAttribute('d', from ? line([from, point]) : ''));
  };

  // Quieta: la máquina queda donde terminó, mirando hacia donde venía
  useGSAP(
    () => {
      if (moving || finished) return;

      const here = path[path.length - 1];
      const before = path[path.length - 2] ?? entrance;

      place(here, along([before, here], 0).angle, null);
    },
    { dependencies: [moving, finished, route.length, done.length] }
  );

  // La excavación de un anillo
  useGSAP(
    () => {
      if (!moving || path.length < 2) return;

      const from = path[path.length - 2];
      const to = path[path.length - 1];
      const target = along([from, to], 0).angle;

      if (!canAnimate) {
        place(to, target, null);
        movedRef.current();
        return;
      }

      const work = { u: 0, angle: heading.current };
      const paint = () => place(along([from, to], work.u), work.angle, from);

      paint();

      gsap
        .timeline({ onUpdate: paint })
        .to(work, { angle: target, duration: 0.2, ease: 'power1.out' })
        .to(work, { u: 1, duration: 0.55, ease: 'power1.inOut' }, 0.05)
        .call(() => movedRef.current(), undefined, '+=0.05');
    },
    { dependencies: [moving, route.length, canAnimate], revertOnUpdate: true }
  );

  // La cámara avanza con cada tramo nuevo
  useGSAP(
    () => {
      if (finished) return;

      const x = origin * CELL.width;

      if (!canAnimate) {
        look(x);
        return;
      }

      const point = { x: camera.current };

      gsap.to(point, { x, duration: 0.9, ease: 'power2.inOut', onUpdate: () => look(point.x) });
      look(point.x);
    },
    { dependencies: [origin, finished, canAnimate], revertOnUpdate: true }
  );

  // Al final la cámara vuelve a la entrada y sigue a los vehículos hasta la salida
  useGSAP(
    () => {
      if (!finished || !mouth) return;

      const road = [entrance, ...path, mouth, { x: mouth.x + 320, y: mouth.y }];
      /** El primero se detiene un poco antes de salirse del dibujo. */
      const goal = road.length - 2 + 0.3;
      const end = mouth.x - 360;
      const drive = (s: number) =>
        VEHICLES.forEach((i) => {
          const mine = s - i * GAP;
          const { x, y, angle } = along(road, mine);

          fleetRef.current[i]?.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
          fleetRef.current[i]?.setAttribute('visibility', mine < 0 ? 'hidden' : 'visible');
        });
      const follow = (s: number) => look(Math.max(0, Math.min(Math.max(0, end), along(road, s).x - EYE)));

      if (phase === 'done' || !canAnimate) {
        drive(goal);
        look(Math.max(0, end));
        if (phase === 'drive') droveRef.current();
        return;
      }

      const point = { x: camera.current };
      const travel = { s: 0 };

      drive(0);

      gsap
        .timeline()
        .to(point, { x: 0, duration: 0.7, ease: 'power2.inOut', onUpdate: () => look(point.x) })
        .to(travel, {
          s: goal,
          duration: Math.max(2.4, Math.min(4, 1.6 + stretches.length * 0.3)),
          ease: 'sine.inOut',
          onUpdate: () => {
            drive(travel.s);
            follow(travel.s);
          }
        })
        .call(() => droveRef.current(), undefined, '+=0.2');
    },
    { dependencies: [phase, canAnimate], revertOnUpdate: true }
  );

  /** Si ya se sabe qué hay en ese anillo del tramo actual. */
  const known = (step: number) =>
    phase !== 'ask' && phase !== 'wrong' && (finished || phase === 'dug' || seen(route, radar, step));

  /** Los anillos que ya se terminaron de excavar en un tramo. */
  const bored = (i: number) => (i === index && moving ? stretches[i].route.length - 1 : stretches[i].route.length);

  const level = rowOf(stretch, route) + 1;

  const description = () => {
    if (finished) return t.scene.drive;

    const intro = t.scene.intro(done.length + 1, total, level);
    const way = stretch.exit === null ? '' : t.scene.exit(stretch.exit + 1);

    if (phase === 'ask' || phase === 'wrong') return `${intro} ${t.scene.hidden} ${way}`;
    if (phase === 'dug') return `${intro} ${way}`;

    const columns = RINGS.filter((step) => step >= route.length && known(step)).map((step) => {
      const finds = LEVELS.filter((row) => stretch.cells[step][row] !== 'soil').map((row) =>
        t.scene.at(t.ground[stretch.cells[step][row]], row + 1)
      );

      return t.scene.column(step + 1, finds.join(', ') || t.scene.empty);
    });
    const hidden = RINGS.find((step) => !known(step));

    return [intro, ...columns, hidden === undefined ? '' : t.scene.unseen(hidden + 1), way].join(' ');
  };

  const last = route.length ? stretch.cells[route.length - 1][rowOf(stretch, route)] : 'soil';
  const hits = tally(stretch, route);
  const banner =
    phase === 'wrong'
      ? { text: t.scene.wrong, tone: 'bad' }
      : phase === 'steer' && last !== 'soil'
        ? { text: t.scene.hit[last], tone: isHazard(last) ? 'bad' : 'good' }
        : phase === 'dug'
          ? hits.rock + hits.water
            ? { text: t.scene.dug, tone: 'plain' }
            : { text: t.scene.clean, tone: 'good' }
          : phase === 'drive'
            ? { text: t.scene.open, tone: 'good' }
            : null;

  const end = (origin + STEPS) * CELL.width + 900;
  /** Árboles y casitas sobre el cerro, siempre en el mismo sitio. */
  const trees: number[] = [];

  for (let x = -40; x < end; x += 74) trees.push(x + Math.abs((x * 31) % 29));

  return (
    <div className={css.stage} data-scene="" data-phase={phase}>
      <p className="u-sr-only">{description()}</p>

      <svg className={css.view} viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} aria-hidden="true" focusable="false">
        <defs>
          <pattern id={`${id}-pebbles`} width="112" height={CELL.height} y={TOP - 27} patternUnits="userSpaceOnUse">
            <path className={css.pebble} d="M14 12l6-3 5 4-6 3zM62 36l8-2 3 5-9 2zM94 14l4 2-3 3zM38 44l3 2-4 2z" />
          </pattern>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4a93d6" />
            <stop offset="1" stopColor="#cfeaff" />
          </linearGradient>
          <linearGradient id={`${id}-dark`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#120d0a" stopOpacity="0" />
            <stop offset="0.5" stopColor="#120d0a" stopOpacity="0.9" />
            <stop offset="1" stopColor="#120d0a" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        <rect x="-900" y="-700" width="2300" height={SURFACE + 700} fill={`url(#${id}-sky)`} />

        <g ref={ridgeRef}>
          {[-2, -1, 0, 1, 2, 3].map((k) => (
            <path key={k} className={css.ridge} d={RIDGE} transform={`translate(${k * VIEW.width} 0)`} />
          ))}
        </g>

        {LEVELS.map((row) => (
          <rect
            key={row}
            className={css.layer}
            data-row={row}
            x="-900"
            y={row ? TOP - 27 + row * CELL.height : SURFACE}
            width="2300"
            height={row === ROWS - 1 ? 800 : row ? CELL.height + 1 : TOP - 27 + CELL.height - SURFACE + 1}
          />
        ))}
        <path className={css.surface} d={`M-900 ${SURFACE}H1400`} />

        <g ref={worldRef}>
          <rect
            x="-900"
            y={SURFACE + 4}
            width={end + 1400}
            height="700"
            fill={`url(#${id}-pebbles)`}
            pointerEvents="none"
          />

          {trees.map((x, i) => (
            <g key={x} transform={`translate(${x} ${SURFACE - 2})`}>
              {i % 5 === 2 ? (
                <path className={css.cottage} d="M-9 0V-9L0-16L9-9V0Z" />
              ) : (
                <path className={css.pine} d={i % 2 ? 'M-7 0L0-19L7 0Z' : 'M-6 0L0-14L6 0Z'} />
              )}
            </g>
          ))}

          {stretches.map((item, i) =>
            RINGS.flatMap((step) =>
              LEVELS.map((row) => {
                const ground = item.stretch.cells[step][row];
                const taken = ground === 'sample' && step < bored(i) && item.route[step] === row;
                const veiled = i === index && !finished && !known(step);

                if (ground === 'soil' || taken || veiled) return null;

                const { x, y } = spot(i * STEPS + step + 1, row);

                return (
                  <g key={`${i}-${step}-${row}`} data-find={ground} transform={`translate(${x} ${y})`}>
                    <Find ground={ground} />
                  </g>
                );
              })
            )
          )}

          {/* Al otro lado de la montaña */}
          {finished && mouth && (
            <g className={css.outside}>
              <path
                className={css['outside-sky']}
                d={`M${mouth.x - 6} ${SURFACE - 2}L${mouth.x + 22} ${mouth.y + 22}H${mouth.x + 900}V${SURFACE - 2}Z`}
                fill={`url(#${id}-sky)`}
              />
              <path
                className={css['outside-ground']}
                d={`M${mouth.x + 22} ${mouth.y + 22}H${mouth.x + 900}v800H${mouth.x + 22}Z`}
              />
            </g>
          )}

          {/* El túnel: concreto, hueco y las juntas de los anillos */}
          {['tube', 'hole', 'rings'].map((part) => (
            <path
              key={part}
              className={css[part]}
              d={line([entrance, ...settled, ...(finished && mouth ? [mouth] : [])])}
            />
          ))}
          <g ref={liveRef}>
            <path className={css.tube} />
            <path className={css.hole} />
          </g>

          {stretches.map((item, i) =>
            item.route.slice(0, bored(i)).map((row, step) => {
              const ground = item.stretch.cells[step][row];

              if (!isHazard(ground)) return null;

              const { x, y } = spot(i * STEPS + step + 1, row);

              return (
                <g key={`${i}-${step}`} className={css.mark} data-mark={ground} transform={`translate(${x} ${y})`}>
                  <circle r="11" />
                  <path d="M-4.500-4.500l9 9M4.500-4.500l-9 9" />
                </g>
              );
            })
          )}

          {/* Lo que el radar no alcanza */}
          {!finished &&
            RINGS.map((step) => {
              const { x } = spot(origin + step + 1, 0);

              return (
                <g key={`${origin}-${step}`} className={css.fog} data-fog={step} data-clear={known(step) || undefined}>
                  <rect x={x - CELL.width / 2} y={SURFACE + 4} width={CELL.width + 0.5} height="700" />
                  {LEVELS.map((row) => (
                    <text key={row} x={x} y={spot(0, row).y + 8}>
                      ?
                    </text>
                  ))}
                </g>
              );
            })}

          {!finished && (
            <rect
              x={spot(origin + STEPS, 0).x + CELL.width / 2}
              y={SURFACE + 4}
              width="700"
              height="700"
              fill={`url(#${id}-dark)`}
            />
          )}

          {(phase === 'right' || (phase === 'steer' && !route.length)) && (
            <g key={`sweep-${origin}`} className={css.sweep} transform={`translate(${spot(origin, 0).x + 40} 0)`}>
              <path
                data-radar={radar}
                d={`M0 ${SURFACE + 4}V${VIEW.height}`}
                style={{ '--reach': `${(radar === 'full' ? STEPS : 2) * CELL.width}px` } as React.CSSProperties}
              />
            </g>
          )}

          <g transform={`translate(${entrance.x + 6} ${entrance.y})`}>
            <Portal />
          </g>
          <text className={css['portal-name']} x={entrance.x + 38} y={entrance.y - 40}>
            {t.scene.entrance}
          </text>

          {mouth && (
            <g data-exit={stretch.exit}>
              <g transform={`translate(${mouth.x} ${mouth.y})`}>
                <Portal lit />
              </g>
              <text className={css['portal-name']} x={mouth.x - 8} y={mouth.y - 40}>
                {t.scene.way}
              </text>
            </g>
          )}

          {phase === 'steer' &&
            MOVES.filter((move) => wayOf(stretch, route, move) === 'open').map((move) => {
              const { x, y } = spot(origin + route.length + 1, rowOf(stretch, route) + move);

              return (
                <rect
                  key={`${route.length}-${move}`}
                  className={css.target}
                  data-target={move}
                  x={x - CELL.width / 2 + 4}
                  y={y - CELL.height / 2 + 3}
                  width={CELL.width - 8}
                  height={CELL.height - 6}
                  rx="10"
                  onClick={() => onTap(move)}
                />
              );
            })}

          <g ref={machineRef} data-machine="" visibility={finished ? 'hidden' : undefined}>
            <g className={css.rig}>
              <Machine />
              <circle data-cutter="" cx="28" r="1" fill="none" />
            </g>
          </g>

          {finished &&
            VEHICLES.map((i) => (
              <g key={i} ref={(el) => void (fleetRef.current[i] = el)} data-train={i}>
                <Vehicle kind={i} />
              </g>
            ))}
        </g>

        {phase === 'wrong' && <rect className={css.alarm} x="-900" y="-700" width="2300" height="1800" />}
      </svg>

      {banner && (
        <p key={`banner-${turn}-${route.length}`} className={css.banner} data-tone={banner.tone} aria-hidden="true">
          {banner.text}
        </p>
      )}
    </div>
  );
};
