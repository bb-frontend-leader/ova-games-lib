import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { burst, centerIn, focusInView } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { CosechaCard } from './cosecha-card';
import { CosechaIcon } from './cosecha-icons';
import { CosechaInit } from './cosecha-init';
import { CosechaScene } from './cosecha-scene';
import { CosechaSummary } from './cosecha-summary';
import {
  FX_COLORS,
  i18n,
  LAND_MS,
  MAX_TINTOS,
  rankOf,
  SCORE,
  SHOW_MS,
  START_TINTOS,
  STREAK_TINTO
} from './lib/constant';
import { fallTiming, heightBonus, pointsFor, startRound, statementOf, totalStatements } from './lib/harvest';

import type {
  Choice,
  CosechaResult,
  CosechaRound,
  CosechaSummary as Summary,
  FocusTarget,
  Pace,
  State
} from './types/types';

import css from './game-cosecha.module.css';

const CONFETTI_SHAPES = ['polygon(0 0, 100% 0, 100% 100%, 0 100%)', 'circle(50%)', 'ellipse(50% 32% at 50% 50%)'];
/** Lo que se deja ver el error (o el último acierto) antes de entregar el resultado. */
const RESULT_MS = { final: 1200, wrong: 800 };
/** Pausa (ms) tras aparecer un grano en la que no se admite decidir: un doble toque no responde lo que no se leyó. */
const GUARD_MS = 400;

const createState = (rounds: CosechaRound[], pace: Pace = 'calm', notice = ''): State => ({
  phase: 'ready',
  at: 0,
  ...startRound(rounds[0]),
  turn: 0,
  choice: null,
  pace,
  paused: false,
  frozen: false,
  still: false,
  hinted: false,
  score: 0,
  streak: 0,
  bestStreak: 0,
  firstTry: 0,
  attempts: 0,
  tintos: START_TINTOS,
  tintosUsed: 0,
  focus: null,
  notice
});

const summaryOf = (rounds: CosechaRound[], state: State): Summary => ({
  score: state.score,
  total: totalStatements(rounds),
  firstTry: state.firstTry,
  bestStreak: state.bestStreak,
  attempts: state.attempts,
  hintsUsed: state.tintosUsed,
  rank: rankOf(state.firstTry, totalStatements(rounds))
});

interface Props {
  /** Los surcos, en orden. Pásalos como constante: no cambian mientras se juega. */
  rounds: CosechaRound[];
  /**
   * Se llama con cada decisión (un grano que se pasa no cuenta). Los aciertos se entregan al instante; los errores y el
   * último acierto, un instante después, para que se vea la animación antes de un modal de la página.
   */
  onResult?: (result: CosechaResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof CosechaInit;
};

/**
 * Cosecha cafetera: verdadero o falso.
 *
 * - Cada grano trae una afirmación: si es verdadera va al canasto (tecla V); si es falsa se deja caer (tecla F).
 * - «Sin prisa»: el grano espera. «Con ritmo»: cae, decidir pronto da más puntos y, si llega al suelo, vuelve luego.
 *   Se puede pausar o cambiar en cualquier momento; sin animaciones solo existe «Sin prisa».
 * - Los errores vuelven al final del surco. El tinto muestra la pista y detiene el grano.
 */
const GameCosecha: React.FC<Props> & SubComponents = ({ rounds, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const [state, patch] = useReducer(
    (prev: State, next: Partial<State>) => ({ ...prev, ...next }),
    rounds,
    (list) => createState(list)
  );
  const stateRef = useRef(state); // Los callbacks leen el estado de ahora, no el de cuando se programaron
  stateRef.current = state;

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLButtonElement>(null);
  const paceRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  /** Cuánto ha caído el grano (lo anota la escena). */
  const fallen = useRef(0);
  const shownAt = useRef(0);

  const round = rounds[state.at];

  useEffect(() => () => clearTimeout(timer.current), []);

  // Sin animaciones no hay nada que elegir: se cosecha sin prisa
  useEffect(() => {
    if (!canAnimate && state.phase === 'ready') patch({ phase: 'drop', turn: state.turn + 1 });
  }, [canAnimate, state.phase, state.turn]);

  useEffect(() => {
    shownAt.current = performance.now();
  }, [state.turn]);

  const focusOn = (to: FocusTarget) => ({ to, n: (stateRef.current.focus?.n ?? 0) + 1 });

  const grainNotice = (current: CosechaRound, id?: string) => {
    const statement = statementOf(current, id);

    return statement ? t.live.grain(statement.text) : '';
  };

  /** Cuelga el siguiente grano. */
  const hang = (next: Partial<State>) =>
    patch({ phase: 'drop', choice: null, hinted: false, frozen: false, still: false, ...next });

  const start = (pace: Pace) => {
    const now = stateRef.current;

    if (now.phase !== 'ready') return;

    hang({
      pace,
      paused: false,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: grainNotice(rounds[now.at], now.queue[0])
    });
  };

  const decide = (choice: Choice) => {
    const now = stateRef.current;

    if (now.phase !== 'drop' || performance.now() - shownAt.current < GUARD_MS) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente decisión
    patch({ phase: 'falling', choice, paused: false });

    clearTimeout(timer.current);
    timer.current = setTimeout(() => judgeRef.current(), canAnimate ? LAND_MS : 30);
  };

  /** El grano llega al canasto o a la tierra: se revisa, se puntúa y se entrega el resultado. */
  const judge = () => {
    const now = stateRef.current;
    const current = rounds[now.at];
    const statement = statementOf(current, now.queue[0]);
    const choice = now.choice;

    if (now.phase !== 'falling' || !statement || !choice) return;

    const ok = (choice === 'basket') === statement.truth;
    const tries = (now.tries[statement.id] ?? 0) + 1;
    const first = ok && tries === 1;
    const streak = first ? now.streak + 1 : 0;
    const height = first && canAnimate && now.pace === 'rhythm' && !now.still ? heightBonus(fallen.current) : 0;
    const points = ok ? pointsFor(first, streak) + height : 0;
    const earned = first && streak % STREAK_TINTO === 0 && now.tintos < MAX_TINTOS;
    const queue = ok ? now.queue.slice(1) : now.queue;
    const complete = ok && queue.length === 0;
    const bonus = complete && now.roundMistakes === 0 ? SCORE.bonus : 0;
    const result: CosechaResult = {
      result: ok,
      question: statement.id,
      round: current.id,
      choice,
      attempts: tries,
      streak,
      points
    };

    patch({
      phase: ok ? 'landed' : 'wrong',
      queue,
      caught: now.caught + (ok && statement.truth ? 1 : 0),
      dropped: now.dropped + (ok && !statement.truth ? 1 : 0),
      tries: { ...now.tries, [statement.id]: tries },
      last: { ok, id: statement.id, choice, points, height, earned },
      roundMistakes: now.roundMistakes + (ok ? 0 : 1),
      roundBonus: bonus,
      score: now.score + points + bonus,
      streak,
      bestStreak: Math.max(now.bestStreak, streak),
      firstTry: now.firstTry + (first ? 1 : 0),
      attempts: now.attempts + 1,
      tintos: now.tintos + (earned ? 1 : 0),
      focus: ok ? now.focus : focusOn('continue'),
      notice: ok ? [t.ok[choice], earned ? t.earned : ''].join(' ').trim() : t.wrong.text[choice]
    });

    const deliver = () => onResult?.(result);
    const final = complete && now.at === rounds.length - 1;

    if (ok) timer.current = setTimeout(() => settleRef.current(), canAnimate ? SHOW_MS : 30);

    if (ok && !final) {
      deliver();
      return;
    }

    // Sin movimiento no hay espera, pero se deja un instante para que el foco llegue al botón antes del modal
    defer(() => (canAnimate ? deliver() : void setTimeout(deliver, 60)), ok, ok ? RESULT_MS.final : RESULT_MS.wrong);
  };

  /** Tras un acierto: el siguiente grano, o el surco terminado. */
  const settle = () => {
    const now = stateRef.current;

    if (now.phase !== 'landed') return;

    if (!now.queue.length) {
      patch({ phase: 'harvested', focus: focusOn('next'), notice: `${now.notice} ${t.done.title}` });
      return;
    }

    hang({ turn: now.turn + 1, notice: `${now.notice} ${grainNotice(rounds[now.at], now.queue[0])}` });
  };

  const judgeRef = useRef(judge);
  judgeRef.current = judge;
  const settleRef = useRef(settle);
  settleRef.current = settle;

  /** El grano llegó al suelo sin decisión: no es un error. */
  const miss = () => {
    const now = stateRef.current;

    if (now.phase !== 'drop') return;

    patch({
      phase: 'missed',
      streak: 0,
      last: null,
      focus: focusOn('continue'),
      notice: `${t.missed.title}. ${t.missed.text}`
    });
  };

  /** Tras un error o un grano que se pasó: va al final del surco. */
  const proceed = () => {
    flush();

    const now = stateRef.current;

    if (now.phase !== 'wrong' && now.phase !== 'missed') return;

    const queue = [...now.queue.slice(1), now.queue[0]];

    if (now.phase === 'wrong') onReset?.();

    hang({
      queue,
      last: null,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: grainNotice(rounds[now.at], queue[0])
    });
  };

  const advance = () => {
    flush();

    const now = stateRef.current;

    if (now.phase !== 'harvested') return;

    if (now.at === rounds.length - 1) {
      patch({ phase: 'done', focus: focusOn('summary'), notice: t.summary.kicker });
      onFinish?.(summaryOf(rounds, now));
      return;
    }

    const next = rounds[now.at + 1];
    const fresh = startRound(next);

    hang({
      at: now.at + 1,
      ...fresh,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: `${t.live.round(next.title)} ${grainNotice(next, fresh.queue[0])}`
    });
  };

  const rhythm = canAnimate && state.pace === 'rhythm';
  // Resuelto el grano ya no está en la cola: se sigue tomando el último hasta que cuelgue otro
  const resolved = state.phase === 'landed' || state.phase === 'harvested' || state.phase === 'done';
  const statement = statementOf(round, resolved ? state.last?.id : state.queue[0]);
  // El tinto sirve si hay una pista sin ver, o si puede detener un grano que cae
  const canTinto =
    state.phase === 'drop' && state.tintos > 0 && ((!!statement?.hint && !state.hinted) || (rhythm && !state.frozen));

  const tinto = () => {
    const now = stateRef.current;

    if (!canTinto || now.phase !== 'drop') return;

    patch({
      tintos: now.tintos - 1,
      tintosUsed: now.tintosUsed + 1,
      hinted: true,
      frozen: rhythm,
      notice: [
        statement?.hint ? `${t.hint}: ${statement.hint.replace(/<[^>]*>/g, '')}` : '',
        rhythm ? t.live.tinto : ''
      ]
        .join(' ')
        .trim()
    });
  };

  const changePace = (pace: Pace) => {
    const now = stateRef.current;

    if (now.pace === pace) return;

    patch({ pace, paused: false, frozen: false, still: true, notice: t.live.pace(t[pace]) });
  };

  const togglePause = () => {
    const now = stateRef.current;
    const paused = !(now.paused || now.frozen);

    // Seguir tras un tinto no quita los puntos por pronto; pausar por cuenta propia, sí
    const still = now.frozen && !now.paused ? now.still : true;

    patch({ paused, frozen: false, still, notice: paused ? t.live.paused : t.live.resumed });
  };

  const restart = () => {
    flush();
    clearTimeout(timer.current);
    onReset?.();

    const now = stateRef.current;

    const fresh = createState(rounds, now.pace, t.live.restart);
    // Sin animaciones no se pasa por la elección: el primer grano cuelga de una vez
    const first: Partial<State> = canAnimate
      ? { focus: focusOn('pace') }
      : {
          phase: 'drop',
          focus: focusOn('answer'),
          notice: `${t.live.restart} ${grainNotice(rounds[0], fresh.queue[0])}`
        };

    // El contador de granos sigue subiendo: así la escena sabe que el grano es nuevo
    patch({ ...fresh, turn: now.turn + 1, ...first });
  };

  /** V y F deciden desde cualquier punto del juego (solo con el foco dentro de él). */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const key = event.key.toUpperCase();
    const choice = (['basket', 'drop'] as const).find((option) => t.answer[option].key === key);

    if (!choice || stateRef.current.phase !== 'drop') return;

    event.preventDefault();
    decide(choice);
  };

  // Surco terminado: lluvia de granos y hojas
  useGSAP(
    () => {
      const fx = fxRef.current;
      const scene = rootRef.current?.querySelector('svg[viewBox="0 0 640 280"]');

      if (state.phase !== 'harvested' || !canAnimate || !fx || !scene) return;

      const layer = fx.getBoundingClientRect();
      const box = scene.getBoundingClientRect();

      [0.25, 0.5, 0.75].forEach((x, i) =>
        gsap.delayedCall(i * 0.18, () =>
          burst(fx, centerIn(new DOMRect(box.x + box.width * x, box.y + box.height * 0.4, 0, 0), layer), {
            className: css.spark,
            colors: FX_COLORS,
            shapes: CONFETTI_SHAPES,
            count: 20,
            reach: [50, 150],
            gravity: 90
          })
        )
      );
    },
    { scope: rootRef, dependencies: [state.phase, canAnimate] }
  );

  // El foco acompaña a cada paso (no al montar)
  useEffect(() => {
    const to = state.focus?.to;

    if (!to) return;

    const frame = requestAnimationFrame(() => {
      const target = {
        pace: paceRef,
        answer: answerRef,
        continue: actionRef,
        next: actionRef,
        summary: summaryRef
      }[to].current;

      focusInView(target ?? answerRef.current);
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'streak', label: t.hud.streak, icon: 'flame' as const, value: state.streak },
    { id: 'tintos', label: t.hud.tintos, icon: 'cup' as const, value: state.tintos },
    { id: 'left', label: t.hud.left, icon: 'bean' as const, value: state.queue.length }
  ];
  const timing = fallTiming(statement?.text);

  return (
    <div ref={rootRef} className={`${css.cosecha} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <CosechaIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <CosechaScene
          turn={state.turn}
          phase={state.phase}
          choice={state.choice}
          truth={statement?.truth ?? true}
          rhythm={rhythm}
          bonus={rhythm && !state.still}
          stopped={state.paused || state.frozen}
          caught={state.caught}
          dropped={state.dropped}
          hang={timing.hang}
          seconds={timing.seconds}
          fallenRef={fallen}
          onMissed={miss}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <CosechaSummary
            rounds={rounds}
            summary={summaryOf(rounds, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <CosechaCard
            key={round.id}
            round={round}
            state={{ ...state, paused: state.paused || state.frozen }}
            roundsTotal={rounds.length}
            canRhythm={canAnimate}
            canTinto={canTinto}
            answerRef={answerRef}
            paceRef={paceRef}
            actionRef={actionRef}
            onStart={start}
            onDecide={decide}
            onTinto={tinto}
            onPace={changePace}
            onPause={togglePause}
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

GameCosecha.Init = CosechaInit;

export { GameCosecha };
