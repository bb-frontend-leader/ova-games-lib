import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { burst, centerIn, focusInView } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { CucharaCard } from './cuchara-card';
import { CucharaIcon } from './cuchara-icons';
import { CucharaInit } from './cuchara-init';
import { CucharaScene } from './cuchara-scene';
import { CucharaSummary } from './cuchara-summary';
import { FX_COLORS, i18n, rankOf, RECOVER, SHOW_MS, TENSION_MS, YOLK_COLORS } from './lib/constant';
import { bonusFor, plain, pointsFor, startRound, statementOf, totalStatements, versionOf } from './lib/race';

import type { CucharaResult, CucharaRound, CucharaSummary as Summary, FocusTarget, State } from './types/types';

import css from './game-cuchara.module.css';

const CONFETTI_SHAPES = ['polygon(0 0, 100% 0, 100% 100%, 0 100%)', 'circle(50%)', 'ellipse(50% 32% at 50% 50%)'];
/** Lo que se deja ver el error (o el último acierto) antes de entregar el resultado. */
const RESULT_MS = { final: 1700, wobble: 900, fall: 1300 };
/** Pausa (ms) tras aparecer una afirmación en la que no se admite responder: un doble toque no responde sin leer. */
const GUARD_MS = 400;

const createState = (rounds: CucharaRound[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startRound(rounds[0]),
  turn: 0,
  choice: null,
  score: 0,
  streak: 0,
  bestStreak: 0,
  firstTry: 0,
  attempts: 0,
  broken: 0,
  breaths: 0,
  focus: null,
  notice
});

const summaryOf = (rounds: CucharaRound[], state: State): Summary => ({
  score: state.score,
  total: totalStatements(rounds),
  firstTry: state.firstTry,
  bestStreak: state.bestStreak,
  attempts: state.attempts,
  broken: state.broken,
  breaths: state.breaths,
  rank: rankOf(state.firstTry, totalStatements(rounds))
});

interface Props {
  /** Las carreras, en orden. Pásalas como constante: no cambian mientras se juega. */
  rounds: CucharaRound[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores y el último acierto, un instante
   * después, para que se vea la animación antes de un modal de la página.
   */
  onResult?: (result: CucharaResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof CucharaInit;
};

/**
 * Cuchara y huevo: afirmaciones de verdadero o falso en una carrera.
 *
 * - Cada acierto es un paso hacia la meta.
 * - El primer error hace tambalear el huevo; otro antes de dos aciertos seguidos lo tumba. La afirmación vuelve más
 *   adelante (con su variante, si la tiene).
 * - Una vez por carrera se puede respirar hondo: el huevo queda firme y aparece la pista.
 */
const GameCuchara: React.FC<Props> & SubComponents = ({ rounds, onResult, onReset, onFinish, addClass }) => {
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
  const actionRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const shownAt = useRef(0);

  const round = rounds[state.at];
  const solved = round.statements.length - state.queue.length;
  const fallen = state.phase === 'wrong' && !!state.last?.fell;

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    shownAt.current = performance.now();
  }, [state.turn]);

  const focusOn = (to: FocusTarget) => ({ to, n: (stateRef.current.focus?.n ?? 0) + 1 });

  const statementNotice = (current: CucharaRound, id: string | undefined, previous: number) => {
    const statement = statementOf(current, id);

    return statement ? t.live.statement(plain(versionOf(statement, previous).statement)) : '';
  };

  /** Muestra la siguiente afirmación (la primera de la cola). */
  const ask = (next: Partial<State> & { queue: string[] }, current: CucharaRound, notice: string) => {
    const tries = next.tries ?? stateRef.current.tries;

    patch({
      phase: 'ask',
      turn: stateRef.current.turn + 1,
      choice: null,
      hinted: false,
      focus: focusOn('answer'),
      ...next,
      notice: `${notice} ${statementNotice(current, next.queue[0], tries[next.queue[0]] ?? 0)}`.trim()
    });
  };

  const choose = (answer: boolean) => {
    const now = stateRef.current;

    if (now.phase !== 'ask' || performance.now() - shownAt.current < GUARD_MS) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente respuesta
    patch({ phase: 'walking', choice: answer, notice: t.walking });

    clearTimeout(timer.current);
    timer.current = setTimeout(() => judgeRef.current(), canAnimate ? TENSION_MS : 30);
  };

  /** Termina el paso: se revisa, se avanza o se tambalea el huevo y se entrega el resultado. */
  const judge = () => {
    const now = stateRef.current;
    const current = rounds[now.at];
    const statement = statementOf(current, now.queue[0]);
    const choice = now.choice;

    if (now.phase !== 'walking' || !statement || choice === null) return;

    const previous = now.tries[statement.id] ?? 0;
    const ok = versionOf(statement, previous).answer === choice;
    const first = ok && previous === 0;
    const streak = first ? now.streak + 1 : 0;
    const points = ok ? pointsFor(first, streak) : 0;
    const queue = ok ? now.queue.slice(1) : now.queue;
    const fell = !ok && now.wobble > 0;
    const wobble = ok ? Math.max(0, now.wobble - 1) : fell ? 0 : RECOVER;
    const steadied = ok && now.wobble > 0 && wobble === 0;
    const won = ok && !queue.length;
    const roundBroken = now.roundBroken + (fell ? 1 : 0);
    const bonus = won ? bonusFor(now.roundMistakes, roundBroken) : 0;
    const result: CucharaResult = {
      result: ok,
      question: statement.id,
      round: current.id,
      answer: choice,
      attempts: previous + 1,
      streak,
      points
    };
    const wrongText = t.wrong[fell ? 'fall' : 'wobble'];

    patch({
      phase: ok ? 'landed' : 'wrong',
      queue,
      wobble,
      tries: { ...now.tries, [statement.id]: previous + 1 },
      last: { ok, id: statement.id, answer: choice, points, fell, steadied },
      roundMistakes: now.roundMistakes + (ok ? 0 : 1),
      roundBroken,
      roundBonus: bonus,
      score: now.score + points + bonus,
      streak,
      bestStreak: Math.max(now.bestStreak, streak),
      firstTry: now.firstTry + (first ? 1 : 0),
      attempts: now.attempts + 1,
      broken: now.broken + (fell ? 1 : 0),
      focus: ok ? now.focus : focusOn('continue'),
      notice: ok
        ? [t.ok, steadied ? t.steadied : ''].join(' ').trim()
        : `${wrongText.title} ${wrongText.text} ${t.back}`
    });

    const deliver = () => onResult?.(result);
    const final = won && now.at === rounds.length - 1;

    if (ok) timer.current = setTimeout(() => settleRef.current(), canAnimate ? SHOW_MS : 30);

    if (ok && !final) {
      deliver();
      return;
    }

    // Sin movimiento no hay espera, pero se deja un instante para que el foco llegue al botón antes del modal
    defer(
      () => (canAnimate ? deliver() : void setTimeout(deliver, 60)),
      ok,
      ok ? RESULT_MS.final : RESULT_MS[fell ? 'fall' : 'wobble']
    );
  };

  /** Tras un acierto: la siguiente afirmación, o la meta. */
  const settle = () => {
    const now = stateRef.current;

    if (now.phase !== 'landed') return;

    if (!now.queue.length) {
      patch({ phase: 'won', focus: focusOn('next'), notice: `${now.notice} ${t.won.title}` });
      return;
    }

    ask({ queue: now.queue }, rounds[now.at], now.notice);
  };

  const judgeRef = useRef(judge);
  judgeRef.current = judge;
  const settleRef = useRef(settle);
  settleRef.current = settle;

  /** Tras un error: la afirmación va al final y se sigue. */
  const proceed = () => {
    flush();

    const now = stateRef.current;

    if (now.phase !== 'wrong') return;

    onReset?.();
    ask({ queue: [...now.queue.slice(1), now.queue[0]], last: null }, rounds[now.at], '');
  };

  const advance = () => {
    flush();

    const now = stateRef.current;

    if (now.phase !== 'won') return;

    if (now.at === rounds.length - 1) {
      patch({ phase: 'done', focus: focusOn('summary'), notice: t.summary.kicker });
      onFinish?.(summaryOf(rounds, now));
      return;
    }

    const next = rounds[now.at + 1];

    ask({ at: now.at + 1, ...startRound(next) }, next, t.live.round(next.title));
  };

  const statement = statementOf(round, state.queue[0]);
  // Sirve si el huevo se tambalea o hay una pista que mostrar
  const canBreathe = state.phase === 'ask' && !state.breathed && !!statement && (state.wobble > 0 || !!statement.hint);

  const breathe = () => {
    const now = stateRef.current;

    if (!canBreathe || !statement || now.phase !== 'ask') return;

    patch({
      breathed: true,
      hinted: true,
      wobble: 0,
      breaths: now.breaths + 1,
      focus: focusOn('answer'),
      notice: [t.breathed, statement.hint ? `${t.hint}: ${plain(statement.hint)}` : ''].join(' ').trim()
    });
  };

  const restart = () => {
    flush();
    clearTimeout(timer.current);
    onReset?.();

    const now = stateRef.current;
    const fresh = createState(rounds);

    patch({
      ...fresh,
      game: now.game + 1,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: `${t.live.restart} ${statementNotice(rounds[0], fresh.queue[0], 0)}`
    });
  };

  /** V y F (o 1 y 2) responden desde cualquier punto del juego (solo con el foco dentro de él). */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const key = event.key.toLowerCase();
    const answer = key === t.keys.yes || key === '1' ? true : key === t.keys.no || key === '2' ? false : null;

    if (answer === null || stateRef.current.phase !== 'ask') return;

    event.preventDefault();
    choose(answer);
  };

  // En la meta hay confeti; cuando el huevo se estrella, salpica
  useGSAP(
    () => {
      const fx = fxRef.current;
      const won = state.phase === 'won';

      if ((!won && !fallen) || !canAnimate || !fx) return;

      const target = rootRef.current?.querySelector(won ? '[data-runner]' : '[data-splat]');

      if (!target) return;

      gsap.delayedCall(won ? 0.5 : 0.6, () => {
        const at = centerIn(target.getBoundingClientRect(), fx.getBoundingClientRect());

        if (!won) {
          burst(fx, at, {
            className: css.spark,
            colors: YOLK_COLORS,
            shapes: ['circle(50%)'],
            count: 18,
            reach: [20, 90],
            size: [5, 12],
            gravity: 50
          });
          return;
        }

        [-130, 130, 0].forEach((x, i) =>
          gsap.delayedCall(i * 0.2, () =>
            burst(
              fx,
              { x: at.x + x, y: at.y - 40 },
              {
                className: css.spark,
                colors: FX_COLORS,
                shapes: CONFETTI_SHAPES,
                count: 20,
                reach: [40, 130],
                gravity: 90
              }
            )
          )
        );
      });
    },
    { scope: rootRef, dependencies: [state.phase, fallen, canAnimate] }
  );

  // El foco acompaña a cada paso (no al montar)
  useEffect(() => {
    const to = state.focus?.to;

    if (!to) return;

    const frame = requestAnimationFrame(() => {
      const target = { answer: answerRef, continue: actionRef, next: actionRef, summary: summaryRef }[to].current;

      focusInView(target ?? answerRef.current);
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const wobbly = state.wobble > 0;
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'streak', label: t.hud.streak, icon: 'flame' as const, value: state.streak },
    {
      id: 'balance',
      label: t.hud.balance,
      icon: 'egg' as const,
      value: t.balance[fallen ? 'fallen' : wobbly ? 'wobbly' : 'steady']
    },
    { id: 'goal', label: t.hud.goal, icon: 'flag' as const, value: `${solved}/${round.statements.length}` }
  ];

  return (
    <div ref={rootRef} className={`${css.cuchara} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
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
              data-alert={(id === 'balance' && (wobbly || fallen)) || undefined}
            >
              <CucharaIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <CucharaScene
          key={`${state.game}-${round.id}`}
          phase={state.phase}
          turn={state.turn}
          steps={round.statements.length}
          solved={solved}
          wobbly={wobbly}
          fallen={fallen}
          sign={t.sign}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <CucharaSummary
            rounds={rounds}
            summary={summaryOf(rounds, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <CucharaCard
            key={round.id}
            round={round}
            state={state}
            roundsTotal={rounds.length}
            canBreathe={canBreathe}
            answerRef={answerRef}
            actionRef={actionRef}
            onChoose={choose}
            onBreathe={breathe}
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

GameCuchara.Init = CucharaInit;

export { GameCuchara };
