import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { i18n } from './lib/constant';
import { center, COLS, ROWS, TILE } from './lib/robot';
import { Floor, Goal, Pad, Robot, Wall } from './robot-pieces';

import type { Frame, Mission, Phase, Run } from './types/types';

import css from './game-robot.module.css';

const MARGIN = 10;
const BOARD = { width: COLS * TILE, height: ROWS * TILE };
/** En ancho, a la derecha del tablero va la ficha de la misión. */
const PANEL = { x: BOARD.width + MARGIN * 3, width: 240 };
const WIDE = { width: PANEL.x + PANEL.width + MARGIN, height: BOARD.height + MARGIN * 2 };
const NARROW = { width: BOARD.width + MARGIN * 2, height: BOARD.height + MARGIN * 2 };

/** Cuánto asoma el robot hacia donde choca (fracción de casilla). */
const BUMP = 0.12;
/** Dónde se marca el golpe: sobre el obstáculo, o en el borde sin salirse del dibujo. */
const HIT = { wall: 0.62, edge: 0.42 };
/** Duración de un giro y de avanzar una casilla (s). */
const TURN_S = 0.34;
const MOVE_S = 0.32;

interface Pose {
  x: number;
  y: number;
  angle: number;
}

/** Dónde queda el robot tras un movimiento. Al chocar solo asoma hacia la casilla. */
const poseAfter = (frame: Frame, from: Pose): Pose => {
  const to = center(frame);
  const reach = frame.kind === 'bump' ? BUMP : 1;

  return { x: from.x + (to.x - from.x) * reach, y: from.y + (to.y - from.y) * reach, angle: frame.angle };
};

/** La posición del robot solo se escribe aquí: React no la toca al redibujar. */
const place = (robot: SVGGElement | null, { x, y, angle }: Pose) =>
  robot?.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);

interface Props {
  phase: Phase;
  turn: number;
  mission: Mission;
  /** El último programa ejecutado en esta misión. */
  result: Run | null;
  /** El robot empieza a cumplir un paso del programa. */
  onStep: (step: number) => void;
  /** El robot terminó el recorrido. */
  onRan: () => void;
}

/** La escena: el tablero visto desde arriba con el robot, los obstáculos y la meta. */
export const RobotScene: React.FC<Props> = ({ phase, turn, mission, result, onStep, onRan }) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const [narrow, setNarrow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const robotRef = useRef<SVGGElement>(null);
  const stepRef = useRef(onStep);
  const ranRef = useRef(onRan);
  stepRef.current = onStep;
  ranRef.current = onRan;

  useLayoutEffect(() => {
    // Se mide el marco, no la escena: en pantallas bajas la escena se achica sin que haga falta cambiar el dibujo
    const frame = stageRef.current?.parentElement;

    if (!frame) return;

    // Una sección oculta mide cero
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width) setNarrow(contentRect.width < 460);
    });

    observer.observe(frame);

    return () => observer.disconnect();
  }, []);

  const info = t.missions[mission.theme];
  const running = phase === 'run';
  const arrived = result?.end === 'goal' && (phase === 'arrived' || phase === 'done');
  const crashed = phase === 'crash' && result ? result : null;
  const view = narrow ? NARROW : WIDE;
  const start = { ...center(mission.start), angle: mission.heading * 90 };
  const goal = center(mission.goal);

  /** Quieto: en la salida mientras se arma el programa, y donde terminó tras ejecutarlo. */
  const finished = arrived || crashed ? result : null;
  const { x, y, angle } = finished ? finished.frames.reduce((from, frame) => poseAfter(frame, from), start) : start;

  useLayoutEffect(() => {
    if (!running) place(robotRef.current, { x, y, angle });
  }, [running, x, y, angle]);

  // El recorrido: un movimiento tras otro
  useGSAP(
    () => {
      if (!running || !result) return;

      if (!canAnimate) {
        ranRef.current();
        return;
      }

      const robot = { ...start };
      const timeline = gsap.timeline({ delay: 0.25, onUpdate: () => void place(robotRef.current, robot) });
      let from = start;

      place(robotRef.current, robot);

      result.frames.forEach((frame, i) => {
        const to = poseAfter(frame, from);

        if (result.frames[i - 1]?.step !== frame.step) timeline.call(() => stepRef.current(frame.step));

        if (frame.kind === 'bump') {
          // Golpea, rebota un poco y queda pegado
          const hit = poseAfter({ ...frame, kind: 'move' }, from);

          timeline
            .to(robot, {
              x: from.x + (hit.x - from.x) * 0.42,
              y: from.y + (hit.y - from.y) * 0.42,
              duration: 0.2,
              ease: 'power2.in'
            })
            .to(robot, { x: to.x, y: to.y, duration: 0.2, ease: 'back.out(3)' });
        } else {
          timeline.to(robot, {
            ...to,
            duration: frame.kind === 'turn' ? TURN_S : MOVE_S,
            ease: frame.kind === 'turn' ? 'power1.inOut' : 'none'
          });
        }

        from = to;
      });

      timeline.call(() => ranRef.current(), undefined, '+=0.35');
    },
    { scope: stageRef, dependencies: [running, canAnimate], revertOnUpdate: true }
  );

  /** El rastro de la última ejecución, para corregir. */
  const trace = result && result.end !== 'goal' && (phase === 'build' || phase === 'crash') ? result : null;
  const bump = trace?.frames[trace.frames.length - 1];
  const last = trace?.path[trace.path.length - 1];
  /** El golpe: un punto entre la última casilla pisada y la del choque. */
  const reach = trace?.end === 'edge' ? HIT.edge : HIT.wall;
  const spot =
    bump?.kind === 'bump' && last
      ? {
          x: center(last).x + (center(bump).x - center(last).x) * reach,
          y: center(last).y + (center(bump).y - center(last).y) * reach
        }
      : null;

  const banner =
    phase === 'wrong'
      ? t.scene.wrong
      : crashed && crashed.end !== 'goal'
        ? t.scene[crashed.end]
        : phase === 'arrived'
          ? t.scene.arrived
          : null;
  /** En angosto el aviso va en la fila de arriba o de abajo que no tenga al robot ni la meta; si no, en el centro. */
  const busy = [mission.goal.y, phase === 'arrived' ? mission.goal.y : (last?.y ?? mission.start.y)];
  const side = !busy.includes(0) ? 'top' : !busy.includes(ROWS - 1) ? 'bottom' : 'middle';
  const walls = mission.walls.map(({ x, y }) => t.scene.cell(x + 1, y + 1)).join('; ');

  return (
    <div
      ref={stageRef}
      className={css.stage}
      data-scene=""
      data-narrow={narrow || undefined}
      data-phase={phase}
      data-banner={banner ? '' : undefined}
    >
      <p className="u-sr-only">
        {t.scene.board(COLS, ROWS)}{' '}
        {t.scene.robot(mission.start.x + 1, mission.start.y + 1, t.headings[mission.heading])}{' '}
        {t.scene.goal(info.goal, mission.goal.x + 1, mission.goal.y + 1)} {t.scene.walls(info.wall, walls)}
      </p>

      <svg className={css.view} viewBox={`0 0 ${view.width} ${view.height}`} aria-hidden="true" focusable="false">
        <g transform={`translate(${MARGIN} ${MARGIN})`}>
          <Floor />

          <circle className={css.start} cx={start.x} cy={start.y} r="43" />

          {trace && trace.path.length > 1 && (
            <polyline className={css.trace} points={trace.path.map((c) => `${center(c).x},${center(c).y}`).join(' ')} />
          )}

          <g
            data-goal=""
            data-cell={`${mission.goal.x},${mission.goal.y}`}
            transform={`translate(${goal.x} ${goal.y})`}
          >
            <Pad done={arrived} />
            <g className={arrived ? css.cheer : undefined}>
              <Goal theme={mission.theme} done={arrived} />
            </g>
          </g>

          {mission.walls.map((wall) => {
            const at = center(wall);

            return (
              <g key={`${wall.x},${wall.y}`} data-wall={`${wall.x},${wall.y}`} transform={`translate(${at.x} ${at.y})`}>
                <Wall theme={mission.theme} />
              </g>
            );
          })}

          <g ref={robotRef} data-robot="">
            {/* El meneo va en un grupo aparte para no pisar la posición */}
            <g key={`${phase}-${turn}`} className={phase === 'wrong' || crashed ? css.shake : undefined}>
              <Robot theme={mission.theme} />
            </g>
          </g>

          {phase === 'wrong' && (
            <text className={css.puzzled} x={start.x} y={start.y < TILE ? start.y + 78 : start.y - 52}>
              ?!
            </text>
          )}

          {spot && (
            <g className={css.hit} transform={`translate(${spot.x} ${spot.y})`}>
              <path d="M-15-15l30 30M15-15l-30 30" />
            </g>
          )}
        </g>

        {!narrow && (
          <g transform={`translate(${PANEL.x} ${MARGIN})`}>
            <rect className={css.panel} width={PANEL.width} height={BOARD.height} rx="18" />
            <g transform="translate(120 190) scale(1.7)">
              <Pad done={arrived} />
              <Goal theme={mission.theme} done={arrived} />
            </g>
            <text className={css.legend} x="120" y="304">
              {t.scene.goalTag}
            </text>
            {/* El aviso ocupa este sitio mientras se ve */}
            <g className={css.avoid}>
              <g transform="translate(120 388) scale(0.82)">
                <Wall theme={mission.theme} />
              </g>
              <text className={css.legend} x="120" y="458">
                {t.scene.avoid}
              </text>
            </g>
          </g>
        )}
      </svg>

      {!narrow && (
        <p
          className={css.nameplate}
          style={{
            left: `${(PANEL.x / view.width) * 100}%`,
            top: `${((MARGIN + 20) / view.height) * 100}%`,
            width: `${(PANEL.width / view.width) * 100}%`
          }}
          aria-hidden="true"
        >
          {info.name}
        </p>
      )}

      {banner && (
        <p
          key={`banner-${turn}`}
          className={css.banner}
          data-tone={phase === 'arrived' ? 'good' : 'bad'}
          data-side={side}
          aria-hidden="true"
        >
          {banner}
        </p>
      )}
    </div>
  );
};
