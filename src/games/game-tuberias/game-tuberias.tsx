import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { burst, centerIn, focusInView } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { FLOW_DELAY_MS, FLOW_MS, FX_COLORS, i18n, LAY_MS, rankOf, SCORE, SETTLE_MS } from './lib/constant';
import {
  adviceFor,
  fits,
  frontier,
  orderOf,
  plain,
  pointsFor,
  portsOf,
  questionOf,
  shapeOf,
  startRound,
  startTurns,
  totalQuestions,
  wetOf
} from './lib/pipes';
import { TuberiaCard } from './tuberia-card';
import { TuberiaIcon } from './tuberia-icons';
import { TuberiaInit } from './tuberia-init';
import { TuberiaScene } from './tuberia-scene';
import { TuberiaSummary } from './tuberia-summary';

import type { FocusTarget, State, TuberiaResult, TuberiaRound, TuberiaSummary as Summary } from './types/types';

import css from './game-tuberias.module.css';

const DROP_SHAPES = ['circle(50%)', 'ellipse(32% 50% at 50% 50%)', 'polygon(50% 0, 100% 65%, 50% 100%, 0 65%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en el plano. */
const RESULT_MS = { final: 2800, wrong: 900 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni instala sin haber leído. */
const GUARD_MS = 400;

const createState = (rounds: TuberiaRound[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startRound(rounds[0]),
  turn: 0,
  run: 0,
  score: 0,
  fitted: 0,
  firstTry: 0,
  attempts: 0,
  bestRun: 0,
  clean: 0,
  focus: null,
  notice
});

const summaryOf = (rounds: TuberiaRound[], state: State): Summary => ({
  score: state.score,
  total: totalQuestions(rounds),
  firstTry: state.firstTry,
  attempts: state.attempts,
  fitted: state.fitted,
  bestRun: state.bestRun,
  clean: state.clean,
  rank: rankOf(state.firstTry, totalQuestions(rounds))
});

interface Props {
  /** Las rondas, en orden. Pásalas como constante: no cambian mientras se juega. */
  rounds: TuberiaRound[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto espera a que se instale su pieza y el agua llegue, para no tapar el final con un modal de la página.
   */
  onResult?: (result: TuberiaResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof TuberiaInit;
};

/**
 * Tuberías: preguntas de opción única que entregan las piezas de un acueducto.
 *
 * - Cada acierto da un tubo recto o un codo: hay que girarlo y ponerlo en un hueco del plano que pida esa forma.
 * - El agua baja desde el nacimiento hasta el primer hueco vacío; sin huecos, llega a la finca.
 * - Una pregunta fallada vuelve más adelante. Una vez por finca se puede descartar una opción.
 */
const GameTuberias: React.FC<Props> & SubComponents = ({ rounds, onResult, onReset, onFinish, addClass }) => {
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
  const rotateRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const shownAt = useRef(0);
  /** El último acierto de la partida, a la espera de que el agua llegue. */
  const held = useRef<(() => void) | null>(null);

  const round = rounds[state.at];
  const water = Math.round((wetOf(state.route, state.gaps, state.placed) / state.route.length) * 100);
  const party = state.phase === 'won';

  // Si el juego se desmonta antes de instalar la última pieza, el acierto se entrega igual
  useEffect(
    () => () => {
      clearTimeout(timer.current);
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

  const questionNotice = (current: TuberiaRound, id: string) =>
    t.live.question(plain(questionOf(current, id)?.question ?? ''));

  const pieceText = (index: number, turns: number) => {
    const shape = shapeOf(stateRef.current.route[index]);
    const [a, b] = portsOf(shape, turns);

    return `${t.shapes[shape]}: ${t.joins(t.sides[a], t.sides[b])}`;
  };

  /** Muestra la siguiente pregunta (la primera de la cola). */
  const ask = (next: Partial<State> & { queue: string[] }, current: TuberiaRound, notice: string) => {
    apply({
      phase: 'ask',
      turn: stateRef.current.turn + 1,
      order: orderOf(questionOf(current, next.queue[0])),
      ruled: [],
      leak: null,
      missedFit: false,
      last: null,
      focus: focusOn('option'),
      ...next,
      notice: `${notice} ${questionNotice(current, next.queue[0])}`.trim()
    });
  };

  const answer = (slot: number) => {
    const now = stateRef.current;
    const current = rounds[now.at];
    const asked = questionOf(current, now.queue[0]);
    const choice = now.order[slot];

    if (now.phase !== 'ask' || !asked || choice === undefined || now.ruled.includes(choice) || !ready()) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente respuesta

    const ok = asked.options[choice].state === 'success';
    const previous = now.tries[asked.id] ?? 0;
    const first = ok && previous === 0;
    const points = ok ? pointsFor(first) : 0;
    const run = ok ? now.run + 1 : 0;
    const result: TuberiaResult = {
      result: ok,
      question: asked.id,
      round: current.id,
      option: asked.options[choice].label,
      attempts: previous + 1,
      points
    };
    const next = frontier(now.gaps, now.placed) as number;
    const turns = ok ? startTurns(now.route[next]) : now.turns;
    const notice = ok
      ? [t.correct.title, plain(asked.explanation ?? ''), pieceText(next, turns), t.place].filter(Boolean).join(' ')
      : `${t.wrong.title}. ${t.wrong.back}`;

    apply({
      phase: ok ? 'place' : 'wrong',
      queue: ok ? now.queue.slice(1) : now.queue,
      turns,
      last: { id: asked.id, option: choice, points },
      tries: { ...now.tries, [asked.id]: previous + 1 },
      misses: now.misses + (ok ? 0 : 1),
      run,
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0),
      attempts: now.attempts + 1,
      bestRun: Math.max(now.bestRun, run),
      focus: focusOn(ok ? 'rotate' : 'continue'),
      notice
    });

    const deliver = () => onResult?.(result);

    if (!ok) later(deliver, false, RESULT_MS.wrong);
    else if (now.queue.length === 1 && now.at === rounds.length - 1) held.current = deliver;
    else deliver();
  };

  const advise = () => {
    const now = stateRef.current;
    const asked = questionOf(rounds[now.at], now.queue[0]);

    if (now.phase !== 'ask' || now.helpUsed || !asked) return;

    const out = adviceFor(asked, now.ruled);

    if (out === undefined) return;

    apply({
      helpUsed: true,
      ruled: [...now.ruled, out],
      focus: focusOn('option'),
      notice: t.advised(now.order.indexOf(out) + 1)
    });
  };

  const rotate = () => {
    const now = stateRef.current;
    const next = frontier(now.gaps, now.placed);

    if (now.phase !== 'place' || next === undefined) return;

    apply({ turns: now.turns + 1, leak: null, notice: pieceText(next, now.turns + 1) });
  };

  /** Pone la pieza de la mano en un hueco. Si la forma o el giro no coinciden, no encaja y se puede probar otra vez. */
  const install = (index: number) => {
    const now = stateRef.current;
    const next = frontier(now.gaps, now.placed);

    if (now.phase !== 'place' || next === undefined || !ready()) return;
    if (!now.gaps.includes(index) || now.placed.includes(index)) return;

    const number = now.gaps.indexOf(index) + 1;

    if (!fits(shapeOf(now.route[next]), now.turns % 4, now.route[index])) {
      apply({ leak: { index, n: (now.leak?.n ?? 0) + 1 }, missedFit: true, notice: t.leak(number) });
      return;
    }

    const placed = [...now.placed, index];
    const fresh = wetOf(now.route, now.gaps, placed) - wetOf(now.route, now.gaps, now.placed);
    const clean = !now.missedFit;
    const complete = placed.length === now.gaps.length;

    apply({
      phase: 'laying',
      placed,
      leak: null,
      score: now.score + (clean ? SCORE.fit : 0),
      fitted: now.fitted + (clean ? 1 : 0),
      notice: t.installed(clean, SCORE.fit)
    });

    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => afterRef.current(complete),
      canAnimate ? Math.max(LAY_MS, FLOW_DELAY_MS + FLOW_MS * fresh + SETTLE_MS) : 60
    );
  };

  /** Con la pieza instalada: la siguiente pregunta o, si no quedan huecos, la llegada del agua. */
  const afterLaying = (complete: boolean) => {
    const now = stateRef.current;

    if (now.phase !== 'laying') return;

    if (!complete) {
      // El foco estaba en un botón que desaparece: pasa a la siguiente pregunta
      ask({ queue: now.queue }, rounds[now.at], '');
      return;
    }

    const bonus = now.misses ? 0 : SCORE.clean;

    apply({
      phase: 'won',
      bonus,
      score: now.score + bonus,
      clean: now.clean + (bonus ? 1 : 0),
      focus: focusOn('next'),
      notice: [t.won.title, bonus ? t.won.bonus(bonus) : t.won.noBonus].join(' ')
    });

    const deliver = held.current;
    held.current = null;

    if (deliver) later(deliver, true, RESULT_MS.final);
  };

  const afterRef = useRef(afterLaying);
  afterRef.current = afterLaying;

  /** Tras un error: la pregunta pasa al final de la cola. */
  const proceed = () => {
    flush();

    const now = stateRef.current;

    if (now.phase !== 'wrong') return;

    onReset?.();
    ask({ queue: [...now.queue.slice(1), now.queue[0]] }, rounds[now.at], '');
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

  const restart = () => {
    flush();
    clearTimeout(timer.current);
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

  /** Los números eligen una opción o un hueco, y la tecla de girar gira la pieza (con el foco dentro del juego). */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = stateRef.current;

    if (now.phase === 'place' && event.key.toLowerCase() === t.rotateKey) {
      event.preventDefault();
      rotate();
      return;
    }

    const slot = Number(event.key) - 1;

    if (!Number.isInteger(slot) || slot < 0) return;

    if (now.phase === 'ask' && slot < now.order.length) {
      event.preventDefault();
      answer(slot);
    } else if (now.phase === 'place' && slot < now.gaps.length) {
      event.preventDefault();
      install(now.gaps[slot]);
    }
  };

  // Salpicaduras cuando el agua llega
  useGSAP(
    () => {
      const fx = fxRef.current;

      if (!party || !canAnimate || !fx) return;

      gsap.delayedCall(0.9, () => {
        const scene = rootRef.current?.querySelector('[data-scene]');

        if (!scene) return;

        const rect = scene.getBoundingClientRect();
        const at = centerIn(rect, fx.getBoundingClientRect());

        [-0.28, 0.28, 0].forEach((side, i) =>
          gsap.delayedCall(i * 0.25, () =>
            burst(
              fx,
              { x: at.x + side * fx.clientWidth, y: at.y + rect.height * 0.28 },
              {
                className: css.spark,
                colors: FX_COLORS,
                shapes: DROP_SHAPES,
                count: 18,
                reach: [30, 110],
                gravity: 100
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
      const target = {
        option: optionRef,
        rotate: rotateRef,
        continue: actionRef,
        next: actionRef,
        summary: summaryRef
      }[to].current;

      if (to !== 'rotate') {
        focusInView(target ?? optionRef.current);
        return;
      }

      // Para instalar hacen falta el plano y la pieza: si alguno no cabe donde está, se acerca el plano
      target?.focus({ preventScroll: true });

      const scene = rootRef.current?.querySelector('[data-scene]');
      const rect = scene?.getBoundingClientRect();
      const bottom = Math.max(rect?.bottom ?? 0, target?.getBoundingClientRect().bottom ?? 0);

      if (rect && (rect.top < 0 || bottom > window.innerHeight)) {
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
    { id: 'pipes', label: t.hud.pipes, icon: 'pipe' as const, value: `${state.placed.length}/${state.gaps.length}` },
    { id: 'water', label: t.hud.water, icon: 'drop' as const, value: `${water}%` },
    { id: 'run', label: t.hud.run, icon: 'flame' as const, value: state.run }
  ];

  return (
    <div ref={rootRef} className={`${css.tuberias} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <TuberiaIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <div className={css.stage} data-scene="">
          <TuberiaScene
            key={`${state.game}-${round.id}`}
            phase={state.phase}
            route={state.route}
            gaps={state.gaps}
            placed={state.placed}
            leak={state.leak}
            onPick={install}
          />
        </div>
      </div>

      <div className={css.console}>
        {done ? (
          <TuberiaSummary
            rounds={rounds}
            summary={summaryOf(rounds, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <TuberiaCard
            key={round.id}
            round={round}
            state={state}
            roundsTotal={rounds.length}
            optionRef={optionRef}
            rotateRef={rotateRef}
            actionRef={actionRef}
            onAnswer={answer}
            onAdvice={advise}
            onRotate={rotate}
            onPick={install}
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

GameTuberias.Init = TuberiaInit;

export { GameTuberias };
