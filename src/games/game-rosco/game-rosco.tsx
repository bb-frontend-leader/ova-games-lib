import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { burst, centerIn, focusInView, ring } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import {
  FX_COLORS,
  i18n,
  MAX_BOUGHT_LEVEL,
  MAX_HINTS,
  MAX_LEVEL,
  rankOf,
  SCORE,
  START_HINTS,
  STREAK_HINT
} from './lib/constant';
import { isNear, levelOf, matches, ruleOf } from './lib/words';
import { RoscoCard } from './rosco-card';
import { RoscoIcon } from './rosco-icons';
import { RoscoInit } from './rosco-init';
import { RoscoSummaryCard } from './rosco-summary';
import { RoscoWheel } from './rosco-wheel';

import type { LetterState, RoscoResult, RoscoSummary, RoscoWord, State } from './types/types';

import css from './game-rosco.module.css';

const CONFETTI_SHAPES = ['polygon(0 0, 100% 0, 100% 100%, 0 100%)', 'circle(50%)'];

/** La siguiente letra sin completar después de `at`, dando la vuelta; `-1` si no queda ninguna. */
const nextOpen = (words: RoscoWord[], solved: string[], at: number) => {
  for (let step = 1; step <= words.length; step++) {
    const i = (at + step) % words.length;

    if (!solved.includes(words[i].id)) return i;
  }

  return -1;
};

const createState = (): State => ({
  phase: 'answer',
  at: 0,
  input: '',
  solved: [],
  passed: [],
  fails: {},
  bought: {},
  hints: START_HINTS,
  near: false,
  score: 0,
  streak: 0,
  bestStreak: 0,
  firstTry: 0,
  attempts: 0,
  passes: 0,
  hintsUsed: 0,
  lap: 1,
  last: null,
  notice: ''
});

interface Props {
  /** Las palabras, en el orden de la rueda. Pásalas como constante: no cambian mientras se juega. */
  words: RoscoWord[];
  /** Se llama un instante después de responder, para que se vea el veredicto antes de abrir la retroalimentación. */
  onResult?: (result: RoscoResult) => void;
  /** Se llama al seguir tras un fallo (la letra volverá: equivale a «Reintentar», pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al abrir los resultados, cuando todas las letras están completas. */
  onFinish?: (summary: RoscoSummary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof RoscoInit;
};

/**
 * El rosco: una rueda de letras; en cada turno se lee una definición y se **escribe** la palabra.
 *
 * - «Pasar» deja la letra para la siguiente vuelta.
 * - Fallar la deja en rojo; vuelve con una pista más y, al tercer nivel, muestra la palabra para copiarla.
 * - Se puede pedir una pista (hay un número limitado y se gana otra cada tres aciertos seguidos).
 * - Un error de una sola letra en una palabra larga avisa «casi» una vez antes de contar como fallo.
 * - Termina cuando todas las letras están completas.
 */
const GameRosco: React.FC<Props> & SubComponents = ({ words, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();
  const total = words.length;

  const [state, patch] = useReducer((prev: State, next: Partial<State>) => ({ ...prev, ...next }), null, createState);
  const stateRef = useRef(state); // Los callbacks leen el estado de ahora, no el de cuando se programaron
  stateRef.current = state;

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const verdictRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false); // El foco solo se mueve cuando el turno cambia por una acción, no al montar

  const word = words[state.at] as RoscoWord | undefined;
  const open = total - state.solved.length;
  const level = word ? levelOf(state.fails[word.id], state.bought[word.id]) : 0;

  const stateOf = ({ id }: RoscoWord): LetterState =>
    state.solved.includes(id)
      ? 'solved'
      : state.fails[id]
        ? 'failed'
        : state.passed.includes(id)
          ? 'passed'
          : 'pending';

  const input = (value: string) => {
    if (stateRef.current.phase === 'answer') patch({ input: value });
  };

  /** Pone en turno la letra `at`; si la rueda volvió a empezar, sube de vuelta. */
  const goTo = (from: number, at: number, notice = '') => {
    const now = stateRef.current;
    const lap = at <= from ? now.lap + 1 : now.lap;
    const next = words[at];

    patch({
      phase: 'answer',
      at,
      lap,
      input: '',
      near: false,
      last: null,
      notice: [notice, lap > now.lap ? t.live.lap(lap) : '', t.live.turn(next.letter, t.rule[ruleOf(next)])]
        .filter(Boolean)
        .join(' ')
    });
  };

  const check = () => {
    const now = stateRef.current;
    const current = words[now.at];
    const typed = now.input.trim();

    if (now.phase !== 'answer' || !typed || !current) return;

    const ok = matches(current, typed);

    // Un solo error de escritura no cuenta como fallo la primera vez
    if (!ok && !now.near && isNear(current, typed)) {
      patch({ near: true, notice: t.near });
      inputRef.current?.focus({ preventScroll: true });
      return;
    }

    const fails = now.fails[current.id] ?? 0;
    const used = levelOf(fails, now.bought[current.id]);
    const copied = used >= MAX_LEVEL; // La palabra estaba a la vista: suma lo mínimo y no alarga la racha
    const firstTry = ok && used === 0;
    const streak = ok && !copied ? now.streak + 1 : 0;
    const points = !ok
      ? 0
      : copied
        ? SCORE.min
        : Math.max(SCORE.min, (fails ? SCORE.retry : SCORE.answer) - used * SCORE.hintCost) +
          Math.min(now.streak, SCORE.streakCap) * SCORE.streakStep;
    const hint = streak > 0 && streak % STREAK_HINT === 0 && now.hints < MAX_HINTS;

    patch({
      phase: 'checked',
      last: { ok, firstTry, points, hint, typed },
      near: false,
      score: now.score + points,
      streak,
      bestStreak: Math.max(now.bestStreak, streak),
      attempts: now.attempts + 1,
      firstTry: now.firstTry + (firstTry ? 1 : 0),
      hints: now.hints + (hint ? 1 : 0),
      solved: ok ? [...now.solved, current.id] : now.solved,
      passed: now.passed.filter((id) => id !== current.id),
      fails: ok ? now.fails : { ...now.fails, [current.id]: fails + 1 },
      notice: ok ? [t.live.ok(points), hint ? t.live.extraHint : ''].filter(Boolean).join(' ') : t.live.ko
    });

    const deliver = () =>
      onResult?.({
        result: ok,
        question: current.id,
        letter: current.letter,
        streak,
        attempts: fails + 1,
        points
      });

    // Sin movimiento no hay espera, pero se deja un instante para que el foco llegue al botón antes del modal de la página
    defer(() => (canAnimate ? deliver() : void setTimeout(deliver, 60)), ok);
  };

  const pass = () => {
    const now = stateRef.current;
    const current = words[now.at];

    if (now.phase !== 'answer' || !current || total - now.solved.length < 2) return;

    patch({
      passes: now.passes + 1,
      streak: 0,
      passed: [...now.passed.filter((id) => id !== current.id), current.id]
    });
    goTo(now.at, nextOpen(words, now.solved, now.at), t.live.passed(current.letter));
  };

  const askHint = () => {
    const now = stateRef.current;
    const current = words[now.at];

    if (now.phase !== 'answer' || !current || !now.hints) return;

    const used = levelOf(now.fails[current.id], now.bought[current.id]);

    if (used >= MAX_BOUGHT_LEVEL) return;

    patch({
      hints: now.hints - 1,
      hintsUsed: now.hintsUsed + 1,
      bought: { ...now.bought, [current.id]: (now.bought[current.id] ?? 0) + 1 }
    });
    inputRef.current?.focus({ preventScroll: true });
  };

  const summaryOf = (now: State): RoscoSummary => ({
    score: now.score,
    total,
    firstTry: now.firstTry,
    bestStreak: now.bestStreak,
    attempts: now.attempts,
    laps: now.lap,
    passes: now.passes,
    hintsUsed: now.hintsUsed,
    rank: rankOf(now.firstTry, total)
  });

  /** Tras responder: la siguiente letra abierta o, si no queda ninguna, los resultados. */
  const afterCheck = () => {
    flush(); // Si aún esperaba entregar el resultado, se entrega ya

    const now = stateRef.current;

    if (now.phase !== 'checked' || !now.last) return;

    if (!now.last.ok) onReset?.();

    const at = nextOpen(words, now.solved, now.at);

    if (at < 0) {
      patch({ phase: 'done', notice: '', last: null });
      onFinish?.(summaryOf(now));
      return;
    }

    goTo(now.at, at);
  };

  const restart = () => {
    flush();
    patch(createState());
  };

  // Respuesta: la letra salta y estalla (acierto) o tiembla (fallo)
  useGSAP(
    () => {
      const fx = fxRef.current;
      const last = state.last;
      const bubble = rootRef.current?.querySelector<HTMLElement>('[data-current]');

      if (!last || !canAnimate || !fx || !bubble) return;

      if (last.ok) {
        const at = centerIn(bubble.getBoundingClientRect(), fx.getBoundingClientRect());

        gsap.fromTo(bubble, { scale: 0.5 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
        ring(fx, at, css.ring, '#06d6a0');
        burst(fx, at, {
          className: css.spark,
          colors: FX_COLORS,
          shapes: CONFETTI_SHAPES,
          count: 14,
          reach: [35, 90],
          size: [6, 11]
        });
      } else {
        gsap.fromTo(bubble, { x: -9 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.25)' });
      }

      return () => {
        fx.replaceChildren();
        gsap.set(bubble, { clearProps: 'transform' });
      };
    },
    { scope: rootRef, dependencies: [state.last, canAnimate] }
  );

  // Rosco completo: lluvia de confeti desde el centro
  useGSAP(
    () => {
      const fx = fxRef.current;
      const wheel = rootRef.current?.querySelector<HTMLElement>(`.${css.wheel}`);

      if (state.phase !== 'done' || !canAnimate || !fx || !wheel) return;

      const at = centerIn(wheel.getBoundingClientRect(), fx.getBoundingClientRect());

      ring(fx, at, css.ring, '#ffd23f');
      burst(fx, at, {
        className: css.spark,
        colors: FX_COLORS,
        shapes: CONFETTI_SHAPES,
        count: 44,
        reach: [80, 240],
        size: [7, 14],
        gravity: 60
      });

      return () => fx.replaceChildren();
    },
    { scope: rootRef, dependencies: [state.phase, canAnimate] }
  );

  // El foco acompaña al turno: el campo para escribir, el botón de seguir o los resultados
  useEffect(() => {
    if (!moved.current) {
      moved.current = true;
      return;
    }

    const frame = requestAnimationFrame(() => {
      const target = { answer: inputRef, checked: nextRef, done: summaryRef }[state.phase];

      focusInView(target.current);
    });

    return () => cancelAnimationFrame(frame);
  }, [state.phase, state.at, state.lap]);

  if (!total || !word) return null;

  const { phase } = state;
  const done = phase === 'done';

  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'streak', label: t.hud.streak, icon: 'flame' as const, value: state.streak },
    { id: 'hints', label: t.hud.hints, icon: 'bulb' as const, value: state.hints },
    { id: 'solved', label: t.hud.solved, icon: 'check' as const, value: `${state.solved.length}/${total}` }
  ];

  return (
    <div ref={rootRef} className={`${css.rosco} ${addClass ?? ''}`} data-phase={phase}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li
              key={id}
              className={css['hud-item']}
              data-id={id}
              data-hot={id === 'streak' && state.streak > 1 ? '' : undefined}
            >
              <RoscoIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <div className={css.stage}>
          <RoscoWheel
            letters={words.map((w) => ({ id: w.id, letter: w.letter, state: stateOf(w) }))}
            current={done ? -1 : state.at}
            rule={ruleOf(word)}
            lap={state.lap}
            verdict={state.last ? (state.last.ok ? 'ok' : 'ko') : undefined}
          />
        </div>
      </div>

      <div className={css.console}>
        {done ? (
          <RoscoSummaryCard summary={summaryOf(state)} words={words} headingRef={summaryRef} onRestart={restart} />
        ) : (
          <RoscoCard
            key={word.id}
            word={word}
            lap={state.lap}
            input={state.input}
            level={level}
            hints={state.hints}
            canHint={state.hints > 0 && level < MAX_BOUGHT_LEVEL}
            canPass={open > 1}
            near={state.near}
            verdict={state.last}
            finishing={open === 0}
            inputRef={inputRef}
            verdictRef={verdictRef}
            nextRef={nextRef}
            onInput={input}
            onCheck={check}
            onPass={pass}
            onHint={askHint}
            onNext={afterCheck}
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

GameRosco.Init = RoscoInit;

export { GameRosco };
