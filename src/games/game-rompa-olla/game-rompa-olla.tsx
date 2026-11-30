import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { burst, centerIn, focusInView } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { FX_COLORS, i18n, rankOf, SCORE, SETTLE_MS, SPIN_MS, STRIKE_MS } from './lib/constant';
import { orderOf, plain, pointsFor, questionOf, startRound, sweetsOf, totalQuestions } from './lib/party';
import { OllaCard } from './olla-card';
import { OllaIcon } from './olla-icons';
import { OllaInit } from './olla-init';
import { OllaScene } from './olla-scene';
import { OllaSummary } from './olla-summary';

import type { FocusTarget, OllaResult, OllaRound, OllaSummary as Summary, State } from './types/types';

import css from './game-rompa-olla.module.css';

const CONFETTI_SHAPES = ['polygon(0 0, 100% 0, 100% 100%, 0 100%)', 'circle(50%)', 'ellipse(50% 32% at 50% 50%)'];
/** Lo que se deja ver el chapuzón (o los últimos dulces) antes de entregar el resultado. */
const RESULT_MS = { final: 2200, wrong: 900 };
/** Pausa (ms) tras colgar ollas nuevas: un doble toque no marca respuestas sin haberlas leído. */
const GUARD_MS = 400;

const createState = (rounds: OllaRound[], notice = ''): State => ({
  phase: 'aim',
  game: 0,
  at: 0,
  ...startRound(rounds[0]),
  turn: 0,
  run: 0,
  score: 0,
  candies: 0,
  splashes: 0,
  firstTry: 0,
  attempts: 0,
  bestRun: 0,
  clean: 0,
  focus: null,
  notice
});

const summaryOf = (rounds: OllaRound[], state: State): Summary => ({
  score: state.score,
  total: totalQuestions(rounds),
  firstTry: state.firstTry,
  attempts: state.attempts,
  candies: state.candies,
  splashes: state.splashes,
  bestRun: state.bestRun,
  clean: state.clean,
  rank: rankOf(state.firstTry, totalQuestions(rounds))
});

interface Props {
  /** Las rondas, en orden. Pásalas como constante: no cambian mientras se juega. */
  rounds: OllaRound[];
  /**
   * Se llama con cada respuesta, cuando terminan los palazos. Los aciertos se entregan al instante; los errores y el
   * último acierto, un instante después, para que se vea la animación antes de un modal de la página.
   */
  onResult?: (result: OllaResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof OllaInit;
};

/**
 * Rompa la olla: preguntas de selección múltiple.
 *
 * - Cada olla guarda una respuesta. Se marcan las que se creen correctas y se rompen todas de una vez.
 * - Se acierta solo si se rompen todas las ollas con dulces y ninguna otra; si no, la pregunta vuelve más adelante.
 * - Una vez por ronda se puede mirar por la venda para saber cuántas ollas tienen dulces.
 */
const GameRompaOlla: React.FC<Props> & SubComponents = ({ rounds, onResult, onReset, onFinish, addClass }) => {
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
  const potRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const shownAt = useRef(0);

  const round = rounds[state.at];
  const solved = state.phase === 'done' ? round.questions.length : round.questions.length - state.queue.length;
  const party = state.phase === 'won';
  // En un error la pregunta sigue en la cola: es la misma que cuelga
  const question = questionOf(round, state.phase === 'hit' ? state.last?.id : state.queue[0]);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    shownAt.current = performance.now();
  }, [state.turn]);

  const focusOn = (to: FocusTarget) => ({ to, n: (stateRef.current.focus?.n ?? 0) + 1 });

  /** Guarda el cambio y lo deja a la vista de los siguientes manejadores sin esperar al nuevo render. */
  const apply = (next: Partial<State>) => {
    stateRef.current = { ...stateRef.current, ...next };
    patch(next);
  };

  const questionNotice = (current: OllaRound, id: string) =>
    t.live.question(plain(questionOf(current, id)?.question ?? ''));

  /** Cuelga las ollas de la siguiente pregunta (la primera de la cola). */
  const ask = (next: Partial<State> & { queue: string[] }, current: OllaRound, notice: string) => {
    apply({
      phase: 'aim',
      turn: stateRef.current.turn + 1,
      picked: [],
      strikes: [],
      peeking: false,
      last: null,
      order: orderOf(questionOf(current, next.queue[0])),
      focus: focusOn('pot'),
      ...next,
      notice: `${notice} ${questionNotice(current, next.queue[0])}`.trim()
    });
  };

  const pick = (slot: number) => {
    const now = stateRef.current;

    if (now.phase !== 'aim' || slot >= now.order.length || performance.now() - shownAt.current < GUARD_MS) return;

    const marked = now.picked.includes(slot);
    const picked = marked ? now.picked.filter((item) => item !== slot) : [...now.picked, slot];
    const change = marked ? t.unmark(slot + 1) : t.mark(slot + 1);

    apply({ picked, notice: `${change} ${t.marked(picked.length)}` });
  };

  const smash = () => {
    const now = stateRef.current;
    const current = questionOf(rounds[now.at], now.queue[0]);

    if (now.phase !== 'aim' || !now.picked.length || !current) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente respuesta

    const strikes = [...now.picked]
      .sort((a, b) => a - b)
      .map((slot) => ({ slot, ok: current.answers[now.order[slot]].state === 'success' }));

    apply({ phase: 'swinging', strikes, notice: t.swinging });

    // En pantallas pequeñas se está abajo, en las opciones: se acerca el patio para ver los palazos
    const scene = rootRef.current?.querySelector('[data-scene]');
    const rect = scene?.getBoundingClientRect();

    if (rect && (rect.top < 0 || rect.bottom > window.innerHeight)) {
      scene?.scrollIntoView({ block: 'nearest', behavior: canAnimate ? 'smooth' : 'auto' });
    }

    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => judgeRef.current(),
      canAnimate ? SPIN_MS + STRIKE_MS * strikes.length + SETTLE_MS : 30
    );
  };

  /** Terminan los palazos: se revisa lo que cayó y se entrega el resultado. */
  const judge = () => {
    const now = stateRef.current;
    const current = rounds[now.at];
    const asked = questionOf(current, now.queue[0]);

    if (now.phase !== 'swinging' || !asked) return;

    const hits = now.strikes.filter((strike) => strike.ok).map((strike) => now.order[strike.slot]);
    const fails = now.strikes.filter((strike) => !strike.ok).map((strike) => now.order[strike.slot]);
    const missed = sweetsOf(asked) - hits.length;
    const ok = !fails.length && !missed;
    const previous = now.tries[asked.id] ?? 0;
    const first = ok && previous === 0;
    const points = ok ? pointsFor(first, hits.length) : 0;
    const queue = ok ? now.queue.slice(1) : now.queue;
    const won = ok && !queue.length;
    const misses = now.misses + (ok ? 0 : 1);
    const bonus = won && !misses ? SCORE.clean : 0;
    const run = ok ? now.run + 1 : 0;
    const result: OllaResult = {
      result: ok,
      question: asked.id,
      round: current.id,
      selected: now.strikes.map((strike) => asked.answers[now.order[strike.slot]].label),
      missed,
      extra: fails.length,
      attempts: previous + 1,
      points
    };
    let notice: string;

    if (ok) {
      notice = [t.hit.title, plain(asked.explanation ?? ''), won ? t.won.title : ''].filter(Boolean).join(' ');
    } else {
      notice = [t.wrong.title(fails.length > 0), missed ? t.wrong.missed : '', t.wrong.back].filter(Boolean).join(' ');
    }

    let phase: State['phase'] = 'wrong';

    if (ok) phase = won ? 'won' : 'hit';

    apply({
      phase,
      queue,
      misses,
      bonus,
      run,
      last: { ok, id: asked.id, hits, fails, missed, points },
      tries: { ...now.tries, [asked.id]: previous + 1 },
      score: now.score + points + bonus,
      candies: now.candies + (ok ? hits.length : 0),
      splashes: now.splashes + fails.length,
      firstTry: now.firstTry + (first ? 1 : 0),
      attempts: now.attempts + 1,
      bestRun: Math.max(now.bestRun, run),
      clean: now.clean + (won && !misses ? 1 : 0),
      focus: focusOn(won ? 'next' : 'continue'),
      notice
    });

    const deliver = () => onResult?.(result);
    const final = won && now.at === rounds.length - 1;

    if (ok && !final) {
      deliver();
      return;
    }

    // Sin movimiento no hay espera, pero se deja un instante para que el foco llegue al botón antes del modal
    defer(() => (canAnimate ? deliver() : void setTimeout(deliver, 60)), ok, ok ? RESULT_MS.final : RESULT_MS.wrong);
  };

  const judgeRef = useRef(judge);
  judgeRef.current = judge;

  /** Tras ver lo que cayó: la siguiente pregunta. Si hubo error, la actual pasa al final. */
  const proceed = () => {
    flush();

    const now = stateRef.current;

    if (now.phase !== 'hit' && now.phase !== 'wrong') return;

    const failed = now.phase === 'wrong';

    if (failed) onReset?.();

    ask({ queue: failed ? [...now.queue.slice(1), now.queue[0]] : now.queue }, rounds[now.at], '');
  };

  const advance = () => {
    flush();

    const now = stateRef.current;

    if (now.phase !== 'won') return;

    if (now.at === rounds.length - 1) {
      apply({ phase: 'done', focus: focusOn('summary'), notice: t.summary.kicker });
      onFinish?.(summaryOf(rounds, now));
      return;
    }

    const next = rounds[now.at + 1];

    ask({ at: now.at + 1, ...startRound(next) }, next, t.live.round(next.title));
  };

  const peek = () => {
    const now = stateRef.current;
    const current = questionOf(rounds[now.at], now.queue[0]);

    if (now.phase !== 'aim' || now.peekUsed || !current) return;

    apply({ peekUsed: true, peeking: true, notice: t.peeked(sweetsOf(current)) });
  };

  const restart = () => {
    flush();
    clearTimeout(timer.current);
    onReset?.();

    const now = stateRef.current;
    const fresh = createState(rounds);

    apply({
      ...fresh,
      game: now.game + 1,
      turn: now.turn + 1,
      focus: focusOn('pot'),
      notice: `${t.live.restart} ${questionNotice(rounds[0], fresh.queue[0])}`
    });
  };

  /** 1 a 6 marcan ollas y R las rompe, desde cualquier punto del juego (con el foco dentro de él). */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (stateRef.current.phase !== 'aim') return;

    if (event.key.toLowerCase() === t.smashKey) {
      event.preventDefault();
      smash();
      return;
    }

    const slot = Number(event.key) - 1;

    if (!Number.isInteger(slot) || slot < 0 || slot >= stateRef.current.order.length) return;

    event.preventDefault();
    pick(slot);
  };

  // Lluvia de dulces al terminar la ronda
  useGSAP(
    () => {
      const fx = fxRef.current;

      if (!party || !canAnimate || !fx) return;

      gsap.delayedCall(0.3, () => {
        const scene = rootRef.current?.querySelector('[data-scene]');

        if (!scene) return;

        const at = centerIn(scene.getBoundingClientRect(), fx.getBoundingClientRect());

        [-0.3, 0.3, 0].forEach((side, i) =>
          gsap.delayedCall(i * 0.22, () =>
            burst(
              fx,
              { x: at.x + side * fx.clientWidth, y: at.y - 50 },
              {
                className: css.spark,
                colors: FX_COLORS,
                shapes: CONFETTI_SHAPES,
                count: 20,
                reach: [30, 120],
                gravity: 110
              }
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
      const target = { pot: potRef, continue: actionRef, next: actionRef, summary: summaryRef }[to].current;

      focusInView(target ?? potRef.current);
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'candies', label: t.hud.candies, icon: 'candy' as const, value: state.candies },
    { id: 'questions', label: t.hud.questions, icon: 'pot' as const, value: `${solved}/${round.questions.length}` },
    { id: 'run', label: t.hud.run, icon: 'flame' as const, value: state.run }
  ];

  return (
    <div ref={rootRef} className={`${css.olla} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <OllaIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <div className={css.stage} data-scene="">
          <OllaScene
            key={`${state.game}-${state.turn}`}
            phase={state.phase}
            pots={question?.answers.length ?? state.order.length}
            picked={state.phase === 'aim' ? state.picked : []}
            strikes={state.strikes}
            onPick={pick}
          />
        </div>
      </div>

      <div className={css.console}>
        {done ? (
          <OllaSummary rounds={rounds} summary={summaryOf(rounds, state)} headingRef={summaryRef} onRestart={restart} />
        ) : (
          <OllaCard
            key={round.id}
            round={round}
            state={state}
            roundsTotal={rounds.length}
            potRef={potRef}
            actionRef={actionRef}
            onPick={pick}
            onSmash={smash}
            onPeek={peek}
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

GameRompaOlla.Init = OllaInit;

export { GameRompaOlla };
