import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { LazoCard } from './lazo-card';
import { LazoIcon } from './lazo-icons';
import { LazoInit } from './lazo-init';
import { LazoMat } from './lazo-mat';
import { LazoScene } from './lazo-scene';
import { LazoSummary } from './lazo-summary';
import { FX_COLORS, i18n } from './lib/constant';
import {
  canJump,
  chainOf,
  clears,
  drawMarks,
  GOAL,
  hasSpare,
  hitsOf,
  isOver,
  passesFor,
  periodFor,
  plain,
  pointsFor,
  rankOf,
  speedOf,
  startTurn,
  tandaOf,
  TIME
} from './lib/rope';

import type { FocusTarget, LazoQuestion, LazoResult, LazoSummary as Summary, Mode, State } from './types/types';

import css from './game-lazo.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en el parque. */
const RESULT_MS = { final: 1600, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni salta sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…»”]$/.test(text) ? text : `${text}.`);

const createState = (questions: LazoQuestion[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  mode: 'rhythm',
  turn: 0,
  tries: {},
  run: 0,
  streak: 0,
  chain: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  jumps: 0,
  rounds: 0,
  completed: 0,
  bestRun: 0,
  focus: null,
  notice
});

const summaryOf = (questions: LazoQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  jumps: state.jumps,
  rounds: state.rounds,
  completed: state.completed,
  bestRun: state.bestRun,
  rank: rankOf(state.firstTry, questions.length, state.jumps, state.rounds)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: LazoQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que termine la tanda, para no taparla con un modal.
   */
  onResult?: (result: LazoResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al resultado, con las cifras de la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof LazoInit;
};

/**
 * Salto de lazo: cada acierto da una tanda de saltos.
 *
 * - Con ritmo, la cuerda gira y se salta cuando baja por delante; en cada pregunta va más rápida.
 * - Sin ritmo (o sin movimiento), la tanda va sola con la probabilidad que se anuncia.
 * - Un tropiezo termina la tanda; con tres respuestas seguidas hay un salto de repuesto.
 * - Completar tandas seguidas suma puntos.
 * - Un error suelta el lazo: descarta la respuesta.
 */
const GameLazo: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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
  const leapRef = useRef<HTMLButtonElement>(null);
  const flyRef = useRef<HTMLParagraphElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** Lo que está por pasar en la tanda. */
  const timers = useRef<number[]>([]);
  /** Cuándo fue el último salto. */
  const jumpRef = useRef(-Infinity);
  /** El último acierto de la partida, a la espera de que termine la tanda. */
  const held = useRef<(() => void) | null>(null);

  const question = questions[state.at];
  /** Sin movimiento no hay cuerda que girar. */
  const mode: Mode = canAnimate ? state.mode : 'calm';

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  const after = (ms: number, task: () => void) => timers.current.push(window.setTimeout(task, ms));

  // Si el juego se desmonta antes de entregar el último acierto, se entrega igual
  useEffect(
    () => () => {
      clearTimers();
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
    const result: LazoResult = {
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
        tanda: null,
        crossed: [...now.crossed, option],
        focus: focusOn('continue'),
        notice: [t.wrong.title, t.wrong.back].map(sentence).join(' ')
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    const spare = hasSpare(run);

    apply({
      ...counters,
      phase: 'ready',
      spare,
      marks: [],
      tanda: null,
      last: { text: chosen.text, points },
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('start'),
      notice: [t.correct, plain(current.explanation ?? ''), t.ready.title, spare ? t.ready.spare : '']
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** Termina la tanda: se cuentan los saltos. */
  const finish = (marks: boolean[]) => {
    const now = stateRef.current;

    if (now.phase !== 'jump' || !now.rope) return;

    clearTimers();

    const tanda = tandaOf(marks, now.streak, now.rope.auto ? 'calm' : 'rhythm');
    const chain = chainOf(marks, now.chain, now.bestRun);

    apply({
      phase: 'result',
      rope: null,
      marks,
      call: null,
      spare: false,
      tanda,
      chain: chain.chain,
      bestRun: chain.best,
      streak: tanda.full ? now.streak + 1 : 0,
      score: now.score + tanda.points,
      jumps: now.jumps + tanda.jumps,
      rounds: now.rounds + 1,
      completed: now.completed + (tanda.full ? 1 : 0),
      focus: focusOn('next'),
      notice: [
        tanda.full ? t.result.full : t.result.trip,
        tanda.full ? t.result.fullText(GOAL) : t.result.tripText(tanda.jumps, GOAL),
        tanda.saved ? t.result.saved : '',
        tanda.points ? `+${tanda.points}` : '',
        tanda.bonus ? t.result.bonus(tanda.bonus) : ''
      ]
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  /** La cuerda pasa por los pies. */
  const pass = (i: number) => {
    const now = stateRef.current;

    if (now.phase !== 'jump' || !now.rope) return;

    const { rope, spare } = now;
    const jumped = rope.auto ? rope.auto[i] : clears(rope.passes[i], jumpRef.current);
    const marks = [...now.marks, jumped];
    const hits = hitsOf(marks);

    if (isOver(marks, spare)) {
      if (hits < GOAL) {
        finish(marks);
        return;
      }

      // El último salto: se espera a que caiga
      apply({ marks, call: hits, notice: t.counts[hits - 1] });
      after(TIME.land, () => finish(marks));
      return;
    }

    apply({ marks, call: jumped ? hits : 'saved', notice: jumped ? t.counts[hits - 1] : t.jump.saved });
    schedule(i + 1);
  };

  /** Prepara la siguiente vuelta. Los temporizadores leen todo de `stateRef`. */
  const schedule = (i: number) => {
    const { rope } = stateRef.current;

    if (!rope) return;

    const until = rope.passes[i] - performance.now();

    // En «sin ritmo» salta sola cuando le va a salir
    if (rope.auto?.[i]) after(until - TIME.lead, () => (jumpRef.current = performance.now()));

    after(until + 1, () => pass(i));
  };

  /** Dan cuerda. */
  const start = () => {
    const now = stateRef.current;

    if (now.phase !== 'ready' || !ready()) return;

    flush();
    clearTimers();

    const begin = performance.now();
    const auto = mode === 'calm' ? drawMarks(now.spare) : null;

    jumpRef.current = -Infinity;
    apply({
      phase: 'jump',
      rope: { start: begin, passes: passesFor(periodFor(now.at, total), begin), auto },
      marks: [],
      call: null,
      focus: focusOn(auto ? 'flight' : 'leap'),
      notice: auto ? t.jump.flight : t.ready.announce(GOAL)
    });

    // Sin movimiento se ve el resultado de una vez
    if (auto && !canAnimate) finish(auto);
    else schedule(0);
  };

  /** Salta. */
  const leap = () => {
    const now = stateRef.current;

    if (now.phase !== 'jump' || !now.rope || now.rope.auto || isOver(now.marks, now.spare) || !ready()) return;

    const at = performance.now();

    if (canJump(at, jumpRef.current, now.rope)) jumpRef.current = at;
  };

  /** Para la cuerda, sin castigo: la tanda empieza de nuevo. */
  const stop = () => {
    const now = stateRef.current;

    if (now.phase !== 'jump' || !now.rope || now.rope.auto || isOver(now.marks, now.spare)) return;

    clearTimers();
    apply({ phase: 'ready', rope: null, marks: [], call: null, focus: focusOn('start'), notice: t.ready.stopped });
  };

  /** Se ocultó la página o se detuvieron las animaciones con la cuerda girando. */
  const interrupt = () => {
    const now = stateRef.current;

    if (now.phase !== 'jump' || !now.rope) return;

    // Lo que ya estaba decidido se cuenta; una tanda a medias se repite
    if (now.rope.auto) finish(now.rope.auto);
    else if (isOver(now.marks, now.spare)) finish(now.marks);
    else stop();
  };
  const interruptRef = useRef(interrupt);
  interruptRef.current = interrupt;

  useEffect(() => {
    if (!canAnimate) interruptRef.current();
  }, [canAnimate]);

  useEffect(() => {
    const onHide = () => document.hidden && interruptRef.current();

    document.addEventListener('visibilitychange', onHide);

    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  const pickMode = (next: Mode) => {
    if (stateRef.current.phase === 'ready') apply({ mode: next, notice: t.ready.how[next] });
  };

  /** Tras soltarse el lazo: la misma pregunta, sin la respuesta descartada. */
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
    clearTimers();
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

  /** Los números (o las letras) responden, con el foco dentro del juego. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = stateRef.current;

    if (now.phase !== 'ask') return;

    const letter = 'abcd'.indexOf(event.key.toLowerCase());
    const slot = letter >= 0 ? letter : Number(event.key) - 1;

    if (!Number.isInteger(slot) || slot < 0 || slot >= now.options.length) return;

    event.preventDefault();
    answer(slot);
  };

  // Papelitos al completar la tanda
  useGSAP(
    () => {
      const fx = fxRef.current;
      const scene = rootRef.current?.querySelector('[data-scene]');
      const { tanda, phase } = stateRef.current;

      if (phase !== 'result' || !tanda?.full || !canAnimate || !fx || !scene) return;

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
      } else if (to === 'start' || to === 'leap' || to === 'flight') {
        // Se ven el parque y lo que hay para saltar
        focusSpan((to === 'start' ? startRef : to === 'leap' ? leapRef : flyRef).current, scene, mat);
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
    { id: 'jumps', label: t.hud.jumps, icon: 'jump' as const, value: state.jumps },
    { id: 'chain', label: t.hud.chain, icon: 'run' as const, value: state.chain }
  ];

  return (
    <div ref={rootRef} className={`${css.lazo} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <LazoIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <LazoScene
          key={state.game}
          phase={state.phase}
          rope={state.rope}
          jumpRef={jumpRef}
          tanda={state.tanda}
          call={state.call}
        />

        <LazoMat
          phase={state.phase}
          mode={mode}
          canSwing={canAnimate}
          speed={speedOf(periodFor(state.at, total))}
          spare={state.spare}
          streak={state.streak}
          marks={state.marks}
          auto={!!state.rope?.auto}
          jumps={state.jumps}
          completed={state.completed}
          startRef={startRef}
          leapRef={leapRef}
          flyRef={flyRef}
          onMode={pickMode}
          onStart={start}
          onLeap={leap}
          onStop={stop}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <LazoSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <LazoCard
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

GameLazo.Init = LazoInit;

export { GameLazo };
