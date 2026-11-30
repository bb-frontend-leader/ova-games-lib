import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { burst, centerIn, focusInView } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { ArgollaCard } from './argolla-card';
import { ArgollaIcon } from './argolla-icons';
import { ArgollaInit } from './argolla-init';
import { ArgollaScene } from './argolla-scene';
import { ArgollaSummary } from './argolla-summary';
import { FX_COLORS, i18n, rankOf, SCORE } from './lib/constant';
import {
  adviceFor,
  isSmooth,
  judge,
  orderOf,
  plain,
  pointsFor,
  questionOf,
  startRound,
  totalQuestions
} from './lib/rides';

import type { ArgollaResult, ArgollaRound, ArgollaSummary as Summary, FocusTarget, Press, State } from './types/types';

import css from './game-argollas.module.css';

const CONFETTI = ['polygon(0 0, 100% 0, 100% 100%, 0 100%)', 'polygon(0 0, 100% 20%, 60% 100%)', 'circle(50%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la pista. */
const RESULT_MS = { final: 2600, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni ensarta sin querer. */
const GUARD_MS = 400;

const createState = (rounds: ArgollaRound[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startRound(rounds[0]),
  turn: 0,
  smooth: false,
  run: 0,
  score: 0,
  steady: 0,
  firstTry: 0,
  attempts: 0,
  bestRun: 0,
  clean: 0,
  focus: null,
  notice
});

const summaryOf = (rounds: ArgollaRound[], state: State): Summary => ({
  score: state.score,
  total: totalQuestions(rounds),
  firstTry: state.firstTry,
  attempts: state.attempts,
  steady: state.steady,
  bestRun: state.bestRun,
  clean: state.clean,
  rank: rankOf(state.firstTry, totalQuestions(rounds))
});

interface Props {
  /** Las rondas, en orden. Pásalas como constante: no cambian mientras se juega. */
  rounds: ArgollaRound[];
  /**
   * Se llama con cada respuesta, cuando el caballo llega a la argolla. Los aciertos se entregan al instante; los
   * errores, un momento después. El último acierto espera a la celebración, para no taparla con un modal.
   */
  onResult?: (result: ArgollaResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof ArgollaInit;
};

/**
 * Carrera de argollas: preguntas de opción única en las que cada respuesta cuelga como una argolla.
 *
 * - Se elige la argolla y el caballo sale por ella; pulsar a tiempo suma puntos extra (no pulsar no resta).
 * - Una pregunta fallada vuelve más adelante. Una vez por carrera se puede retirar una argolla equivocada.
 * - Con tres aciertos seguidos el caballo va a paso fino: más despacio y con más margen.
 * - Sin movimiento (preferencia del sistema o animaciones detenidas) la carrera se resuelve al elegir.
 */
const GameArgollas: React.FC<Props> & SubComponents = ({ rounds, onResult, onReset, onFinish, addClass }) => {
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
  const strikeRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** Avance de la carrera en curso (lo escribe el escenario). */
  const progress = useRef(0);

  const round = rounds[state.at];
  const caught = round.questions.length - state.queue.length;
  const party = state.phase === 'won';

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

  const questionNotice = (current: ArgollaRound, id: string) =>
    t.live.question(plain(questionOf(current, id)?.question ?? ''));

  /** Muestra la siguiente pregunta (la primera de la cola). */
  const ask = (next: Partial<State> & { queue: string[] }, current: ArgollaRound, notice: string) => {
    // Sin movimiento no hay carrera que cronometrar, así que tampoco paso fino
    const smooth = canAnimate && isSmooth(next.run ?? stateRef.current.run);

    apply({
      phase: 'ask',
      turn: stateRef.current.turn + 1,
      order: orderOf(questionOf(current, next.queue[0])),
      ruled: [],
      aim: null,
      press: null,
      smooth,
      last: null,
      focus: focusOn('option'),
      ...next,
      notice: [notice, smooth ? t.smooth : '', questionNotice(current, next.queue[0])].filter(Boolean).join(' ')
    });
  };

  /** La carrera terminó: se ve si la argolla era la correcta. `press` es `null` si no hubo carrera que cronometrar. */
  const settle = (slot: number, press: Press | null) => {
    const now = stateRef.current;
    const current = rounds[now.at];
    const asked = questionOf(current, now.queue[0]);
    const choice = now.order[slot];

    if (!asked || choice === undefined) return;

    const ok = asked.options[choice].state === 'success';
    const previous = now.tries[asked.id] ?? 0;
    const first = ok && previous === 0;
    const steady = ok && press === 'clean';
    const points = ok ? pointsFor(first, steady) : 0;
    const run = ok ? now.run + 1 : 0;
    const queue = ok ? now.queue.slice(1) : now.queue;
    const complete = ok && queue.length === 0;
    const misses = now.misses + (ok ? 0 : 1);
    const bonus = complete && !misses ? SCORE.clean : 0;
    const result: ArgollaResult = {
      result: ok,
      question: asked.id,
      round: current.id,
      option: asked.options[choice].label,
      attempts: previous + 1,
      points
    };
    const timing = ok && press ? (press === 'clean' ? t.steadyBonus(SCORE.steady) : t.press[press]) : '';
    const notice = ok
      ? [
          complete ? t.won.title : t.hit.title,
          timing,
          plain(asked.explanation ?? ''),
          complete ? (bonus ? t.won.bonus(bonus) : t.won.noBonus) : ''
        ]
      : [`${t.miss.title}.`, t.miss.back];

    apply({
      phase: complete ? 'won' : ok ? 'hit' : 'miss',
      aim: slot,
      press,
      queue,
      last: { id: asked.id, option: choice, points, press },
      tries: { ...now.tries, [asked.id]: previous + 1 },
      misses,
      bonus,
      run,
      score: now.score + points + bonus,
      steady: now.steady + (steady ? 1 : 0),
      firstTry: now.firstTry + (first ? 1 : 0),
      attempts: now.attempts + 1,
      bestRun: Math.max(now.bestRun, run),
      clean: now.clean + (bonus ? 1 : 0),
      focus: focusOn(ok ? 'next' : 'continue'),
      notice: notice.filter(Boolean).join(' ')
    });

    const deliver = () => onResult?.(result);

    if (!ok) later(deliver, false, RESULT_MS.wrong);
    else if (complete && now.at === rounds.length - 1) later(deliver, true, RESULT_MS.final);
    else deliver();
  };

  const answer = (slot: number) => {
    const now = stateRef.current;
    const choice = now.order[slot];

    if (now.phase !== 'ask' || choice === undefined || now.ruled.includes(choice) || !ready()) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente respuesta

    if (!canAnimate) {
      settle(slot, null);
      return;
    }

    progress.current = 0;
    apply({
      phase: 'run',
      aim: slot,
      press: null,
      focus: focusOn('strike'),
      notice: `${t.riding(slot + 1)} ${t.cue}`
    });
  };

  const strike = () => {
    const now = stateRef.current;

    if (now.phase !== 'run' || now.press !== null || !ready()) return;

    const press = judge(progress.current, now.smooth);

    apply({ press, notice: t.press[press] });
  };

  const arrive = () => {
    const now = stateRef.current;

    if (now.phase !== 'run' || now.aim === null) return;

    settle(now.aim, now.press ?? 'none');
  };

  // Si se detienen las animaciones en plena carrera, se resuelve de inmediato
  useEffect(() => {
    const now = stateRef.current;

    if (!canAnimate && now.phase === 'run' && now.aim !== null) settle(now.aim, now.press);
    // Solo importa el cambio de preferencia
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canAnimate]);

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

  const nextRing = () => {
    const now = stateRef.current;

    if (now.phase !== 'hit' || !ready()) return;

    ask({ queue: now.queue }, rounds[now.at], '');
  };

  /** Tras un error: la pregunta pasa al final de la cola. */
  const proceed = () => {
    if (stateRef.current.phase !== 'miss' || !ready()) return;

    flush();
    onReset?.();

    const now = stateRef.current;

    ask({ queue: [...now.queue.slice(1), now.queue[0]] }, rounds[now.at], '');
  };

  const advance = () => {
    if (stateRef.current.phase !== 'won' || !ready()) return;

    flush();

    const now = stateRef.current;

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

  /** El tramo de buen pulso resalta el botón sin volver a pintar el juego en cada cuadro. */
  const zone = (inside: boolean) => rootRef.current?.toggleAttribute('data-zone', inside);

  /** Los números eligen una argolla (con el foco dentro del juego). */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const slot = Number(event.key) - 1;

    if (!Number.isInteger(slot) || slot < 0 || slot >= stateRef.current.order.length) return;
    if (stateRef.current.phase !== 'ask') return;

    event.preventDefault();
    answer(slot);
  };

  // Confeti al ganar la carrera
  useGSAP(
    () => {
      const fx = fxRef.current;

      if (!party || !canAnimate || !fx) return;

      gsap.delayedCall(0.4, () => {
        const scene = rootRef.current?.querySelector('[data-scene]');

        if (!scene) return;

        const rect = scene.getBoundingClientRect();
        const at = centerIn(rect, fx.getBoundingClientRect());

        [-0.28, 0.28, 0].forEach((side, i) =>
          gsap.delayedCall(i * 0.25, () =>
            burst(
              fx,
              { x: at.x + side * fx.clientWidth, y: at.y - rect.height * 0.1 },
              { className: css.spark, colors: FX_COLORS, shapes: CONFETTI, count: 20, reach: [40, 130], gravity: 120 }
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
        strike: strikeRef,
        continue: actionRef,
        next: actionRef,
        summary: summaryRef
      }[to].current;

      if (to !== 'strike') {
        focusInView(target ?? optionRef.current);
        return;
      }

      // Para ensartar hay que ver la pista y el botón: si alguno no cabe donde está, se acerca la pista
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
    { id: 'rings', label: t.hud.rings, icon: 'ring' as const, value: `${caught}/${round.questions.length}` },
    // Sin movimiento no hay pulso que contar: en su lugar se muestra la carrera
    canAnimate
      ? { id: 'steady', label: t.hud.steady, icon: 'target' as const, value: state.steady }
      : { id: 'round', label: t.hud.round, icon: 'flag' as const, value: `${state.at + 1}/${rounds.length}` },
    { id: 'run', label: t.hud.run, icon: 'flame' as const, value: state.run }
  ];

  return (
    <div ref={rootRef} className={`${css.argollas} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <ArgollaIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <div className={css.stage} data-scene="">
          <ArgollaScene
            key={`${state.game}-${round.id}`}
            phase={state.phase}
            turn={state.turn}
            rings={state.order.map((option) => state.ruled.includes(option))}
            aim={state.aim}
            press={state.press}
            smooth={state.smooth}
            caught={caught}
            total={round.questions.length}
            progress={progress}
            onPick={answer}
            onStrike={strike}
            onZone={zone}
            onArrive={arrive}
          />
        </div>
      </div>

      <div className={css.console}>
        {done ? (
          <ArgollaSummary
            rounds={rounds}
            summary={summaryOf(rounds, state)}
            timed={canAnimate || state.steady > 0}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <ArgollaCard
            key={round.id}
            round={round}
            state={state}
            roundsTotal={rounds.length}
            optionRef={optionRef}
            strikeRef={strikeRef}
            actionRef={actionRef}
            onAnswer={answer}
            onAdvice={advise}
            onStrike={strike}
            onContinue={proceed}
            onNextRing={nextRing}
            onNextRound={advance}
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

GameArgollas.Init = ArgollaInit;

export { GameArgollas };
