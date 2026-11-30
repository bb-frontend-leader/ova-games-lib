import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { burst, centerIn, focusInView } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import {
  FX_COLORS,
  i18n,
  MAX_BACKUP,
  MUD_COLORS,
  rankOf,
  SCORE,
  SHOW_MS,
  STREAK_BACKUP,
  TENSION_MS
} from './lib/constant';
import {
  goalOf,
  orderOf,
  pickOne,
  plain,
  pointsFor,
  questionOf,
  removable,
  startRound,
  totalQuestions
} from './lib/rope';
import { TiraCard } from './tira-card';
import { TiraIcon } from './tira-icons';
import { TiraInit } from './tira-init';
import { TiraScene } from './tira-scene';
import { TiraSummary } from './tira-summary';

import type { FocusTarget, State, TiraResult, TiraRound, TiraSummary as Summary } from './types/types';

import css from './game-tira-afloja.module.css';

const CONFETTI_SHAPES = ['polygon(0 0, 100% 0, 100% 100%, 0 100%)', 'circle(50%)', 'ellipse(50% 32% at 50% 50%)'];
/** Lo que se deja ver el error (o el último acierto) antes de entregar el resultado. */
const RESULT_MS = { final: 1500, wrong: 900, mud: 1400 };
/** Pausa (ms) tras aparecer una pregunta en la que no se admite responder: un doble toque no responde sin leer. */
const GUARD_MS = 400;

const createState = (rounds: TiraRound[], notice = ''): State => ({
  phase: 'ask',
  at: 0,
  ...startRound(rounds[0]),
  turn: 0,
  choice: null,
  backup: 0,
  hinted: false,
  discarded: null,
  score: 0,
  streak: 0,
  bestStreak: 0,
  firstTry: 0,
  attempts: 0,
  hintsUsed: 0,
  falls: 0,
  focus: null,
  notice
});

const summaryOf = (rounds: TiraRound[], state: State): Summary => ({
  score: state.score,
  total: totalQuestions(rounds),
  firstTry: state.firstTry,
  bestStreak: state.bestStreak,
  attempts: state.attempts,
  falls: state.falls,
  hintsUsed: state.hintsUsed,
  rank: rankOf(state.firstTry, totalQuestions(rounds))
});

interface Props {
  /** Los pulsos, en orden. Pásalos como constante: no cambian mientras se juega. */
  rounds: TiraRound[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores y el último acierto, un instante
   * después, para que se vea la animación antes de un modal de la página.
   */
  onResult?: (result: TiraResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof TiraInit;
};

/**
 * Tira y afloja: preguntas de selección única contra un equipo rival.
 *
 * - Cada acierto jala la cuerda; al resolver todas las preguntas del pulso, el rival cae al barro.
 * - Cada error deja jalar al rival y la pregunta vuelve más adelante. Si la cuerda llega a la raya rival, el equipo
 *   cae al barro, pierde la bonificación y sigue desde el centro (lo ya resuelto se conserva).
 * - Cada 3 aciertos seguidos llega un refuerzo que aguanta un jalón. El capitán da un consejo por pulso.
 */
const GameTiraAfloja: React.FC<Props> & SubComponents = ({ rounds, onResult, onReset, onFinish, addClass }) => {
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

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    shownAt.current = performance.now();
  }, [state.turn]);

  const focusOn = (to: FocusTarget) => ({ to, n: (stateRef.current.focus?.n ?? 0) + 1 });

  const questionNotice = (current: TiraRound, id?: string) => {
    const question = questionOf(current, id);

    return question ? t.live.question(plain(question.question)) : '';
  };

  /** Muestra una pregunta (la primera de la cola). */
  const ask = (next: Partial<State>) =>
    patch({ phase: 'ask', choice: null, hinted: false, discarded: null, mud: false, ...next });

  const choose = (answer: number) => {
    const now = stateRef.current;

    if (now.phase !== 'ask' || answer === now.discarded || performance.now() - shownAt.current < GUARD_MS) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente respuesta
    patch({ phase: 'pulling', choice: answer, notice: t.pulling });

    clearTimeout(timer.current);
    timer.current = setTimeout(() => judgeRef.current(), canAnimate ? TENSION_MS : 30);
  };

  /** Termina el forcejeo: se revisa, se mueve la cuerda y se entrega el resultado. */
  const judge = () => {
    const now = stateRef.current;
    const current = rounds[now.at];
    const question = questionOf(current, now.queue[0]);
    const choice = now.choice;

    if (now.phase !== 'pulling' || !question || choice === null) return;

    const ok = question.answers[choice].state === 'success';
    const tries = (now.tries[question.id] ?? 0) + 1;
    const first = ok && tries === 1;
    const streak = first ? now.streak + 1 : 0;
    const points = ok ? pointsFor(first, streak) : 0;
    const earned = first && streak % STREAK_BACKUP === 0 && now.backup < MAX_BACKUP;
    const held = !ok && now.backup > 0;
    const queue = ok ? now.queue.slice(1) : now.queue;
    const won = ok && queue.length === 0;
    const goal = goalOf(current);
    const rope = won
      ? goal
      : ok
        ? Math.min(goal, now.rope + 3)
        : held
          ? now.rope
          : Math.max(-goal, now.rope - current.questions.length);
    const mud = !ok && rope <= -goal;
    const bonus = won && now.roundMistakes === 0 ? SCORE.bonus : 0;
    const result: TiraResult = {
      result: ok,
      question: question.id,
      round: current.id,
      answer: plain(question.answers[choice].label),
      attempts: tries,
      streak,
      points
    };
    const wrongText = t.wrong[mud ? 'mud' : held ? 'held' : 'pull'];

    patch({
      phase: ok ? 'landed' : 'wrong',
      queue,
      rope,
      mud,
      backup: now.backup + (earned ? 1 : 0) - (held ? 1 : 0),
      tries: { ...now.tries, [question.id]: tries },
      last: { ok, id: question.id, answer: choice, points, earned, held },
      roundMistakes: now.roundMistakes + (ok ? 0 : 1),
      roundBonus: bonus,
      score: now.score + points + bonus,
      streak,
      bestStreak: Math.max(now.bestStreak, streak),
      firstTry: now.firstTry + (first ? 1 : 0),
      attempts: now.attempts + 1,
      falls: now.falls + (mud ? 1 : 0),
      focus: ok ? now.focus : focusOn('continue'),
      notice: ok ? [t.ok, earned ? t.earned : ''].join(' ').trim() : `${wrongText.title}. ${wrongText.text}`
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
      ok ? RESULT_MS.final : mud ? RESULT_MS.mud : RESULT_MS.wrong
    );
  };

  /** Tras un acierto: la siguiente pregunta, o el pulso ganado. */
  const settle = () => {
    const now = stateRef.current;
    const current = rounds[now.at];

    if (now.phase !== 'landed') return;

    if (!now.queue.length) {
      patch({ phase: 'won', focus: focusOn('next'), notice: `${now.notice} ${t.won.title(current.rival)}` });
      return;
    }

    ask({
      order: orderOf(questionOf(current, now.queue[0])),
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: `${now.notice} ${questionNotice(current, now.queue[0])}`
    });
  };

  const judgeRef = useRef(judge);
  judgeRef.current = judge;
  const settleRef = useRef(settle);
  settleRef.current = settle;

  /** Tras un error: la pregunta va al final y, si cayeron al barro, la cuerda vuelve al centro. */
  const proceed = () => {
    flush();

    const now = stateRef.current;
    const current = rounds[now.at];

    if (now.phase !== 'wrong') return;

    const queue = [...now.queue.slice(1), now.queue[0]];

    onReset?.();

    ask({
      queue,
      order: orderOf(questionOf(current, queue[0])),
      rope: now.mud ? 0 : now.rope,
      last: null,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(current, queue[0])
    });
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
    const fresh = startRound(next);

    ask({
      at: now.at + 1,
      ...fresh,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: `${t.live.round(next.title, next.rival)} ${questionNotice(next, fresh.queue[0])}`
    });
  };

  const question = questionOf(round, state.queue[0]);
  // El consejo sirve si hay una pista que mostrar o una respuesta que descartar sin delatar la correcta
  const canAdvice =
    state.phase === 'ask' && !state.advised && !!question && (!!question.hint || removable(question).length > 0);

  const advice = () => {
    const now = stateRef.current;

    if (!canAdvice || !question || now.phase !== 'ask') return;

    const options = removable(question);
    const discarded = options.length ? pickOne(options) : null;

    patch({
      advised: true,
      hinted: true,
      discarded,
      hintsUsed: now.hintsUsed + 1,
      // El foco pasa a una respuesta: la que lo tenía puede ser la descartada
      focus: focusOn('answer'),
      notice: [
        question.hint ? `${t.hint}: ${plain(question.hint)}` : '',
        discarded !== null ? t.live.discarded(plain(question.answers[discarded].label)) : ''
      ]
        .join(' ')
        .trim()
    });
  };

  const restart = () => {
    flush();
    clearTimeout(timer.current);
    onReset?.();

    const now = stateRef.current;
    const fresh = createState(rounds);

    // La cuenta de preguntas sigue subiendo: así la escena sabe que todo empieza de nuevo
    patch({
      ...fresh,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: `${t.live.restart} ${questionNotice(rounds[0], fresh.queue[0])}`
    });
  };

  /** Las teclas 1 a 4 responden desde cualquier punto del juego (solo con el foco dentro de él). */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const answer = stateRef.current.order[Number(event.key) - 1];

    if (answer === undefined || stateRef.current.phase !== 'ask') return;

    event.preventDefault();
    choose(answer);
  };

  // Alguien cae al barro: salpica; y si es el rival, además hay confeti
  useGSAP(
    () => {
      const fx = fxRef.current;
      const pit = rootRef.current?.querySelector('[data-pit]');
      const won = state.phase === 'won';
      const mud = state.phase === 'wrong' && state.mud;

      if ((!won && !mud) || !canAnimate || !fx || !pit) return;

      const at = centerIn(pit.getBoundingClientRect(), fx.getBoundingClientRect());

      gsap.delayedCall(0.6, () =>
        burst(fx, at, {
          className: css.spark,
          colors: MUD_COLORS,
          shapes: ['circle(50%)'],
          count: 26,
          reach: [30, 120],
          size: [6, 15],
          gravity: 60
        })
      );

      if (won) {
        [-130, 0, 130].forEach((x, i) =>
          gsap.delayedCall(0.8 + i * 0.16, () =>
            burst(
              fx,
              { x: at.x + x, y: at.y - 120 },
              {
                className: css.spark,
                colors: FX_COLORS,
                shapes: CONFETTI_SHAPES,
                count: 18,
                reach: [40, 130],
                gravity: 90
              }
            )
          )
        );
      }
    },
    { scope: rootRef, dependencies: [state.phase, state.mud, canAnimate] }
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
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'streak', label: t.hud.streak, icon: 'flame' as const, value: state.streak },
    { id: 'backup', label: t.hud.backup, icon: 'team' as const, value: state.backup },
    { id: 'left', label: t.hud.left, icon: 'rope' as const, value: state.queue.length }
  ];

  return (
    <div ref={rootRef} className={`${css.tira} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <TiraIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <TiraScene
          phase={state.phase}
          turn={state.turn}
          pull={state.rope / goalOf(round)}
          backup={state.backup}
          held={!!state.last?.held}
          mud={state.mud}
          match={state.at}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <TiraSummary rounds={rounds} summary={summaryOf(rounds, state)} headingRef={summaryRef} onRestart={restart} />
        ) : (
          <TiraCard
            key={round.id}
            round={round}
            state={state}
            roundsTotal={rounds.length}
            canAdvice={canAdvice}
            answerRef={answerRef}
            actionRef={actionRef}
            onChoose={choose}
            onAdvice={advice}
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

GameTiraAfloja.Init = TiraInit;

export { GameTiraAfloja };
