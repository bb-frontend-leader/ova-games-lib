import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { burst, centerIn, focusInView } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { CostalCard } from './costal-card';
import { CostalIcon } from './costal-icons';
import { CostalInit } from './costal-init';
import { CostalScene } from './costal-scene';
import { CostalSummary } from './costal-summary';
import {
  DUST_COLORS,
  FALL_METERS,
  FX_COLORS,
  i18n,
  METERS,
  PLACE_BONUS,
  rankOf,
  RIVALS,
  SHOW_MS,
  TENSION_MS
} from './lib/constant';
import {
  maxMeters,
  orderOf,
  pickOne,
  placeOf,
  plain,
  pointsFor,
  questionOf,
  removable,
  rivalMeters,
  standingsOf,
  startRound,
  totalQuestions
} from './lib/race';

import type {
  EncostaladosResult,
  EncostaladosRound,
  EncostaladosSummary,
  FocusTarget,
  Jump,
  State
} from './types/types';

import css from './game-encostalados.module.css';

const CONFETTI_SHAPES = ['polygon(0 0, 100% 0, 100% 100%, 0 100%)', 'circle(50%)', 'ellipse(50% 32% at 50% 50%)'];
/** Lo que se deja ver la caída (o la última llegada) antes de entregar el resultado. */
const RESULT_MS = { final: 2300, short: 900, long: 1400 };
/** Pausa (ms) tras aparecer una pregunta en la que no se admite responder: un doble toque no responde sin leer. */
const GUARD_MS = 400;

const createState = (rounds: EncostaladosRound[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startRound(rounds[0]),
  turn: 0,
  choice: null,
  score: 0,
  firstTry: 0,
  attempts: 0,
  longs: 0,
  longHits: 0,
  falls: 0,
  wins: 0,
  focus: null,
  notice
});

const summaryOf = (rounds: EncostaladosRound[], state: State): EncostaladosSummary => ({
  score: state.score,
  total: totalQuestions(rounds),
  firstTry: state.firstTry,
  attempts: state.attempts,
  longs: state.longs,
  longHits: state.longHits,
  falls: state.falls,
  wins: state.wins,
  rank: rankOf(state.firstTry, totalQuestions(rounds))
});

/** Por qué no se puede saltar largo con la pregunta actual (`null` si se puede). */
const lockOf = (state: State): 'sore' | 'retry' | null =>
  state.sore ? 'sore' : state.tries[state.queue[0]] ? 'retry' : null;

interface Props {
  /** Las series, en orden. Pásalas como constante: no cambian mientras se juega. */
  rounds: EncostaladosRound[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores y el último acierto, un instante
   * después, para que se vea la animación antes de un modal de la página.
   */
  onResult?: (result: EncostaladosResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: EncostaladosSummary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof CostalInit;
};

/**
 * Carrera de encostalados: preguntas de selección única contra dos rivales, apostando el salto.
 *
 * - Antes de responder se elige salto corto (seguro) o largo (avanza más y vale el doble).
 * - Fallar un salto largo tumba: se pierden metros y en la siguiente pregunta solo se puede saltar corto.
 * - La pregunta fallada vuelve más adelante, con salto corto. Los rivales saltan con cada respuesta.
 * - Gana la serie quien llegue más lejos cuando se acaban las preguntas.
 */
const GameEncostalados: React.FC<Props> & SubComponents = ({ rounds, onResult, onReset, onFinish, addClass }) => {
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
  const jumpRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const shownAt = useRef(0);

  const round = rounds[state.at];
  const solved = round.questions.length - state.queue.length;
  const place = placeOf(state.meters, state.jumps, round);
  const fell = state.phase === 'wrong' && state.last?.jump === 'long';
  const champion = state.phase === 'won' && place === 1;

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    shownAt.current = performance.now();
  }, [state.turn]);

  const focusOn = (to: FocusTarget) => ({ to, n: (stateRef.current.focus?.n ?? 0) + 1 });

  const questionNotice = (current: EncostaladosRound, id: string | undefined) => {
    const question = questionOf(current, id);

    return question ? t.live.question(plain(question.question)) : '';
  };

  /** Muestra la siguiente pregunta (la primera de la cola). */
  const ask = (next: Partial<State> & { queue: string[] }, current: EncostaladosRound, notice: string) => {
    patch({
      phase: 'ask',
      turn: stateRef.current.turn + 1,
      choice: null,
      discarded: null,
      jump: 'short', // El salto largo siempre se elige a propósito
      order: orderOf(questionOf(current, next.queue[0])),
      focus: focusOn('jump'),
      ...next,
      notice: `${notice} ${questionNotice(current, next.queue[0])}`.trim()
    });
  };

  const pickJump = (jump: Jump) => {
    const now = stateRef.current;

    if (now.phase !== 'ask' || (jump === 'long' && lockOf(now))) return;

    patch({ jump, notice: t.ready(t.jump[jump]) });
  };

  const choose = (answer: number) => {
    const now = stateRef.current;

    if (now.phase !== 'ask' || answer === now.discarded || performance.now() - shownAt.current < GUARD_MS) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente respuesta
    patch({ phase: 'jumping', choice: answer, notice: t.jumping });

    clearTimeout(timer.current);
    timer.current = setTimeout(() => judgeRef.current(), canAnimate ? TENSION_MS : 30);
  };

  /** Termina el salto: se revisa la respuesta, se avanza (o se cae) y se entrega el resultado. */
  const judge = () => {
    const now = stateRef.current;
    const current = rounds[now.at];
    const question = questionOf(current, now.queue[0]);
    const choice = now.choice;

    if (now.phase !== 'jumping' || !question || choice === null) return;

    const previous = now.tries[question.id] ?? 0;
    const jump = lockOf(now) ? 'short' : now.jump;
    const long = jump === 'long';
    const ok = question.answers[choice].state === 'success';
    const first = ok && previous === 0;
    const points = ok ? pointsFor(first, jump) : 0;
    const gain = ok ? METERS[jump] : long ? -Math.min(now.meters, FALL_METERS) : 0;
    const meters = Math.min(maxMeters(current), now.meters + gain);
    const jumps = now.jumps + 1;
    const queue = ok ? now.queue.slice(1) : now.queue;
    const won = ok && !queue.length;
    const spot = placeOf(meters, jumps, current);
    const bonus = won ? PLACE_BONUS[spot - 1] : 0;
    const result: EncostaladosResult = {
      result: ok,
      question: question.id,
      round: current.id,
      answer: question.answers[choice].label,
      jump,
      attempts: previous + 1,
      points
    };
    const wrong = t.wrong[jump];

    patch({
      phase: ok ? 'landed' : 'wrong',
      queue,
      meters,
      jumps,
      sore: !ok && long,
      tries: { ...now.tries, [question.id]: previous + 1 },
      last: { ok, id: question.id, answer: choice, jump, points, gain },
      roundBonus: bonus,
      score: now.score + points + bonus,
      firstTry: now.firstTry + (first ? 1 : 0),
      attempts: now.attempts + 1,
      longs: now.longs + (long ? 1 : 0),
      longHits: now.longHits + (long && ok ? 1 : 0),
      falls: now.falls + (long && !ok ? 1 : 0),
      wins: now.wins + (won && spot === 1 ? 1 : 0),
      focus: ok ? now.focus : focusOn('continue'),
      notice: ok
        ? `${t.ok[jump]} ${t.gain(gain)}. ${t.standing(spot, meters)}`
        : `${wrong.title} ${wrong.text(-gain)} ${t.back}`
    });

    const deliver = () => onResult?.(result);
    const final = won && now.at === rounds.length - 1;

    if (ok) timer.current = setTimeout(() => settleRef.current(), canAnimate ? SHOW_MS : 30);

    if (ok && !final) {
      deliver();
      return;
    }

    // Sin movimiento no hay espera, pero se deja un instante para que el foco llegue al botón antes del modal
    defer(() => (canAnimate ? deliver() : void setTimeout(deliver, 60)), ok, ok ? RESULT_MS.final : RESULT_MS[jump]);
  };

  /** Tras un acierto: la siguiente pregunta, o la llegada a la meta. */
  const settle = () => {
    const now = stateRef.current;

    if (now.phase !== 'landed') return;

    const current = rounds[now.at];

    if (!now.queue.length) {
      const title = t.won.title[placeOf(now.meters, now.jumps, current) - 1];

      patch({ phase: 'won', focus: focusOn('next'), notice: `${now.notice} ${title}` });
      return;
    }

    ask({ queue: now.queue }, current, now.notice);
  };

  const judgeRef = useRef(judge);
  judgeRef.current = judge;
  const settleRef = useRef(settle);
  settleRef.current = settle;

  /** Tras un error: la pregunta va al final y se sigue. */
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
  const canCheer = state.phase === 'ask' && !state.cheered && !!question && removable(question).length > 0;

  const cheer = () => {
    const now = stateRef.current;

    if (!canCheer || !question || now.phase !== 'ask') return;

    patch({ cheered: true, discarded: pickOne(removable(question)), notice: t.cheered });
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
      focus: focusOn('jump'),
      notice: `${t.live.restart} ${questionNotice(rounds[0], fresh.queue[0])}`
    });
  };

  /** C o L eligen el salto y 1 a 4 responden, desde cualquier punto del juego (solo con el foco dentro de él). */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = stateRef.current;

    if (now.phase !== 'ask') return;

    const key = event.key.toLowerCase();

    if (key === t.jumpKeys.short || key === t.jumpKeys.long) {
      event.preventDefault();
      pickJump(key === t.jumpKeys.long ? 'long' : 'short');
      return;
    }

    const answer = now.order[Number(key) - 1];

    if (answer === undefined) return;

    event.preventDefault();
    choose(answer);
  };

  // Confeti si gana la serie; polvo si se cae
  useGSAP(
    () => {
      const fx = fxRef.current;

      if ((!champion && !fell) || !canAnimate || !fx) return;

      gsap.delayedCall(champion ? 0.9 : 0.7, () => {
        const target = rootRef.current?.querySelector('[data-racer="-1"] [data-body]');

        if (!target) return;

        const at = centerIn(target.getBoundingClientRect(), fx.getBoundingClientRect());

        if (!champion) {
          burst(fx, at, {
            className: css.spark,
            colors: DUST_COLORS,
            shapes: ['circle(50%)'],
            count: 16,
            reach: [18, 70],
            size: [6, 13],
            gravity: 30
          });
          return;
        }

        [-150, 0, -300].forEach((x, i) =>
          gsap.delayedCall(i * 0.2, () =>
            burst(
              fx,
              { x: Math.max(20, at.x + x / (fx.clientWidth < 500 ? 2 : 1)), y: at.y - 50 },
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
    { scope: rootRef, dependencies: [champion, fell, canAnimate] }
  );

  // El foco acompaña a cada paso (no al montar)
  useEffect(() => {
    const to = state.focus?.to;

    if (!to) return;

    const frame = requestAnimationFrame(() => {
      const target = { jump: jumpRef, continue: actionRef, next: actionRef, summary: summaryRef }[to].current;

      focusInView(target ?? jumpRef.current);
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'place', label: t.hud.place, icon: 'podium' as const, value: state.jumps ? t.place(place) : '—' },
    { id: 'meters', label: t.hud.meters, icon: 'ruler' as const, value: `${state.meters} m` },
    { id: 'goal', label: t.hud.goal, icon: 'flag' as const, value: `${solved}/${round.questions.length}` }
  ];

  return (
    <div ref={rootRef} className={`${css.costal} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <CostalIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <CostalScene
          key={`${state.game}-${round.id}`}
          phase={state.phase}
          turn={state.turn}
          max={maxMeters(round)}
          meters={state.meters}
          rivals={RIVALS.map((_, i) => rivalMeters(i, state.jumps, round))}
          arrival={standingsOf(state.meters, state.jumps, round).map(({ who }) => who)}
          last={state.last}
          you={t.you}
          sign={t.sign}
          places={[1, 2, 3].map(t.place)}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <CostalSummary
            rounds={rounds}
            summary={summaryOf(rounds, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <CostalCard
            key={round.id}
            round={round}
            state={state}
            roundsTotal={rounds.length}
            lock={lockOf(state)}
            canCheer={canCheer}
            jumpRef={jumpRef}
            actionRef={actionRef}
            onJump={pickJump}
            onChoose={choose}
            onCheer={cheer}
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

GameEncostalados.Init = CostalInit;

export { GameEncostalados };
