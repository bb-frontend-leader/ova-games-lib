import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { BunueloCard } from './bunuelo-card';
import { BunueloIcon } from './bunuelo-icons';
import { BunueloInit } from './bunuelo-init';
import { BunueloMat } from './bunuelo-mat';
import { BunueloScene } from './bunuelo-scene';
import { BunueloSummary } from './bunuelo-summary';
import { FX_COLORS, i18n } from './lib/constant';
import {
  BUNS,
  burnOut,
  CALM_WINDOW,
  calmPlan,
  firePlan,
  friedOf,
  hasOil,
  heatOf,
  isReady,
  nextChange,
  outcomeOf,
  plain,
  pointsFor,
  rankOf,
  SCORE,
  stageAt,
  stageAtStep,
  startTurn,
  TIME,
  windowFor
} from './lib/fry';

import type {
  Batch,
  BunueloQuestion,
  BunueloResult,
  BunueloSummary as Summary,
  FocusTarget,
  Mode,
  Outcome,
  Stage,
  State
} from './types/types';

import css from './game-bunuelos.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la cocina. */
const RESULT_MS = { final: 1500, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni saca un buñuelo sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…»”]$/.test(text) ? text : `${text}.`);

/** Los números (del 1 al 4) de los que están listos en la paila. */
const readyList = (stages: Stage[], outcomes: (Outcome | null)[]) =>
  stages.flatMap((stage, i) => (!outcomes[i] && isReady(stage) ? [i + 1] : []));

const createState = (questions: BunueloQuestion[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  mode: 'fire',
  turn: 0,
  tries: {},
  run: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  buns: 0,
  lost: 0,
  batches: 0,
  perfect: 0,
  focus: null,
  notice
});

const summaryOf = (questions: BunueloQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  buns: state.buns,
  lost: state.lost,
  batches: state.batches,
  perfect: state.perfect,
  rank: rankOf(state.firstTry, questions.length, state.buns, state.batches)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: BunueloQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que salga la tanda, para no taparla con un modal.
   */
  onResult?: (result: BunueloResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al resultado, con las cifras de la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof BunueloInit;
};

/**
 * Los buñuelos: cada acierto echa una tanda de cuatro a la paila.
 *
 * - Cada uno se dora a su ritmo: se saca cuando está en su punto. Antes sale crudo y después se quema. En cada pregunta
 *   el aceite está más caliente y aguantan menos.
 * - «Sin afán» (y sin movimiento) no corre el tiempo: cada saque o espera es un momento.
 * - Los cuatro en su punto dan un premio; tres respuestas seguidas dejan el aceite justo.
 * - Un error riega la masa: descarta la respuesta.
 */
const GameBunuelos: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const total = questions.length;

  const [state, patch] = useReducer(
    (prev: State, next: Partial<State>) => ({ ...prev, ...next }),
    questions,
    (list) => createState(list)
  );
  const stateRef = useRef(state); // Los manejadores leen el estado de ahora, aunque lleguen dos toques seguidos
  stateRef.current = state;

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const startRef = useRef<HTMLButtonElement>(null);
  const bunRef = useRef<HTMLButtonElement>(null);
  const waitRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El siguiente cambio en la paila. */
  const timer = useRef(0);
  /** «Sin afán»: hasta cuándo se espera para el siguiente momento. */
  const busyUntil = useRef(0);
  /** Cuándo se pausó el fogón. */
  const pausedAt = useRef(0);
  /** El último acierto de la partida, a la espera de que salga la tanda. */
  const held = useRef<(() => void) | null>(null);

  const question = questions[state.at];
  /** Sin movimiento no hay fogón contra el tiempo. */
  const mode: Mode = canAnimate ? state.mode : 'calm';

  const clearTimer = () => window.clearTimeout(timer.current);

  const after = (ms: number, task: () => void) => {
    clearTimer();
    timer.current = window.setTimeout(task, ms);
  };

  // Si el juego se desmonta antes de entregar el último acierto, se entrega igual
  useEffect(
    () => () => {
      clearTimer();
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
    // La pausa empieza ya: otra activación puede llegar antes de que se redibuje
    if ('turn' in next || 'phase' in next) shownAt.current = performance.now();

    stateRef.current = { ...stateRef.current, ...next };
    patch(next);
  };

  /** Sin movimiento no hay espera, pero se deja un instante para que el foco llegue al botón antes del modal. */
  const later = (deliver: () => void, success: boolean, ms: number) =>
    defer(() => (canAnimate ? deliver() : void setTimeout(deliver, 60)), success, ms);

  /** Entrega el último acierto, una sola vez. Hasta entonces sigue retenido por si se sale de la actividad. */
  const release = () => {
    const deliver = held.current;
    held.current = null;
    deliver?.();
  };

  const questionNotice = (at: number) => t.live.question(at + 1, plain(questions[at].question));

  const answer = (option: number) => {
    const now = stateRef.current;
    const current = questions[now.at];
    const chosen = now.options[option];

    if (now.phase !== 'ask' || !chosen || now.crossed.includes(option) || !ready()) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente respuesta

    const ok = chosen.ok;
    const previous = now.tries[current.id] ?? 0;
    const first = ok && previous === 0;
    const points = ok ? pointsFor(first) : 0;
    const run = ok ? now.run + 1 : 0;
    const result: BunueloResult = {
      result: ok,
      question: current.id,
      option: chosen.text,
      attempts: previous + 1,
      points
    };
    const counters = {
      tries: { ...now.tries, [current.id]: previous + 1 },
      run,
      attempts: now.attempts + 1,
      turn: now.turn + 1
    };
    const deliver = () => onResult?.(result);

    if (!ok) {
      apply({
        ...counters,
        phase: 'wrong',
        slip: option,
        crossed: [...now.crossed, option],
        focus: focusOn('continue'),
        notice: [t.wrong.title, t.wrong.back].map(sentence).join(' ')
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    const oil = hasOil(run);

    apply({
      ...counters,
      phase: 'ready',
      oil,
      batch: null,
      stages: [],
      outcomes: [],
      paused: false,
      ending: false,
      call: null,
      fried: null,
      last: { text: chosen.text, points },
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('start'),
      notice: [t.correct, plain(current.explanation ?? ''), t.ready.title, oil ? t.ready.oil : '']
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** Ya salieron los cuatro: se cuenta la tanda. */
  const finish = () => {
    const now = stateRef.current;

    if (now.phase !== 'fry') return;

    clearTimer();

    const fried = friedOf(now.outcomes);

    apply({
      phase: 'result',
      batch: null,
      paused: false,
      ending: false,
      fried,
      // Cada buñuelo ya sumó al salir: falta el premio por la tanda perfecta
      score: now.score + (fried.perfect ? SCORE.perfect : 0),
      batches: now.batches + 1,
      perfect: now.perfect + (fried.perfect ? 1 : 0),
      lost: now.lost + fried.raw + fried.burnt,
      focus: focusOn('next'),
      notice: [
        fried.perfect ? t.result.perfect : t.result.end,
        t.result.golden(fried.golden, BUNS),
        fried.raw ? t.result.raw(fried.raw) : '',
        fried.burnt ? t.result.burnt(fried.burnt) : '',
        fried.perfect ? t.result.bonus(SCORE.perfect) : '',
        `+${fried.points}`
      ]
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  /** El fogón vivo: se programa el siguiente cambio de color. */
  const schedule = () => {
    const { phase, batch, outcomes, paused, ending } = stateRef.current;

    if (phase !== 'fry' || batch?.mode !== 'fire' || paused || ending) return;

    const elapsed = performance.now() - batch.start;
    const next = Math.min(
      ...batch.ready.map((at, i) => (outcomes[i] ? Infinity : nextChange(elapsed, at, batch.window)))
    );

    if (Number.isFinite(next)) after(next - elapsed + 4, tickRef.current);
  };

  /** Guarda lo que pasó en la paila y, si ya no queda ninguno, cierra la tanda. */
  const settle = (next: Partial<State> & { outcomes: (Outcome | null)[] }) => {
    const done = next.outcomes.every(Boolean);

    apply({ ...next, ending: done });

    if (!done) schedule();
    else if (canAnimate) after(TIME.end, () => finishRef.current());
    else finish();
  };

  /** Los buñuelos cambian de color con el tiempo. */
  const tick = () => {
    const now = stateRef.current;
    const { batch } = now;

    if (now.phase !== 'fry' || batch?.mode !== 'fire' || now.paused || now.ending) return;

    const elapsed = performance.now() - batch.start;
    const stages = now.stages.map((stage, i) =>
      now.outcomes[i] ? stage : stageAt(elapsed, batch.ready[i], batch.window)
    );
    const outcomes = burnOut(now.outcomes, stages);
    const burnt = outcomes.some((outcome, i) => outcome && !now.outcomes[i]);
    const list = readyList(stages, outcomes);
    const fresh = list.some((n) => !isReady(now.stages[n - 1]));

    settle({
      stages,
      outcomes,
      call: burnt ? { kind: 'burnt', n: (now.call?.n ?? 0) + 1 } : now.call,
      notice:
        burnt || fresh
          ? [burnt ? t.calls.burnt : '', list.length ? t.fry.ready(list) : ''].filter(Boolean).map(sentence).join(' ')
          : now.notice
    });
  };
  // Los temporizadores usan siempre la versión del último dibujado
  const tickRef = useRef(tick);
  tickRef.current = tick;
  const finishRef = useRef(finish);
  finishRef.current = finish;

  /** La tanda cae a la paila. */
  const start = () => {
    const now = stateRef.current;

    if (now.phase !== 'ready' || !ready()) return;

    flush();
    busyUntil.current = 0;

    const outcomes = Array<Outcome | null>(BUNS).fill(null);
    let batch: Batch;
    let stages: Stage[];

    if (mode === 'fire') {
      const window = windowFor(now.at, total) + (now.oil ? TIME.extra : 0);

      batch = { mode, start: performance.now(), ready: firePlan(), window };
      stages = Array<Stage>(BUNS).fill('raw');
    } else {
      const window = CALM_WINDOW + (now.oil ? 1 : 0);
      const plan = calmPlan();

      batch = { mode, ready: plan, window, step: 0 };
      stages = plan.map((at) => stageAtStep(0, at, window));
    }

    apply({
      phase: 'fry',
      batch,
      stages,
      outcomes,
      paused: false,
      ending: false,
      call: null,
      focus: focusOn(mode === 'fire' ? 'bun' : 'wait'),
      notice: t.ready.announce[mode]
    });
    schedule();
  };

  /** «Sin afán»: pasa un momento. `taken` es lo que se acaba de sacar, si se sacó algo. */
  const pass = (
    batch: Extract<Batch, { mode: 'calm' }>,
    stages: Stage[],
    outcomes: (Outcome | null)[],
    taken?: { bun: number; outcome: Outcome }
  ) => {
    const now = stateRef.current;
    const step = batch.step + 1;
    const next = stages.map((stage, i) => (outcomes[i] ? stage : stageAtStep(step, batch.ready[i], batch.window)));
    const settled = burnOut(outcomes, next);
    const burnt = settled.some((outcome, i) => outcome && !outcomes[i]);
    const list = readyList(next, settled);
    const kind = burnt ? 'burnt' : taken?.outcome;

    settle({
      batch: { ...batch, step },
      stages: next,
      outcomes: settled,
      call: kind ? { kind, n: (now.call?.n ?? 0) + 1 } : null,
      notice: [
        taken ? t.bun(taken.bun + 1, t.calls[taken.outcome]) : '',
        burnt ? t.calls.burnt : '',
        t.fry.moment(step + 1),
        list.length ? t.fry.ready(list) : t.fry.none
      ]
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });
  };

  const take = (bun: number) => {
    const now = stateRef.current;
    const { batch } = now;
    const at = performance.now();

    if (now.phase !== 'fry' || !batch || now.ending || now.paused || !ready()) return;
    if (now.outcomes[bun] !== null) return;
    if (batch.mode === 'calm' && at < busyUntil.current) return;

    // Cuenta el punto en que está justo ahora, aunque el dibujo todavía no haya cambiado
    const stage = batch.mode === 'fire' ? stageAt(at - batch.start, batch.ready[bun], batch.window) : now.stages[bun];

    if (stage === 'burnt') {
      tick();
      return;
    }

    const outcome = outcomeOf(stage);
    const outcomes = now.outcomes.map((value, i) => (i === bun ? outcome : value));
    const stages = now.stages.map((value, i) => (i === bun ? stage : value));

    apply({
      buns: now.buns + (outcome === 'golden' ? 1 : 0),
      score: now.score + (outcome === 'golden' ? SCORE.bun : 0)
    });

    if (batch.mode === 'calm') {
      busyUntil.current = at + TIME.step;
      pass(batch, stages, outcomes, { bun, outcome });
      return;
    }

    settle({
      stages,
      outcomes,
      call: { kind: outcome, n: (now.call?.n ?? 0) + 1 },
      notice: sentence(t.bun(bun + 1, t.calls[outcome]))
    });
  };

  /** «Sin afán»: dejar pasar un momento sin sacar nada. */
  const wait = () => {
    const now = stateRef.current;
    const at = performance.now();

    if (now.phase !== 'fry' || now.batch?.mode !== 'calm' || now.ending || !ready()) return;
    if (at < busyUntil.current) return;

    busyUntil.current = at + TIME.step;
    pass(now.batch, now.stages, now.outcomes);
  };

  const pause = () => {
    const now = stateRef.current;

    if (now.phase !== 'fry' || now.batch?.mode !== 'fire' || now.paused || now.ending) return;

    clearTimer();
    pausedAt.current = performance.now();
    apply({ paused: true, notice: t.fry.paused });
  };

  const resume = () => {
    const now = stateRef.current;
    const { batch } = now;

    if (now.phase !== 'fry' || batch?.mode !== 'fire' || !now.paused) return;

    apply({
      paused: false,
      // El tiempo en pausa no cuenta
      batch: { ...batch, start: batch.start + performance.now() - pausedAt.current },
      notice: t.fry.resumed
    });
    schedule();
  };

  const togglePause = () => {
    if (!ready()) return;

    if (stateRef.current.paused) resume();
    else pause();
  };

  /** Se detuvieron las animaciones con la tanda en la paila: sigue «sin afán», con margen para salvar lo que queda. */
  const calmDown = () => {
    const now = stateRef.current;
    const { batch } = now;

    if (batch?.mode !== 'fire') return;

    clearTimer();

    const elapsed = (now.paused ? pausedAt.current : performance.now()) - batch.start;
    const heated = now.stages.map((stage, i) =>
      now.outcomes[i] ? stage : stageAt(elapsed, batch.ready[i], batch.window)
    );
    const outcomes = burnOut(now.outcomes, heated);
    // Los que ya estaban listos siguen listos; los demás van quedando uno por momento, en el mismo orden
    const pending = batch.ready
      .map((at, i) => ({ at, i }))
      .filter(({ i }) => !outcomes[i] && !isReady(heated[i]))
      .sort((a, b) => a.at - b.at)
      .map(({ i }) => i);
    const plan = batch.ready.map((_, i) => pending.indexOf(i) + 1);
    const calm: Batch = { mode: 'calm', ready: plan, window: BUNS, step: 0 };

    settle({
      batch: calm,
      stages: heated.map((stage, i) => (outcomes[i] ? stage : stageAtStep(0, plan[i], BUNS))),
      outcomes,
      paused: false,
      focus: focusOn('wait'),
      notice: t.fry.calmed
    });
  };

  /** Se ocultó la página o se detuvieron las animaciones a mitad de la tanda. */
  const interrupt = (still: boolean) => {
    const now = stateRef.current;

    if (now.phase !== 'fry') return;

    if (now.ending) finish();
    else if (still) calmDown();
    else pause();
  };
  const interruptRef = useRef(interrupt);
  interruptRef.current = interrupt;

  useEffect(() => {
    if (!canAnimate) interruptRef.current(true);
  }, [canAnimate]);

  useEffect(() => {
    const onHide = () => document.hidden && interruptRef.current(false);

    document.addEventListener('visibilitychange', onHide);

    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  const pickMode = (next: Mode) => {
    if (stateRef.current.phase === 'ready') apply({ mode: next, notice: t.ready.how[next] });
  };

  /** Tras regarse la masa: la misma pregunta, sin la respuesta descartada. */
  const proceed = () => {
    if (stateRef.current.phase !== 'wrong' || !ready()) return;

    flush();
    onReset?.();

    const now = stateRef.current;

    apply({
      phase: 'ask',
      slip: null,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(now.at)
    });
  };

  /** Pasa a la siguiente pregunta o al resultado. */
  const advance = () => {
    const now = stateRef.current;

    if (now.phase !== 'result' || !ready()) return;

    flush();

    if (now.at === total - 1) {
      const summary = summaryOf(questions, now);

      release();
      apply({ phase: 'done', focus: focusOn('summary'), notice: t.summary.ranks[summary.rank] });
      onFinish?.(summary);
      return;
    }

    const at = now.at + 1;

    apply({
      ...startTurn(questions[at]),
      phase: 'ask',
      at,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(at)
    });
  };

  const restart = () => {
    clearTimer();
    flush();
    held.current = null;
    onReset?.();

    const now = stateRef.current;

    apply({
      ...createState(questions),
      mode: now.mode,
      game: now.game + 1,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: `${t.live.restart} ${questionNotice(0)}`
    });
  };

  /** Los números responden (también las letras) y sacan los buñuelos, con el foco dentro del juego. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = stateRef.current;
    const number = Number(event.key) - 1;

    if (now.phase === 'fry') {
      if (!Number.isInteger(number) || number < 0 || number >= BUNS) return;

      event.preventDefault();
      take(number);
      return;
    }

    if (now.phase !== 'ask') return;

    const letter = 'abcd'.indexOf(event.key.toLowerCase());
    const slot = letter >= 0 ? letter : number;

    if (!Number.isInteger(slot) || slot < 0 || slot >= now.options.length) return;

    event.preventDefault();
    answer(slot);
  };

  // Papelitos al sacar la tanda perfecta
  useGSAP(
    () => {
      const fx = fxRef.current;
      const scene = rootRef.current?.querySelector('[data-scene]');
      const { fried, phase } = stateRef.current;

      if (phase !== 'result' || !fried?.perfect || !canAnimate || !fx || !scene) return;

      const at = centerIn(scene.getBoundingClientRect(), fx.getBoundingClientRect());

      burst(
        fx,
        { x: at.x, y: at.y - 30 },
        { className: css.spark, colors: FX_COLORS, shapes: CONFETTI, count: 26, reach: [40, 170], gravity: 120 }
      );
    },
    { scope: rootRef, dependencies: [state.phase, canAnimate] }
  );

  // El foco acompaña a cada paso (no al montar)
  useEffect(() => {
    const to = state.focus?.to;

    if (!to) return;

    const frame = requestAnimationFrame(() => {
      const root = rootRef.current;
      const scene = root?.querySelector('[data-scene]');
      const mat = root?.querySelector('[data-mat]');

      if (to === 'summary') {
        focusSpan(summaryRef.current, summaryRef.current?.closest('section'), summaryRef.current?.closest('section'));
      } else if (to === 'start' || to === 'bun' || to === 'wait') {
        // Se ven la cocina y lo que hay para hacer
        const refs = { start: startRef, bun: bunRef, wait: waitRef };

        focusSpan(refs[to].current, scene, mat);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        // Tras la tanda basta con ver lo que pasó; lo aprendido queda debajo
        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'buns', label: t.hud.buns, icon: 'bun' as const, value: state.buns },
    { id: 'perfect', label: t.hud.perfect, icon: 'perfect' as const, value: state.perfect }
  ];

  return (
    <div ref={rootRef} className={`${css.bunuelos} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <BunueloIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <BunueloScene
          key={state.game}
          phase={state.phase}
          stages={state.stages}
          outcomes={state.outcomes}
          paused={state.paused}
          buns={state.buns}
          call={state.call}
          fried={state.fried}
          bunRef={bunRef}
          onTake={take}
        />

        <BunueloMat
          phase={state.phase}
          mode={mode}
          canCook={canAnimate}
          heat={heatOf(windowFor(state.at, total))}
          oil={state.oil}
          batch={state.batch}
          paused={state.paused}
          ending={state.ending}
          buns={state.buns}
          perfect={state.perfect}
          startRef={startRef}
          waitRef={waitRef}
          onMode={pickMode}
          onStart={start}
          onPause={togglePause}
          onWait={wait}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <BunueloSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <BunueloCard
            question={question}
            state={state}
            total={total}
            answerRef={answerRef}
            actionRef={actionRef}
            onAnswer={answer}
            onContinue={proceed}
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

GameBunuelos.Init = BunueloInit;

export { GameBunuelos };
