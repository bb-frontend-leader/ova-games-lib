import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { burst, centerIn, focusInView } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { FX_COLORS, i18n, rankOf, SCORE } from './lib/constant';
import {
  adviceFor,
  beside,
  cellsOf,
  colsFor,
  groupIndex,
  itemOf,
  patchesOf,
  plain,
  pointsFor,
  startRound,
  totalGroups,
  totalItems,
  usedGroups
} from './lib/garden';
import { SilletaBoard } from './silleta-board';
import { SilletaCard } from './silleta-card';
import { SilletaIcon } from './silleta-icons';
import { SilletaInit } from './silleta-init';
import { SilletaParade } from './silleta-parade';
import { SilletaSummary } from './silleta-summary';

import type { FocusTarget, SilletaResult, SilletaRound, SilletaSummary as Summary, State } from './types/types';

import css from './game-silleta.module.css';

const PETALS = ['ellipse(30% 50% at 50% 50%)', 'circle(50%)', 'polygon(50% 0, 90% 55%, 50% 100%, 10% 55%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en el juego. */
const RESULT_MS = { final: 2800, wrong: 900 };
/** Pausa (ms) tras cambiar de paso: un doble toque no clasifica ni siembra sin haber leído. */
const GUARD_MS = 400;

const createState = (rounds: SilletaRound[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startRound(rounds[0]),
  turn: 0,
  run: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  bestRun: 0,
  clean: 0,
  patches: 0,
  focus: null,
  notice
});

const summaryOf = (rounds: SilletaRound[], state: State): Summary => ({
  score: state.score,
  total: totalItems(rounds),
  firstTry: state.firstTry,
  attempts: state.attempts,
  patches: state.patches,
  groups: totalGroups(rounds),
  bestRun: state.bestRun,
  clean: state.clean,
  rank: rankOf(state.firstTry, totalItems(rounds))
});

interface Props {
  /** Las rondas, en orden. Pásalas como constante: no cambian mientras se juega. */
  rounds: SilletaRound[];
  /**
   * Se llama con cada concepto clasificado. Los aciertos se entregan al instante; los errores, un momento después.
   * El último acierto de la partida espera a que la silleta salga al desfile, para no tapar los retoques con un modal.
   */
  onResult?: (result: SilletaResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof SilletaInit;
};

/**
 * La silleta: se clasifica cada concepto y su grupo entrega una flor para armar una silleta.
 *
 * - Cada acierto da la flor del grupo, que se siembra en cualquier lugar libre.
 * - Con la silleta llena se cambian flores de sitio: cada grupo reunido en una sola mancha suma puntos.
 * - Un concepto fallado vuelve más adelante. Con tres grupos o más, una vez por silleta se puede descartar uno.
 */
const GameSilleta: React.FC<Props> & SubComponents = ({ rounds, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const [state, patch] = useReducer(
    (prev: State, next: Partial<State>) => ({ ...prev, ...next }),
    rounds,
    (list) => createState(list)
  );
  const stateRef = useRef(state); // Los manejadores leen el estado de ahora, aunque lleguen dos toques seguidos
  stateRef.current = state;

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const optionRef = useRef<HTMLButtonElement>(null);
  const cellRef = useRef<HTMLButtonElement>(null);
  const paradeRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El último acierto de la partida, a la espera de que la silleta desfile. */
  const held = useRef<(() => void) | null>(null);

  const round = rounds[state.at];
  const planted = state.cells.filter(Boolean).length;
  const joined = patchesOf(round, state.cells).length;
  const party = state.phase === 'parade';
  const parading = party || state.phase === 'done';
  const hand = state.phase === 'plant' ? itemOf(round, state.last?.id)?.group : undefined;

  /** La casilla a la que va el foco: al sembrar, una junto a su grupo; al retocar, una flor de un grupo separado. */
  const focusCell = (() => {
    if (state.phase === 'plant') {
      const free = state.cells.flatMap((id, i) => (id ? [] : [i]));

      return free.find((i) => hand !== undefined && beside(round, state.cells, i, hand)) ?? free[0] ?? -1;
    }

    if (state.phase !== 'arrange') return -1;

    const together = patchesOf(round, state.cells);
    const split = round.groups.find(({ id }) => !together.includes(id));

    return split ? (cellsOf(round, state.cells, split.id)[0] ?? 0) : 0;
  })();

  // Si el juego se desmonta antes de entregar el último acierto, se entrega igual
  useEffect(
    () => () => {
      held.current?.();
      held.current = null;
    },
    []
  );

  useEffect(() => {
    shownAt.current = performance.now();
  }, [state.turn, state.phase]);

  const ready = () => performance.now() - shownAt.current >= GUARD_MS;

  const focusOn = (to: FocusTarget) => ({ to, n: (stateRef.current.focus?.n ?? 0) + 1 });

  /** Guarda el cambio y lo deja a la vista de los siguientes manejadores sin esperar al nuevo render. */
  const apply = (next: Partial<State>) => {
    stateRef.current = { ...stateRef.current, ...next };
    patch(next);
  };

  /** Sin movimiento no hay espera, pero se deja un instante para que el foco llegue al botón antes del modal. */
  const later = (deliver: () => void, success: boolean, ms: number) =>
    defer(() => (canAnimate ? deliver() : void setTimeout(deliver, 60)), success, ms);

  const questionNotice = (current: SilletaRound, id: string) =>
    t.live.question(plain(itemOf(current, id)?.label ?? ''), current.prompt ?? t.prompt);

  const spotOf = (index: number) => {
    const cols = colsFor(stateRef.current.cells.length);

    return t.spot(Math.floor(index / cols) + 1, (index % cols) + 1);
  };

  /** Muestra el siguiente concepto (el primero de la cola). */
  const ask = (next: Partial<State> & { queue: string[] }, current: SilletaRound, notice: string) => {
    apply({
      phase: 'ask',
      turn: stateRef.current.turn + 1,
      ruled: [],
      last: null,
      focus: focusOn('option'),
      ...next,
      notice: `${notice} ${questionNotice(current, next.queue[0])}`.trim()
    });
  };

  const answer = (slot: number) => {
    const now = stateRef.current;
    const current = rounds[now.at];
    const item = itemOf(current, now.queue[0]);
    const group = current.groups[slot];

    if (now.phase !== 'ask' || !item || !group || now.ruled.includes(group.id) || !ready()) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente respuesta

    const ok = item.group === group.id;
    const previous = now.tries[item.id] ?? 0;
    const first = ok && previous === 0;
    const points = ok ? pointsFor(first) : 0;
    const run = ok ? now.run + 1 : 0;
    const result: SilletaResult = {
      result: ok,
      question: item.id,
      round: current.id,
      option: group.label,
      attempts: previous + 1,
      points
    };
    const notice = ok
      ? [t.correct.title, plain(item.explanation ?? ''), `${t.flowers[slot]}.`, t.plant]
      : [`${t.wrong.title}.`, t.wrong.back];

    apply({
      phase: ok ? 'plant' : 'wrong',
      queue: ok ? now.queue.slice(1) : now.queue,
      last: { id: item.id, group: group.id, points },
      fresh: [],
      tries: { ...now.tries, [item.id]: previous + 1 },
      misses: now.misses + (ok ? 0 : 1),
      run,
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0),
      attempts: now.attempts + 1,
      bestRun: Math.max(now.bestRun, run),
      focus: focusOn(ok ? 'cell' : 'continue'),
      notice: notice.filter(Boolean).join(' ')
    });

    const deliver = () => onResult?.(result);

    if (!ok) later(deliver, false, RESULT_MS.wrong);
    else if (now.queue.length === 1 && now.at === rounds.length - 1) held.current = deliver;
    else deliver();
  };

  const advise = () => {
    const now = stateRef.current;
    const current = rounds[now.at];
    const item = itemOf(current, now.queue[0]);

    if (now.phase !== 'ask' || now.helpUsed || !item) return;

    const out = adviceFor(current, item, now.ruled);

    if (out === undefined) return;

    apply({
      helpUsed: true,
      ruled: [...now.ruled, out],
      focus: focusOn('option'),
      notice: t.advised(plain(current.groups[groupIndex(current, out)].label))
    });
  };

  /** Siembra la flor ganada. Con la silleta llena empiezan los retoques. */
  const sow = (index: number) => {
    const now = stateRef.current;
    const current = rounds[now.at];

    if (now.phase !== 'plant' || !now.last || now.cells[index] !== null || !ready()) return;

    const cells = now.cells.map((id, i) => (i === index ? (now.last?.id ?? null) : id));
    const notice = t.sown(spotOf(index));

    if (now.queue.length) {
      ask({ cells, fresh: [index], queue: now.queue }, current, notice);
      return;
    }

    const perfect = patchesOf(current, cells).length === usedGroups(current);

    apply({
      phase: 'arrange',
      cells,
      fresh: [index],
      picked: null,
      focus: focusOn(perfect ? 'parade' : 'cell'),
      notice: `${notice} ${t.arrange.title}. ${perfect ? t.arrange.all : t.arrange.hint}`
    });
  };

  /** En los retoques: la primera flor tocada se elige y la segunda cambia de sitio con ella. */
  const swap = (index: number) => {
    const now = stateRef.current;
    const current = rounds[now.at];

    if (now.phase !== 'arrange' || !ready()) return;

    if (now.picked === null) {
      apply({ picked: index, fresh: [], notice: t.arrange.picked(spotOf(index)) });
      return;
    }

    if (now.picked === index) {
      apply({ picked: null, notice: t.arrange.dropped });
      return;
    }

    const cells = [...now.cells];
    [cells[index], cells[now.picked]] = [cells[now.picked], cells[index]];

    const together = patchesOf(current, cells);
    const status =
      together.length === usedGroups(current)
        ? t.arrange.all
        : together
            .map((id) => `${plain(current.groups[groupIndex(current, id)].label)}: ${t.arrange.joined}.`)
            .join(' ');

    apply({ cells, picked: null, fresh: [index, now.picked], notice: `${t.arrange.swapped} ${status}`.trim() });
  };

  const onCell = (index: number) => (stateRef.current.phase === 'plant' ? sow(index) : swap(index));

  /** Entrega el último acierto, una sola vez. Hasta entonces sigue retenido por si se sale de la actividad. */
  const release = () => {
    const deliver = held.current;
    held.current = null;
    deliver?.();
  };

  /** La silleta sale al desfile: se premian los grupos reunidos. */
  const present = () => {
    const now = stateRef.current;
    const current = rounds[now.at];

    if (now.phase !== 'arrange' || !ready()) return;

    const together = patchesOf(current, now.cells).length;
    const patchBonus = together * SCORE.patch;
    const cleanBonus = now.misses ? 0 : SCORE.clean;

    apply({
      phase: 'parade',
      picked: null,
      patchBonus,
      cleanBonus,
      score: now.score + patchBonus + cleanBonus,
      patches: now.patches + together,
      clean: now.clean + (cleanBonus ? 1 : 0),
      focus: focusOn('next'),
      notice: [
        t.parade.title,
        t.parade.patches(together, usedGroups(current), patchBonus),
        cleanBonus ? t.parade.clean(cleanBonus) : ''
      ]
        .filter(Boolean)
        .join(' ')
    });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  /** Tras un error: el concepto pasa al final de la cola. */
  const proceed = () => {
    if (stateRef.current.phase !== 'wrong' || !ready()) return;

    flush();
    onReset?.();

    const now = stateRef.current;

    ask({ queue: [...now.queue.slice(1), now.queue[0]] }, rounds[now.at], '');
  };

  const advance = () => {
    if (stateRef.current.phase !== 'parade' || !ready()) return;

    flush();

    const now = stateRef.current;

    if (now.at === rounds.length - 1) {
      apply({ phase: 'done', focus: focusOn('summary'), notice: t.summary.kicker });
      onFinish?.(summaryOf(rounds, now));
      return;
    }

    const next = rounds[now.at + 1];

    ask({ at: now.at + 1, ...startRound(next) }, next, t.live.round(next.title));
  };

  const restart = () => {
    flush();
    held.current = null;
    onReset?.();

    const now = stateRef.current;
    const fresh = createState(rounds);

    apply({
      ...fresh,
      game: now.game + 1,
      turn: now.turn + 1,
      focus: focusOn('option'),
      notice: `${t.live.restart} ${questionNotice(rounds[0], fresh.queue[0])}`
    });
  };

  /** Los números eligen un grupo y Escape suelta la flor elegida (con el foco dentro del juego). */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = stateRef.current;

    if (event.key === 'Escape' && now.phase === 'arrange' && now.picked !== null) {
      event.preventDefault();
      apply({ picked: null, notice: t.arrange.dropped });
      return;
    }

    const slot = Number(event.key) - 1;

    if (now.phase !== 'ask' || !Number.isInteger(slot) || slot < 0 || slot >= rounds[now.at].groups.length) return;

    event.preventDefault();
    answer(slot);
  };

  // Pétalos al llegar al desfile
  useGSAP(
    () => {
      const fx = fxRef.current;

      if (!party || !canAnimate || !fx) return;

      gsap.delayedCall(1.4, () => {
        const scene = rootRef.current?.querySelector('[data-scene]');

        if (!scene) return;

        const rect = scene.getBoundingClientRect();
        const at = centerIn(rect, fx.getBoundingClientRect());

        [-0.3, 0.3, 0].forEach((side, i) =>
          gsap.delayedCall(i * 0.3, () =>
            burst(
              fx,
              { x: at.x + side * fx.clientWidth, y: at.y - rect.height * 0.2 },
              { className: css.spark, colors: FX_COLORS, shapes: PETALS, count: 20, reach: [30, 130], gravity: 140 }
            )
          )
        );
      });
    },
    { scope: rootRef, dependencies: [party, canAnimate] }
  );

  // El foco acompaña a cada paso (no al montar)
  useEffect(() => {
    const to = state.focus?.to;

    if (!to) return;

    const frame = requestAnimationFrame(() => {
      const target = {
        option: optionRef,
        cell: cellRef,
        continue: actionRef,
        parade: paradeRef,
        next: actionRef,
        summary: summaryRef
      }[to].current;

      if (to !== 'cell') {
        focusInView(target ?? optionRef.current);
        return;
      }

      // Para sembrar hace falta ver la silleta: si no cabe donde está, se acerca
      target?.focus({ preventScroll: true });

      const scene = rootRef.current?.querySelector('[data-scene]');
      const rect = scene?.getBoundingClientRect();

      if (rect && (rect.top < 0 || rect.bottom > window.innerHeight)) {
        scene?.scrollIntoView({ block: 'start', behavior: canAnimate ? 'smooth' : 'auto' });
      }
    });

    return () => cancelAnimationFrame(frame);
    // `canAnimate` no cambia a quién enfocar: no debe repetir el movimiento
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.focus]);

  const done = state.phase === 'done';
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'flowers', label: t.hud.flowers, icon: 'flower' as const, value: `${planted}/${state.cells.length}` },
    { id: 'patches', label: t.hud.patches, icon: 'patch' as const, value: `${joined}/${usedGroups(round)}` },
    { id: 'run', label: t.hud.run, icon: 'flame' as const, value: state.run }
  ];

  return (
    <div ref={rootRef} className={`${css.silleta} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <SilletaIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <div className={css.stage} data-scene="">
          {parading ? (
            <SilletaParade
              key={`${state.game}-${round.id}`}
              flowers={state.cells.map((id) => groupIndex(round, itemOf(round, id)?.group))}
              cols={colsFor(state.cells.length)}
              prized={joined === usedGroups(round)}
            />
          ) : (
            <SilletaBoard
              key={`${state.game}-${round.id}`}
              round={round}
              phase={state.phase}
              cells={state.cells}
              hand={hand}
              picked={state.picked}
              fresh={state.fresh}
              onCell={onCell}
              focusRef={cellRef}
              focusCell={focusCell}
            />
          )}
        </div>
      </div>

      <div className={css.console}>
        {done ? (
          <SilletaSummary
            rounds={rounds}
            summary={summaryOf(rounds, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <SilletaCard
            key={round.id}
            round={round}
            state={state}
            roundsTotal={rounds.length}
            optionRef={optionRef}
            paradeRef={paradeRef}
            actionRef={actionRef}
            onAnswer={answer}
            onAdvice={advise}
            onContinue={proceed}
            onParade={present}
            onNext={advance}
          />
        )}
      </div>

      <div ref={fxRef} className={css.fx} aria-hidden="true" />
    </div>
  );
};

/** Puntos con cuenta animada. El número real va en texto para lectores de pantalla (la cuenta es solo visual). */
const Score = ({ value }: { value: number }) => {
  const canAnimate = useCanAnimate();
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);

  useGSAP(
    () => {
      const el = ref.current;

      if (!el) return;

      if (!canAnimate) {
        shown.current = value;
        el.textContent = String(value);
        return;
      }

      const counter = { value: shown.current };

      gsap.to(counter, {
        value,
        duration: 0.9,
        ease: 'power2.out',
        onUpdate: () => {
          shown.current = counter.value;
          el.textContent = String(Math.round(counter.value));
        }
      });
    },
    { dependencies: [value, canAnimate] }
  );

  return (
    <>
      <span ref={ref} aria-hidden="true" />
      <span className="u-sr-only">{value}</span>
    </>
  );
};

GameSilleta.Init = SilletaInit;

export { GameSilleta };
