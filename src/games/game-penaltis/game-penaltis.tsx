import { useEffect, useMemo, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { FX_COLORS, i18n, rankOf, SCORE } from './lib/constant';
import { ZONES } from './lib/scene';
import {
  buildTandas,
  goalPoints,
  pickColumn,
  plain,
  pointsFor,
  resolveShot,
  startKick,
  startTanda
} from './lib/shootout';
import { PenaltisCard } from './penaltis-card';
import { PenaltisIcon } from './penaltis-icons';
import { PenaltisInit } from './penaltis-init';
import { PenaltisStage } from './penaltis-stage';
import { PenaltisSummary } from './penaltis-summary';

import type {
  FocusTarget,
  PenaltisQuestion,
  PenaltisResult,
  PenaltisSummary as Summary,
  State,
  Tanda,
  Zone
} from './types/types';

import css from './game-penaltis.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(0 0, 100% 40%, 40% 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la cancha. */
const RESULT_MS = { final: 1500, wrong: 1200 };
/** Lo que dura un disparo. */
const SHOT_MS = 1350;
/** Pausa (ms) tras cambiar de paso: un doble toque no responde sin haber leído. */
const GUARD_MS = 400;
/** Aciertos seguidos que dan el cobro de oro. */
const GOLDEN_RUN = 3;

const createState = (tandas: Tanda[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTanda(tandas[0]),
  lean: 'center',
  shots: 0,
  turn: 0,
  tries: {},
  run: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  totalGoals: 0,
  kicks: 0,
  bestRun: 0,
  won: 0,
  focus: null,
  notice
});

const summaryOf = (tandas: Tanda[], state: State): Summary => {
  const total = tandas.reduce((sum, { questions }) => sum + questions.length, 0);

  return {
    score: state.score,
    total,
    firstTry: state.firstTry,
    attempts: state.attempts,
    goals: state.totalGoals,
    kicks: state.kicks,
    bestRun: state.bestRun,
    won: state.won,
    tandas: tandas.length,
    rank: rankOf(state.firstTry, total)
  };
};

interface Props {
  /**
   * Las preguntas con sus respuestas, en orden. El juego las reparte en tandas de hasta cinco. Pásalas como constante:
   * no cambian mientras se juega.
   */
  questions: PenaltisQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a su cobro, para no tapar la jugada con un modal.
   */
  onResult?: (result: PenaltisResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof PenaltisInit;
};

/**
 * Tanda de penaltis: cada acierto da un cobro.
 *
 * - Antes de cobrar el arquero se inclina hacia un lado, que es hacia donde casi siempre se lanza.
 * - Al ángulo el gol vale el doble, pero el balón puede pegar en el palo.
 * - Un error lo ataja el arquero y la respuesta queda descartada.
 * - Tres aciertos seguidos dan un cobro de oro (gol seguro) y ganar la tanda da un premio.
 */
const GamePenaltis: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];
  const tandas = useMemo(() => buildTandas(questions), [questions]);

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const [state, patch] = useReducer(
    (prev: State, next: Partial<State>) => ({ ...prev, ...next }),
    tandas,
    (list) => createState(list)
  );
  const stateRef = useRef(state); // Los manejadores leen el estado de ahora, aunque lleguen dos toques seguidos
  stateRef.current = state;

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const zoneRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El disparo que está en el aire. */
  const flight = useRef<number>();
  /** El último acierto de la partida, a la espera de su cobro. */
  const held = useRef<(() => void) | null>(null);

  const tanda = tandas[state.at];

  // Si el juego se desmonta antes de entregar el último acierto, se entrega igual
  useEffect(
    () => () => {
      window.clearTimeout(flight.current);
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

  const questionNotice = (current: Tanda, kick: number) =>
    t.live.question(kick + 1, plain(current.questions[kick].question));

  const answer = (option: number) => {
    const now = stateRef.current;
    const current = tandas[now.at];
    const question = current.questions[now.kick];
    const chosen = now.options[option];

    if (now.phase !== 'ask' || !chosen || now.crossed.includes(option) || !ready()) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente respuesta

    const ok = chosen.ok;
    const previous = now.tries[question.id] ?? 0;
    const first = ok && previous === 0;
    const points = ok ? pointsFor(first) : 0;
    const run = ok ? now.run + 1 : 0;
    const result: PenaltisResult = {
      result: ok,
      question: question.id,
      option: chosen.text,
      attempts: previous + 1,
      points
    };
    const counters = {
      tries: { ...now.tries, [question.id]: previous + 1 },
      run,
      attempts: now.attempts + 1,
      bestRun: Math.max(now.bestRun, run),
      turn: now.turn + 1
    };
    const deliver = () => onResult?.(result);

    if (!ok) {
      // El cobro sale flojo, al centro, y el arquero se queda con él
      apply({
        ...counters,
        phase: 'wrong',
        slip: option,
        crossed: [...now.crossed, option],
        shot: { id: now.shots + 1, zone: 'c', dive: 'center', outcome: 'saved' },
        shots: now.shots + 1,
        stops: now.stops + 1,
        focus: focusOn('continue'),
        notice: `${t.wrong.title} ${t.wrong.back}`
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    const golden = run % GOLDEN_RUN === 0;
    const lean = pickColumn();

    apply({
      ...counters,
      phase: 'aim',
      golden,
      lean,
      last: { text: chosen.text, points },
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('zone'),
      notice: [t.correct, plain(question.explanation ?? ''), t.aim.question, golden ? t.aim.golden : t.lean[lean]]
        .filter(Boolean)
        .join(' ')
    });

    if (now.at === tandas.length - 1 && now.kick === current.questions.length - 1) held.current = deliver;
    else deliver();
  };

  /** El balón llega: se anota el cobro. */
  const land = () => {
    const now = stateRef.current;
    const { shot } = now;

    if (now.phase !== 'shot' || !shot) return;

    const current = tandas[now.at];
    const goal = shot.outcome === 'goal';
    const points = goal ? goalPoints(shot.zone) : 0;
    const goals = now.goals + (goal ? 1 : 0);
    const stops = now.stops + (goal ? 0 : 1);
    const over = now.kick === current.questions.length - 1;
    const winner = over && goals > stops;
    const bonus = winner ? SCORE.win : 0;

    apply({
      phase: 'result',
      marks: now.marks.map((mark, i) => (i === now.kick ? shot.outcome : mark)),
      goals,
      stops,
      goalPoints: points,
      bonus,
      score: now.score + points + bonus,
      totalGoals: now.totalGoals + (goal ? 1 : 0),
      kicks: now.kicks + 1,
      won: now.won + (winner ? 1 : 0),
      focus: focusOn('next'),
      notice: [
        t.result[shot.outcome].title,
        t.result[shot.outcome].text,
        over ? t.tanda.title(goals, stops) : '',
        over ? (winner ? t.tanda.win(bonus) : goals === stops ? t.tanda.tie : t.tanda.lose) : ''
      ]
        .filter(Boolean)
        .join(' ')
    });

    if (over && held.current) later(release, true, RESULT_MS.final);
  };

  const kickBall = (zone: Zone) => {
    const now = stateRef.current;

    if (now.phase !== 'aim' || !ready()) return;

    flush();

    const id = now.shots + 1;

    apply({
      phase: 'shot',
      shot: { id, ...resolveShot(zone, now.lean, now.golden) },
      shots: id,
      notice: t.kicking
    });

    // El temporizador se queda con este `land`, que lee todo de `stateRef`
    if (canAnimate) flight.current = window.setTimeout(land, SHOT_MS);
    else land();
  };

  /** Tras un error: la misma pregunta, sin la respuesta descartada. */
  const proceed = () => {
    if (stateRef.current.phase !== 'wrong' || !ready()) return;

    flush();
    onReset?.();

    const now = stateRef.current;

    apply({
      phase: 'ask',
      slip: null,
      shot: null,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(tandas[now.at], now.kick)
    });
  };

  /** Pasa al siguiente cobro, a la siguiente tanda o a los resultados. */
  const advance = () => {
    const now = stateRef.current;

    if (now.phase !== 'result' || !ready()) return;

    flush();

    const current = tandas[now.at];
    const step = { phase: 'ask' as const, turn: now.turn + 1, focus: focusOn('answer') };

    if (now.kick < current.questions.length - 1) {
      const kick = now.kick + 1;

      apply({ ...startKick(current.questions[kick]), ...step, kick, notice: questionNotice(current, kick) });
      return;
    }

    if (now.at < tandas.length - 1) {
      const next = tandas[now.at + 1];

      apply({
        ...startTanda(next),
        ...step,
        at: now.at + 1,
        notice: `${t.live.next(now.at + 2, tandas.length)} ${questionNotice(next, 0)}`
      });
      return;
    }

    apply({ phase: 'done', focus: focusOn('summary'), notice: t.summary.kicker });
    onFinish?.(summaryOf(tandas, stateRef.current));
  };

  const restart = () => {
    window.clearTimeout(flight.current);
    flush();
    held.current = null;
    onReset?.();

    const now = stateRef.current;

    apply({
      ...createState(tandas),
      game: now.game + 1,
      turn: now.turn + 1,
      shots: now.shots,
      focus: focusOn('answer'),
      notice: `${t.live.restart} ${questionNotice(tandas[0], 0)}`
    });
  };

  /** Los números (o las letras) responden; al cobrar, los números eligen la zona (con el foco dentro del juego). */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = stateRef.current;
    const letter = now.phase === 'ask' ? 'abcd'.indexOf(event.key.toLowerCase()) : -1;
    const slot = letter >= 0 ? letter : Number(event.key) - 1;
    const total = now.phase === 'ask' ? now.options.length : now.phase === 'aim' ? ZONES.length : 0;

    if (!Number.isInteger(slot) || slot < 0 || slot >= total) return;

    event.preventDefault();

    if (now.phase === 'ask') answer(slot);
    else kickBall(ZONES[slot]);
  };

  // Confeti en el gol
  useGSAP(
    () => {
      const fx = fxRef.current;
      const ball = rootRef.current?.querySelector('[data-ball]');

      if (state.phase !== 'result' || state.shot?.outcome !== 'goal' || !canAnimate || !fx || !ball) return;

      gsap.delayedCall(0.05, () => {
        burst(fx, centerIn(ball.getBoundingClientRect(), fx.getBoundingClientRect()), {
          className: css.spark,
          colors: FX_COLORS,
          shapes: CONFETTI,
          count: 38,
          reach: [40, 170],
          gravity: 130
        });
      });
    },
    { scope: rootRef, dependencies: [state.phase, canAnimate] }
  );

  // El foco acompaña a cada paso (no al montar)
  useEffect(() => {
    const to = state.focus?.to;

    if (!to) return;

    const frame = requestAnimationFrame(() => {
      const root = rootRef.current;
      const stage = root?.querySelector('[data-scene]');

      if (to === 'summary') {
        focusSpan(summaryRef.current, summaryRef.current?.closest('section'), summaryRef.current?.closest('section'));
      } else if (to === 'zone') {
        // Se ven la cancha y la indicación para cobrar
        focusSpan(zoneRef.current, stage, root?.querySelector('[data-prompt]'));
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        focusSpan(target, stage, target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'kick', label: t.hud.kick, icon: 'ball' as const, value: `${state.kick + 1}/${tanda.questions.length}` },
    {
      id: 'board',
      label: t.hud.board,
      icon: 'goal' as const,
      value: (
        <>
          <span aria-hidden="true">
            {state.goals} – {state.stops}
          </span>
          <span className="u-sr-only">{t.board(state.goals, state.stops)}</span>
        </>
      )
    },
    { id: 'run', label: t.hud.run, icon: 'flame' as const, value: state.run }
  ];

  return (
    <div ref={rootRef} className={`${css.penaltis} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <PenaltisIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <ol className={css.marks} aria-label={t.marks}>
          {state.marks.map((mark, i) => (
            <li
              key={`${tanda.id}-${i}`}
              className={css.mark}
              data-mark={mark ?? 'pending'}
              data-now={(!done && i === state.kick) || undefined}
            >
              {mark ? (
                <PenaltisIcon name={({ goal: 'ball', saved: 'cross', post: 'post' } as const)[mark]} />
              ) : (
                <span aria-hidden="true">{i + 1}</span>
              )}
              <span className="u-sr-only">{t.mark(i + 1, t.outcomes[mark ?? 'pending'])}</span>
            </li>
          ))}
        </ol>

        <PenaltisStage
          key={state.game}
          phase={state.phase}
          shot={state.shot}
          lean={state.lean}
          golden={state.golden}
          onZone={kickBall}
          zoneRef={zoneRef}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <PenaltisSummary
            tandas={tandas}
            summary={summaryOf(tandas, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <PenaltisCard
            key={tanda.id}
            tanda={tanda}
            state={state}
            total={tandas.length}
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

GamePenaltis.Init = PenaltisInit;

export { GamePenaltis };
