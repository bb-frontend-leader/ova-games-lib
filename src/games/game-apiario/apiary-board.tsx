import { useId, useRef } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { ApiaryIcon } from './apiary-icons';
import { Bee, Drop, Flower } from './apiary-pieces';
import { i18n } from './lib/constant';
import { CELLS, gainOf, reachOf, SPAN } from './lib/hive';
import { hexPoints, HONEY, INK } from './lib/shapes';

import type { Harvest, Hive, Journey, Phase, Report } from './types/types';

import css from './game-apiario.module.css';

const SHAPE = hexPoints(46);
const RING = hexPoints(40);
const REACH = hexPoints(35);
const RING_IN = hexPoints(35.5);

/** Posición del centro de una celda, en porcentaje del panal. */
const at = (cell: number) => ({
  left: `${((CELLS[cell].x + SPAN.width / 2) / SPAN.width) * 100}%`,
  top: `${((CELLS[cell].y + SPAN.height / 2) / SPAN.height) * 100}%`
});

const KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];

interface Props {
  phase: Phase;
  journey: Journey;
  hive: Hive;
  /** Celdas tapadas con cera mientras se escoge. */
  veiled: number[];
  /** Se vio todo el panal: la pregunta salió a la primera. */
  clear: boolean;
  pick: number | null;
  harvest: Harvest | null;
  report: Report | null;
  onPick: (cell: number) => void;
}

/** El panal: diecinueve celdas con néctar, donde se escoge dónde poner la abeja. */
export const ApiaryBoard: React.FC<Props> = ({
  phase,
  journey,
  hive,
  veiled,
  clear,
  pick,
  harvest,
  report,
  onPick
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const hatch = useId();
  const boardRef = useRef<HTMLDivElement>(null);

  const planning = phase === 'plan';
  const free = CELLS.filter(({ i }) => !hive.bees.includes(i));
  /** A la celda escogida (o a la primera libre) se llega con Tab. */
  const stop = pick ?? free[0].i;
  const reach = planning && pick !== null ? reachOf(pick) : [];

  const stateOf = (cell: number) => {
    if (hive.bees.includes(cell)) return 'bee';
    if (hive.taken[cell]) return 'taken';

    const covered = phase === 'ask' || phase === 'wrong' || (planning && veiled.includes(cell));

    return covered ? 'capped' : 'open';
  };

  const labelOf = (cell: number) => {
    const { row, col } = CELLS[cell];
    const state = stateOf(cell);
    const name = t.cell.name(row + 1, col + 1);

    if (state === 'bee') return `${name}, ${t.cell.bee(hive.bees.indexOf(cell) + 1)}`;

    const what =
      state === 'capped'
        ? t.cell.capped
        : state === 'taken'
          ? t.cell.taken
          : hive.nectar[cell]
            ? t.cell.nectar(hive.nectar[cell])
            : t.cell.none;
    const gain = gainOf(hive, cell, veiled);

    return `${name}: ${what}. ${t.cell.gain(gain.known, gain.hidden)}`;
  };

  /** A dónde lleva cada flecha, entre las celdas que no tienen abeja. */
  const goTo = (from: number, key: string) => {
    const index = free.findIndex(({ i }) => i === from);

    if (key === 'ArrowRight') return free[(index + 1) % free.length].i;
    if (key === 'ArrowLeft') return free[(index - 1 + free.length) % free.length].i;
    if (key === 'Home') return free[0].i;
    if (key === 'End') return free[free.length - 1].i;

    const step = key === 'ArrowDown' ? 1 : -1;
    const here = CELLS[from];

    for (let row = here.row + step; row >= 0 && row <= 4; row += step) {
      const near = free
        .filter((cell) => cell.row === row)
        .sort((a, b) => Math.abs(a.x - here.x) - Math.abs(b.x - here.x))[0];

      if (near) return near.i;
    }

    return from;
  };

  const onKeyDown = (event: React.KeyboardEvent, cell: number) => {
    if (!KEYS.includes(event.key) || event.ctrlKey || event.metaKey || event.altKey) return;

    event.preventDefault();

    const next = goTo(cell, event.key);

    onPick(next);
    boardRef.current?.querySelector<HTMLElement>(`[data-cell="${next}"]`)?.focus();
  };

  const banner = () => {
    if (phase === 'wrong') return { text: t.scene.wrong, icon: 'warn' as const };
    if (phase === 'plan') {
      return { text: clear ? t.scene.clear : t.scene.veiled(veiled.length), icon: 'hive' as const };
    }
    if (phase === 'harvest' && !report && harvest) return { text: t.scene.got(harvest.drops), icon: 'drop' as const };
    if (phase === 'harvest' || phase === 'done') return { text: t.scene.full, icon: 'check' as const };

    return { text: t.scene.closed, icon: 'hive' as const };
  };

  const { text, icon } = banner();

  // La abeja cae en su celda, las celdas cosechadas se hinchan y sale la cuenta
  useGSAP(
    () => {
      const root = boardRef.current;

      if (!root || !harvest || !canAnimate) return;

      const bee = root.querySelector(`[data-cell="${harvest.cell}"] [data-bee]`);
      const cells = root.querySelectorAll('[data-new] [data-shape]');
      const pop = root.querySelector('[data-pop]');
      const line = gsap.timeline();

      if (bee) {
        line.from(bee, { y: -90, scale: 2.4, rotate: -28, opacity: 0, duration: 0.55, ease: 'bounce.out' });
      }

      line.fromTo(
        cells,
        { scale: 1 },
        { scale: 1.14, duration: 0.16, yoyo: true, repeat: 1, stagger: 0.05, ease: 'power1.inOut' },
        bee ? '-=0.05' : 0
      );

      if (pop) line.from(pop, { scale: 0, opacity: 0, y: 12, duration: 0.3, ease: 'back.out(2.2)' }, '-=0.25');
    },
    { scope: boardRef, dependencies: [harvest, canAnimate] }
  );

  const label = [t.scene.board(journey.panal + 1, journey.panals), text].join(' ');

  return (
    <div className={css.stage} data-stage="" data-phase={phase}>
      <p
        className={css.alert}
        data-tone={phase === 'wrong' ? 'bad' : phase === 'plan' ? 'good' : undefined}
        aria-hidden="true"
      >
        <ApiaryIcon name={icon} className={css['alert-icon']} />
        <strong>{text}</strong>
      </p>

      <div className={css.frame}>
        <div
          ref={boardRef}
          className={css.board}
          role={planning ? 'radiogroup' : 'img'}
          aria-label={planning ? `${t.scene.board(journey.panal + 1, journey.panals)} ${t.plan.title}` : label}
        >
          {/* El rayado de las celdas ya cosechadas */}
          <svg className={css.defs} width="0" height="0" aria-hidden="true" focusable="false">
            <defs>
              <pattern id={hatch} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="9" height="9" fill="#ffc933" />
                <rect width="4" height="9" fill="#f2a900" />
              </pattern>
            </defs>
          </svg>

          {CELLS.map(({ i }) => {
            const state = stateOf(i);
            const nectar = hive.nectar[i];
            const picked = pick === i;
            const live = planning && state !== 'bee';
            const best = phase === 'harvest' && report && !report.perfect && report.bestCells.includes(i);

            // Solo se escoge en el panal con las flechas: el resto del tiempo es un dibujo, sin botones
            const mark = {
              className: css.cell,
              style: at(i),
              'data-cell': i,
              'data-state': state,
              'data-level': state === 'open' ? nectar : undefined,
              'data-pick': picked || undefined,
              'data-reach': (reach.includes(i) && state !== 'bee') || undefined,
              'data-new': (phase === 'harvest' && harvest?.cells.includes(i)) || undefined,
              'data-best': best || undefined
            };
            const art = (
              <svg className={css.tile} viewBox="-44 -50 88 100" aria-hidden="true" focusable="false">
                <polygon className={css.shape} data-shape="" points={SHAPE} />
                {state === 'taken' && <polygon className={css.cooked} points={SHAPE} fill={`url(#${hatch})`} />}

                <polygon className={css.reach} points={REACH} />
                {state === 'open' && nectar > 0 && (
                  <g className={css.flower} transform={`scale(${0.7 + nectar * 0.12})`}>
                    <Flower />
                  </g>
                )}
                {state === 'open' && nectar > 0 && (
                  <text className={css.nectar} y="3" textAnchor="middle" dominantBaseline="central">
                    {nectar}
                  </text>
                )}
                {state === 'open' && nectar === 0 && (
                  <path className={css.sprout} d="M0 14V-2M0 4Q-12 4 -14 -8Q-2 -8 0 4M0 -2Q10 -2 12 -14Q2 -14 0 -2" />
                )}
                {state === 'capped' && <ApiaryCap />}
                {state === 'bee' && (
                  <g transform="scale(1.05)" data-bee="">
                    <Bee />
                  </g>
                )}
                {state === 'taken' && (
                  <g transform="translate(0 2)">
                    <Drop fill="#fff4cc" />
                  </g>
                )}
                {picked && (
                  <g transform="translate(25 -29)">
                    <circle r="15" fill={HONEY} stroke={INK} strokeWidth="3.5" />
                    <g transform="scale(0.55)">
                      <Bee />
                    </g>
                  </g>
                )}
                <polygon className={css.ring} points={RING} />
                <polygon className={css['ring-in']} points={RING_IN} />
                {best && (
                  <g transform="translate(20 -26)">
                    <circle r="17" fill="#ffffff" stroke={INK} strokeWidth="4" />
                    <path d="M0 -10L8 0L0 10L-8 0Z" fill={INK} />
                  </g>
                )}
              </svg>
            );

            return planning ? (
              <button
                key={i}
                type="button"
                {...mark}
                role="radio"
                aria-checked={picked}
                aria-label={labelOf(i)}
                tabIndex={i === stop ? 0 : -1}
                disabled={!live}
                onClick={live ? () => onPick(i) : undefined}
                onKeyDown={live ? (event) => onKeyDown(event, i) : undefined}
              >
                {art}
              </button>
            ) : (
              <div key={i} {...mark}>
                {art}
              </div>
            );
          })}

          {phase === 'harvest' && harvest && (
            <span className={css.pop} style={at(harvest.cell)} data-pop="" aria-hidden="true">
              <ApiaryIcon name="drop" />
              {t.scene.got(harvest.drops)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

/** La tapa de cera de una celda: un hexágono con una interrogación. */
const ApiaryCap = () => (
  <g>
    <polygon className={css.wax} points={hexPoints(31)} />
    <path className={css.mark} d="M-9 -8a9 9 0 1 1 14 7.500c-3 2-5 3.500-5 7M0 18.500v.1" />
  </g>
);
