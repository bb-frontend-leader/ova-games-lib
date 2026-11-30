import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { burst, centerIn, focusInView } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import {
  atRisk,
  orderOf,
  pickOne,
  plain,
  pointsFor,
  prizesOf,
  questionOf,
  removable,
  startRound,
  totalQuestions
} from './lib/climb';
import {
  CARRY_FACTOR,
  FX_COLORS,
  GREASE_COLORS,
  i18n,
  MAX_SAWDUST,
  rankOf,
  SHOW_MS,
  START_SAWDUST,
  STREAK_SAWDUST,
  TENSION_MS
} from './lib/constant';
import { VaraCard } from './vara-card';
import { VaraIcon } from './vara-icons';
import { VaraInit } from './vara-init';
import { VaraScene } from './vara-scene';
import { VaraSummary } from './vara-summary';

import type {
  FocusTarget,
  Loot,
  PrizeStatus,
  State,
  VaraResult,
  VaraRound,
  VaraSummary as Summary
} from './types/types';

import css from './game-vara-premios.module.css';

const CONFETTI_SHAPES = ['polygon(0 0, 100% 0, 100% 100%, 0 100%)', 'circle(50%)', 'ellipse(50% 32% at 50% 50%)'];
/** Lo que se deja ver el error (o el último acierto) antes de entregar el resultado. */
const RESULT_MS = { final: 1800, wrong: 1100 };
/** Pausa (ms) tras aparecer algo que elegir en la que no se admite respuesta: un doble toque no decide sin leer. */
const GUARD_MS = 400;

const createState = (rounds: VaraRound[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startRound(rounds[0]),
  turn: 0,
  choice: null,
  sawdust: START_SAWDUST,
  hinted: false,
  discarded: null,
  loot: [],
  score: 0,
  streak: 0,
  bestStreak: 0,
  firstTry: 0,
  attempts: 0,
  slips: 0,
  lost: 0,
  focus: null,
  notice
});

const summaryOf = (rounds: VaraRound[], state: State): Summary => ({
  score: state.score,
  total: totalQuestions(rounds),
  firstTry: state.firstTry,
  bestStreak: state.bestStreak,
  attempts: state.attempts,
  slips: state.slips,
  prizes: state.loot,
  lost: state.lost,
  rank: rankOf(state.firstTry, totalQuestions(rounds))
});

interface Props {
  /** Las varas, en orden. Pásalas como constante: no cambian mientras se juega. */
  rounds: VaraRound[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores y el último acierto, un instante
   * después, para que se vea la animación antes de un modal de la página.
   */
  onResult?: (result: VaraResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof VaraInit;
};

/**
 * Vara de premios: preguntas de selección única trepando una vara engrasada.
 *
 * - Cada acierto sube un tramo; al resolver todas las preguntas de la vara se corona.
 * - Al alcanzar un premio se decide: bajarlo (puntos seguros) o cargarlo (el doble en la cima).
 * - Cada error hace resbalar: se caen los premios cargados y la pregunta vuelve más adelante.
 * - El aserrín descarta una respuesta o muestra una pista; se gana otro cada 3 aciertos seguidos.
 */
const GameVaraPremios: React.FC<Props> & SubComponents = ({ rounds, onResult, onReset, onFinish, addClass }) => {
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
  const prizes = prizesOf(round, lang);
  const solved = round.questions.length - state.queue.length;

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    shownAt.current = performance.now();
  }, [state.turn, state.offer]);

  const guarded = () => performance.now() - shownAt.current < GUARD_MS;

  const focusOn = (to: FocusTarget) => ({ to, n: (stateRef.current.focus?.n ?? 0) + 1 });

  const questionNotice = (current: VaraRound, id?: string) => {
    const question = questionOf(current, id);

    return question ? t.live.question(plain(question.question)) : '';
  };

  /** Muestra la siguiente pregunta (la primera de la cola). */
  const ask = (next: Partial<State> & { queue: string[] }, current: VaraRound, notice: string) => {
    patch({
      phase: 'ask',
      order: orderOf(questionOf(current, next.queue[0])),
      turn: stateRef.current.turn + 1,
      choice: null,
      hinted: false,
      discarded: null,
      offer: null,
      focus: focusOn('answer'),
      ...next,
      notice: `${notice} ${questionNotice(current, next.queue[0])}`.trim()
    });
  };

  const choose = (answer: number) => {
    const now = stateRef.current;

    if (now.phase !== 'ask' || answer === now.discarded || guarded()) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente respuesta
    patch({ phase: 'climbing', choice: answer, notice: t.climbing });

    clearTimeout(timer.current);
    timer.current = setTimeout(() => judgeRef.current(), canAnimate ? TENSION_MS : 30);
  };

  /** Termina el esfuerzo: se revisa, se sube o se resbala y se entrega el resultado. */
  const judge = () => {
    const now = stateRef.current;
    const current = rounds[now.at];
    const question = questionOf(current, now.queue[0]);
    const choice = now.choice;

    if (now.phase !== 'climbing' || !question || choice === null) return;

    const ok = question.answers[choice].state === 'success';
    const tries = (now.tries[question.id] ?? 0) + 1;
    const first = ok && tries === 1;
    const streak = first ? now.streak + 1 : 0;
    const points = ok ? pointsFor(first, streak) : 0;
    const earned = first && streak % STREAK_SAWDUST === 0 && now.sawdust < MAX_SAWDUST;
    const queue = ok ? now.queue.slice(1) : now.queue;
    // Al resbalar se cae lo que va en el morral
    const dropped = ok ? [] : Object.keys(now.prizes).filter((id) => now.prizes[id] === 'carried');
    const status: Record<string, PrizeStatus> = { ...now.prizes };

    dropped.forEach((id) => (status[id] = 'lost'));

    const result: VaraResult = {
      result: ok,
      question: question.id,
      round: current.id,
      answer: plain(question.answers[choice].label),
      attempts: tries,
      streak,
      points
    };
    const droppedText = prizesOf(current, lang)
      .filter((prize) => dropped.includes(prize.id))
      .map((prize) => prize.label)
      .join(', ');

    patch({
      phase: ok ? 'landed' : 'wrong',
      queue,
      slipped: !ok,
      prizes: status,
      sawdust: now.sawdust + (earned ? 1 : 0),
      tries: { ...now.tries, [question.id]: tries },
      last: { ok, id: question.id, answer: choice, points, earned, dropped },
      score: now.score + points,
      streak,
      bestStreak: Math.max(now.bestStreak, streak),
      firstTry: now.firstTry + (first ? 1 : 0),
      attempts: now.attempts + 1,
      slips: now.slips + (ok ? 0 : 1),
      lost: now.lost + dropped.length,
      focus: ok ? now.focus : focusOn('continue'),
      notice: ok
        ? [t.ok, earned ? t.earned : ''].join(' ').trim()
        : [t.wrong.title, dropped.length ? t.wrong.dropped(droppedText) : t.wrong.safe, t.wrong.text].join(' ')
    });

    const deliver = () => onResult?.(result);
    const final = ok && !queue.length && now.at === rounds.length - 1;

    if (ok) timer.current = setTimeout(() => settleRef.current(), canAnimate ? SHOW_MS : 30);

    if (ok && !final) {
      deliver();
      return;
    }

    // Sin movimiento no hay espera, pero se deja un instante para que el foco llegue al botón antes del modal
    defer(() => (canAnimate ? deliver() : void setTimeout(deliver, 60)), ok, ok ? RESULT_MS.final : RESULT_MS.wrong);
  };

  /** Tras un acierto: coronar la vara, decidir sobre un premio o seguir con otra pregunta. */
  const settle = () => {
    const now = stateRef.current;
    const current = rounds[now.at];

    if (now.phase !== 'landed') return;

    const list = prizesOf(current, lang);
    const height = current.questions.length - now.queue.length;

    if (!now.queue.length) {
      const status: Record<string, PrizeStatus> = { ...now.prizes };
      let extra = 0;

      // En la cima: lo cargado vale el doble y se toma el premio de arriba
      list.forEach((prize) => {
        if (status[prize.id] === 'carried') {
          status[prize.id] = 'doubled';
          extra += prize.points * CARRY_FACTOR;
        } else if (prize.level === height && !status[prize.id]) {
          status[prize.id] = 'top';
          extra += prize.points;
        }
      });

      const won: Loot[] = list.flatMap((prize) => {
        const how = status[prize.id];

        if (how !== 'banked' && how !== 'doubled' && how !== 'top') return [];

        return [
          {
            id: `${current.id}/${prize.id}`,
            label: prize.label,
            icon: prize.icon,
            how,
            points: prize.points * (how === 'doubled' ? CARRY_FACTOR : 1)
          }
        ];
      });

      patch({
        phase: 'won',
        prizes: status,
        loot: [...now.loot, ...won],
        score: now.score + extra,
        focus: focusOn('next'),
        notice: [now.notice, t.won.title, ...won.map((item) => `${item.label}: +${item.points}.`)].join(' ')
      });
      return;
    }

    const offer = list.find((prize) => prize.level === height && !now.prizes[prize.id]);

    if (offer) {
      patch({
        phase: 'prize',
        offer: offer.id,
        focus: focusOn('offer'),
        notice: `${now.notice} ${t.offer.title(offer.label)} ${t.offer.text}`
      });
      return;
    }

    ask({ queue: now.queue }, current, now.notice);
  };

  const judgeRef = useRef(judge);
  judgeRef.current = judge;
  const settleRef = useRef(settle);
  settleRef.current = settle;

  const decide = (how: 'bank' | 'carry') => {
    const now = stateRef.current;
    const current = rounds[now.at];
    const prize = prizesOf(current, lang).find((item) => item.id === now.offer);

    if (now.phase !== 'prize' || !prize || guarded()) return;

    flush();

    const bank = how === 'bank';

    ask(
      {
        queue: now.queue,
        prizes: { ...now.prizes, [prize.id]: bank ? 'banked' : 'carried' },
        score: now.score + (bank ? prize.points : 0)
      },
      current,
      bank ? t.live.banked(prize.label, prize.points) : t.live.carried(prize.label, prize.points * CARRY_FACTOR)
    );
  };

  /** Tras un error: la pregunta va al final y se vuelve a agarrar. */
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

  const question = questionOf(round, state.queue[0]);
  // Sirve si hay una pista que mostrar o una respuesta que descartar sin delatar la correcta
  const canSawdust =
    state.phase === 'ask' &&
    !state.hinted &&
    state.sawdust > 0 &&
    !!question &&
    (!!question.hint || removable(question).length > 0);

  const grip = () => {
    const now = stateRef.current;

    if (!canSawdust || !question || now.phase !== 'ask') return;

    const options = removable(question);
    const discarded = options.length ? pickOne(options) : null;

    patch({
      sawdust: now.sawdust - 1,
      hinted: true,
      discarded,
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

    patch({
      ...fresh,
      game: now.game + 1,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: `${t.live.restart} ${questionNotice(rounds[0], fresh.queue[0])}`
    });
  };

  /** Las teclas de número responden (o deciden sobre un premio) con el foco dentro del juego. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const { phase, order } = stateRef.current;
    const index = Number(event.key) - 1;

    if (phase === 'ask' && order[index] !== undefined) {
      event.preventDefault();
      choose(order[index]);
    } else if (phase === 'prize' && (index === 0 || index === 1)) {
      event.preventDefault();
      decide(index === 0 ? 'bank' : 'carry');
    }
  };

  // En la cima hay pólvora de papel; al resbalar salpica la grasa
  useGSAP(
    () => {
      const fx = fxRef.current;
      const won = state.phase === 'won';

      if ((!won && state.phase !== 'wrong') || !canAnimate || !fx) return;

      const target = rootRef.current?.querySelector(won ? '[data-ring]' : '[data-climber]');

      if (!target) return;

      gsap.delayedCall(won ? 0.35 : 0.2, () => {
        const at = centerIn(target.getBoundingClientRect(), fx.getBoundingClientRect());

        if (!won) {
          burst(fx, at, {
            className: css.spark,
            colors: GREASE_COLORS,
            shapes: ['ellipse(35% 50% at 50% 50%)'],
            count: 14,
            reach: [25, 70],
            size: [7, 12],
            gravity: 70
          });
          return;
        }

        [-120, 120, 0].forEach((x, i) =>
          gsap.delayedCall(i * 0.22, () =>
            burst(
              fx,
              { x: at.x + x, y: at.y + (i === 2 ? -10 : 40) },
              {
                className: css.spark,
                colors: FX_COLORS,
                shapes: CONFETTI_SHAPES,
                count: 22,
                reach: [40, 130],
                gravity: 80
              }
            )
          )
        );
      });
    },
    { scope: rootRef, dependencies: [state.phase, canAnimate] }
  );

  // El foco acompaña a cada paso (no al montar)
  useEffect(() => {
    const to = state.focus?.to;

    if (!to) return;

    const frame = requestAnimationFrame(() => {
      const target = { answer: answerRef, offer: actionRef, continue: actionRef, next: actionRef, summary: summaryRef }[
        to
      ].current;

      focusInView(target ?? answerRef.current);
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'bag', label: t.hud.bag, icon: 'bag' as const, value: atRisk(prizes, state.prizes) },
    { id: 'sawdust', label: t.hud.sawdust, icon: 'sawdust' as const, value: state.sawdust },
    { id: 'height', label: t.hud.height, icon: 'height' as const, value: `${solved}/${round.questions.length}` }
  ];

  return (
    <div ref={rootRef} className={`${css.vara} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <VaraIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <VaraScene
          key={`${state.game}-${round.id}`}
          phase={state.phase}
          turn={state.turn}
          steps={round.questions.length}
          solved={solved}
          slipped={state.slipped}
          prizes={prizes}
          status={state.prizes}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <VaraSummary rounds={rounds} summary={summaryOf(rounds, state)} headingRef={summaryRef} onRestart={restart} />
        ) : (
          <VaraCard
            key={round.id}
            round={round}
            prizes={prizes}
            state={state}
            roundsTotal={rounds.length}
            canSawdust={canSawdust}
            answerRef={answerRef}
            actionRef={actionRef}
            onChoose={choose}
            onSawdust={grip}
            onDecide={decide}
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

GameVaraPremios.Init = VaraInit;

export { GameVaraPremios };
