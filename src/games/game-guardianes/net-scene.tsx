import { useRef } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { i18n, KIND_COLORS } from './lib/constant';
import { COLS, countOf, coverOf, ENEMIES, pointOf, reaches, ROWS } from './lib/net';
import { NetIcon } from './net-icons';
import { Art, Boost, Cloud, Guard, Intrude, Server } from './net-pieces';

import type { Battle, Defense, Enemy, Kind, Phase, Report } from './types/types';

import css from './game-guardianes.module.css';

/** Lado de una casilla en el dibujo. */
const SIDE = 100;
/** Segundos que dura cada paso de una oleada. */
const TICK = 0.19;
const CELLS = [...Array(COLS * ROWS).keys()];

const ARROWS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1]
};

const centerOf = (cell: number) => {
  const { row, col } = pointOf(cell);

  return { x: (col + 0.5) * SIDE, y: (row + 0.5) * SIDE };
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

interface Props {
  phase: Phase;
  turn: number;
  network: number;
  path: number[];
  defenses: Defense[];
  /** La oleada que viene (o la que está pasando). */
  incoming: Enemy[];
  /** El tipo escogido: lo que se vería al instalar. */
  kind: Kind;
  strong: boolean;
  selected: number | null;
  /** La casilla a la que llega el teclado. */
  cursor: number;
  health: number;
  battle: Battle | null;
  report: Report | null;
  onCell: (id: number) => void;
  onCursor: (id: number) => void;
  /** La oleada terminó de pasar. */
  onDone: () => void;
}

/** El mapa de la red visto desde arriba: el camino de internet al servidor, las defensas y la oleada. */
export const NetScene: React.FC<Props> = ({
  phase,
  turn,
  network,
  path,
  defenses,
  incoming,
  kind,
  strong,
  selected,
  cursor,
  health,
  battle,
  report,
  onCell,
  onCursor,
  onDone
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const ref = useRef<HTMLDivElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  const placing = phase === 'place';
  const running = phase === 'wave';
  const entry = path[0];
  const server = path[path.length - 1];
  const studied = placing && selected !== null && !path.includes(selected) ? selected : null;
  const range = new Set(studied === null ? [] : CELLS.filter((cell) => reaches(studied, cell)));
  const covered = new Set(studied === null ? [] : coverOf(path, studied));
  const trace = path.map((cell) => `${centerOf(cell).x},${centerOf(cell).y}`).join(' ');

  // La oleada: se calculó antes y aquí solo se muestra, paso a paso
  useGSAP(
    () => {
      if (!running || !battle) return;

      if (!canAnimate) {
        doneRef.current();
        return;
      }

      const root = ref.current;

      if (!root) return;

      const bodies = [...root.querySelectorAll<SVGGElement>('[data-intruder]')];
      const bars = [...root.querySelectorAll<SVGRectElement>('[data-hp]')];
      const lines = [...root.querySelectorAll<SVGLineElement>('[data-shot]')];
      const counter = root.querySelector<SVGTextElement>('[data-health]');
      const hit = root.querySelector<SVGCircleElement>('[data-hit]');
      const { frames, intruders } = battle;
      const end = path.length - 1;

      const paint = (time: number) => {
        const at = Math.min(frames.length - 1, Math.floor(time));
        const part = time - at;
        const frame = frames[at];
        const spots: { x: number; y: number }[] = [];
        let damage = 0;
        let struck = false;

        frame.intruders.forEach((unit, i) => {
          const { hp, cost } = ENEMIES[intruders[i].enemy];
          // Los que llegan al final de este paso restan al entrar
          const arrives = unit.stage === 'run' && unit.left > 0 && unit.at + 1 >= end;

          if (unit.stage === 'in' || (arrives && part > 0.8)) damage += cost;
          if (arrives && part > 0.6) struck = true;

          if (unit.stage !== 'run') {
            bodies[i]?.setAttribute('visibility', 'hidden');
            return;
          }

          const falls = unit.left <= 0;
          const from = centerOf(path[unit.at]);
          const to = centerOf(path[Math.min(end, unit.at + 1)]);
          const move = falls ? Math.min(part, 0.35) : part;
          const spot = { x: from.x + (to.x - from.x) * move, y: from.y + (to.y - from.y) * move };
          const gone = falls ? clamp((part - 0.35) / 0.5) : 0;

          spots[i] = spot;
          bodies[i]?.setAttribute('visibility', 'visible');
          bodies[i]?.setAttribute('transform', `translate(${spot.x} ${spot.y}) scale(${1 + gone * 0.7})`);
          bodies[i]?.setAttribute('opacity', String(1 - gone));
          bars[i]?.setAttribute('width', String((54 * (part > 0.3 ? unit.left : unit.hp)) / hp));
        });

        lines.forEach((line, d) => {
          const shot = frame.shots.find((item) => item.defense === d);
          const spot = shot && spots[shot.intruder];

          line.setAttribute('visibility', spot && part < 0.55 ? 'visible' : 'hidden');

          if (spot) {
            line.setAttribute('x2', String(spot.x));
            line.setAttribute('y2', String(spot.y));
          }
        });

        if (counter) counter.textContent = String(Math.max(0, health - damage));
        hit?.setAttribute('opacity', struck ? '0.85' : '0');
      };

      const clock = { time: 0 };

      paint(0);
      gsap.to(clock, {
        time: frames.length - 1,
        duration: (frames.length - 1) * TICK,
        delay: 0.4,
        ease: 'none',
        onUpdate: () => paint(clock.time),
        onComplete: () => doneRef.current()
      });
    },
    { scope: ref, dependencies: [running, canAnimate], revertOnUpdate: true }
  );

  const describe = (cell: number) => {
    const { row, col } = pointOf(cell);
    const step = path.indexOf(cell);
    const defense = defenses.find((item) => item.cell === cell);
    const reach = coverOf(path, cell).length;
    const what =
      cell === entry
        ? t.cell.entry
        : cell === server
          ? t.cell.server
          : step >= 0
            ? t.cell.path(step + 1)
            : defense
              ? t.cell.defense(t.kinds[defense.kind].name, defense.strong, reach)
              : t.cell.free(reach);

    return `${t.cell.position(row + 1, col + 1)}, ${what}`;
  };

  const arrows = (event: React.KeyboardEvent, cell: number) => {
    const move = ARROWS[event.key];

    if (!move || event.ctrlKey || event.metaKey || event.altKey) return;

    event.preventDefault(); // Las flechas recorren la red, no la página

    const { row, col } = pointOf(cell);
    const [r, c] = [row + move[0], col + move[1]];

    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;

    onCursor(r * COLS + c);
    ref.current?.querySelector<HTMLElement>(`[data-cell="${r * COLS + c}"]`)?.focus();
  };

  const banner =
    phase === 'wrong'
      ? { text: t.scene.wrong, tone: 'bad' }
      : phase === 'right'
        ? { text: t.scene.ready[strong ? 'strong' : 'plain'], tone: 'good' }
        : phase === 'wave'
          ? { text: t.scene.running, tone: 'alert' }
          : (phase === 'report' || phase === 'done') && report
            ? report.network?.safe
              ? { text: t.scene.safe, tone: 'good' }
              : report.clean
                ? { text: t.scene.clean, tone: 'good' }
                : { text: t.scene.passed, tone: 'bad' }
            : null;

  return (
    <div ref={ref} className={css.stage} data-scene="" data-phase={phase}>
      <p className="u-sr-only">{t.scene.board(network + 1)}</p>

      {/* La oleada que viene, o lo que está pasando */}
      <p key={banner ? `${turn}-${phase}` : 'incoming'} className={css.alert} data-tone={banner?.tone}>
        {banner ? (
          <>
            <NetIcon name={banner.tone === 'good' ? 'shield' : 'warn'} className={css['alert-icon']} />
            <strong>{banner.text}</strong>
          </>
        ) : (
          <>
            <b>{t.desk.coming}:</b>
            {countOf(incoming).map(({ enemy, count }) => (
              <span key={enemy} className={css.foe} data-enemy={enemy}>
                <Art className={css['foe-art']}>
                  <Intrude enemy={enemy} />
                </Art>
                {t.enemies[enemy].count(count)}
              </span>
            ))}
          </>
        )}
      </p>

      <div className={css.frame}>
        <div className={css.board}>
          <svg className={css.layer} viewBox={`0 0 ${COLS * SIDE} ${ROWS * SIDE}`} aria-hidden="true" focusable="false">
            <polyline points={trace} fill="none" stroke="#7cf5c8" strokeWidth="74" strokeLinejoin="round" />
            <polyline points={trace} fill="none" stroke="#0b4a3e" strokeWidth="64" strokeLinejoin="round" />
            <polyline
              className={css.flow}
              data-flow=""
              points={trace}
              fill="none"
              stroke="#7cf5c8"
              strokeWidth="5"
              strokeDasharray="12 22"
              strokeLinecap="round"
              opacity="0.7"
            />
            <g transform={`translate(${centerOf(entry).x} ${centerOf(entry).y})`}>
              <Cloud />
              <text y="8" textAnchor="middle" fontSize="19" fontWeight="900" fill="#04211d">
                {t.scene.internet}
              </text>
            </g>
            <g transform={`translate(${centerOf(server).x} ${centerOf(server).y})`}>
              <Server />
            </g>
          </svg>

          <div className={css.grid} role="group" aria-label={t.scene.board(network + 1)}>
            {CELLS.map((cell) => {
              const onPath = path.includes(cell);
              const defense = defenses.find((item) => item.cell === cell);
              const open = placing && !onPath && !defense;

              return (
                <button
                  key={`${network}-${cell}`}
                  type="button"
                  className={css.cell}
                  data-cell={cell}
                  data-path={onPath ? path.indexOf(cell) : undefined}
                  data-defense={defense?.kind}
                  data-open={open || undefined}
                  data-range={range.has(cell) || undefined}
                  data-covered={covered.has(cell) || undefined}
                  data-selected={studied === cell || undefined}
                  tabIndex={placing && cursor === cell ? 0 : -1}
                  aria-disabled={open ? undefined : true}
                  aria-label={describe(cell)}
                  onClick={() => onCell(cell)}
                  onKeyDown={(event) => {
                    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
                    else arrows(event, cell);
                  }}
                >
                  {defense ? (
                    <Art className={css.guard}>
                      <Guard kind={defense.kind} />
                      {defense.strong && <Boost />}
                    </Art>
                  ) : studied === cell ? (
                    // La defensa que se está probando
                    <Art className={css.ghost}>
                      <Guard kind={kind} />
                      {strong && <Boost />}
                    </Art>
                  ) : null}
                </button>
              );
            })}
          </div>

          <svg
            className={`${css.layer} ${css.over}`}
            viewBox={`0 0 ${COLS * SIDE} ${ROWS * SIDE}`}
            aria-hidden="true"
            focusable="false"
          >
            {running && battle && (
              <>
                {defenses.map((defense) => (
                  <line
                    key={defense.cell}
                    data-shot=""
                    x1={centerOf(defense.cell).x}
                    y1={centerOf(defense.cell).y}
                    x2={centerOf(defense.cell).x}
                    y2={centerOf(defense.cell).y}
                    stroke={KIND_COLORS[defense.kind]}
                    strokeWidth="9"
                    strokeLinecap="round"
                    visibility="hidden"
                  />
                ))}
                {battle.intruders.map(({ enemy }, i) => (
                  <g key={`${turn}-${i}`} data-intruder={enemy} visibility="hidden">
                    <g transform="scale(0.82)">
                      <Intrude enemy={enemy} />
                    </g>
                    <rect x="-29" y="-45" width="58" height="11" rx="5" fill="#04211d" />
                    <rect data-hp="" x="-27" y="-43" width="54" height="7" rx="3" fill="#7cf5c8" />
                  </g>
                ))}
              </>
            )}

            {/* La protección que le queda al servidor. Durante la oleada la cuenta se pinta a mano, así que lleva su
                propio nodo: al terminar se dibuja uno nuevo con la cifra de verdad */}
            <g key={running ? 'live' : 'still'} transform={`translate(${centerOf(server).x} ${centerOf(server).y})`}>
              <circle data-hit="" r="46" fill="none" stroke="#ff4f6d" strokeWidth="10" opacity="0" />
              <g transform="translate(27 31)" data-badge="">
                <circle r="19" fill="#04211d" stroke="#7cf5c8" strokeWidth="4" />
                <text data-health="" y="8" textAnchor="middle" fontSize="23" fontWeight="900" fill="#ffffff">
                  {health}
                </text>
              </g>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
};
