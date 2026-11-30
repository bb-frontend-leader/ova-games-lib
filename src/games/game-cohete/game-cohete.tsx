import { useEffect, useReducer, useRef, useState } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { CoheteCard } from './cohete-card';
import { CoheteIcon } from './cohete-icons';
import { CoheteInit } from './cohete-init';
import { CoheteMat } from './cohete-mat';
import { CoheteScene } from './cohete-scene';
import { CoheteSummary } from './cohete-summary';
import { FX_COLORS, i18n } from './lib/constant';
import {
  bestReach,
  DESTINATION_POINTS,
  destinationOf,
  furthestOf,
  isStreak,
  LAUNCHES,
  plain,
  pointsFor,
  rankOf,
  ratioOf,
  SCORE,
  startTurn,
  statsOf,
  zoneOf
} from './lib/rocket';

import type {
  CoheteQuestion,
  CoheteResult,
  CoheteSummary as Summary,
  Destination,
  Flight,
  FocusTarget,
  Kind,
  State
} from './types/types';

import css from './game-cohete.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la escena. */
const RESULT_MS = { final: 1500, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni instala sin haber mirado. */
const GUARD_MS = 400;
/** Lo que tarda la pieza en bajar de la grúa (s). */
const LANDING_S = 0.7;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

const createState = (questions: CoheteQuestion[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  parts: [],
  booster: false,
  turn: 0,
  tries: {},
  run: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  fuel: 0,
  launches: 0,
  flight: null,
  best: 0,
  focus: null,
  notice
});

const summaryOf = (questions: CoheteQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  destination: state.best,
  launches: state.launches,
  engines: 1 + state.parts.filter((part) => part.kind === 'engine').length,
  tanks: 1 + state.parts.filter((part) => part.kind === 'tank').length,
  fuel: state.flight?.fuel ?? 0,
  rank: rankOf(state.firstTry, questions.length, state.best)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: CoheteQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que termine el primer lanzamiento, para no taparlo con un modal.
   */
  onResult?: (result: CoheteResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al informe, con las cifras de la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof CoheteInit;
};

/**
 * El cohete: cada acierto da una pieza.
 *
 * - Se elige si es un motor (empuja) o un tanque (lleva combustible). A la primera es nueva; con reintento, reparada.
 * - Un medidor muestra el empuje frente al peso: para llegar lejos hace falta equilibrar las dos piezas. Tres
 *   respuestas seguidas a la primera traen dos propulsores laterales.
 * - Un error hace que la pieza se rechace: descarta la respuesta.
 * - Al final se carga el combustible y se lanza (tres intentos): nubes, espacio, Estación Espacial, GPS o la Luna.
 */
const GameCohete: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const total = questions.length;
  const [best] = useState(() => bestReach(total));

  const [state, patch] = useReducer(
    (prev: State, next: Partial<State>) => ({ ...prev, ...next }),
    questions,
    (list) => createState(list)
  );
  const stateRef = useRef(state); // Los manejadores leen el estado de ahora, aunque lleguen dos toques seguidos
  stateRef.current = state;

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const partRef = useRef<HTMLButtonElement>(null);
  const fuelRef = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El último acierto de la partida, a la espera del lanzamiento. */
  const held = useRef<(() => void) | null>(null);

  const question = questions[state.at];

  // Si el juego se desmonta antes de entregar el último acierto, se entrega igual
  useEffect(
    () => () => {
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

  const questionNotice = (at: number) => t.live.question(at + 1, plain(questions[at].question));
  const number = (value: number) => value.toLocaleString(t.locale);

  const answer = (option: number) => {
    const now = stateRef.current;
    const current = questions[now.at];
    const chosen = now.options[option];

    if (now.phase !== 'ask' || !chosen || now.crossed.includes(option) || !ready()) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente respuesta

    const ok = chosen.ok;
    const previous = now.tries[current.id] ?? 0;
    const first = ok && previous === 0;
    const points = ok ? pointsFor(first) : 0;
    const result: CoheteResult = {
      result: ok,
      question: current.id,
      option: chosen.text,
      attempts: previous + 1,
      points
    };
    const counters = {
      tries: { ...now.tries, [current.id]: previous + 1 },
      run: first ? now.run + 1 : 0,
      attempts: now.attempts + 1,
      turn: now.turn + 1
    };
    const deliver = () => onResult?.(result);

    if (!ok) {
      apply({
        ...counters,
        phase: 'wrong',
        slip: option,
        crossed: [...now.crossed, option],
        focus: focusOn('continue'),
        notice: speak([t.wrong.title, t.wrong.back])
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    apply({
      ...counters,
      phase: 'fit',
      last: { text: chosen.text, points },
      placed: null,
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('part'),
      notice: speak([
        t.correct,
        plain(current.explanation ?? ''),
        t.fit.announce(t.qualities[first ? 'fine' : 'retry'])
      ])
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** La pieza baja de la grúa al cohete. */
  const choose = (kind: Kind) => {
    const now = stateRef.current;

    if (now.phase !== 'fit' || !ready()) return;

    flush();

    // Nueva si esta pregunta se acertó al primer intento
    const fine = now.tries[questions[now.at].id] === 1;
    const streak = isStreak(now.run);
    const boosted = streak && !now.booster;
    const bonus = streak && now.booster ? SCORE.streak : 0;
    const parts = [...now.parts, { kind, fine }];
    const booster = now.booster || boosted;
    const stats = statsOf(parts, booster, total);

    apply({
      phase: 'result',
      parts,
      booster,
      placed: { kind, fine, boosted, bonus, points: bonus },
      score: now.score + bonus,
      focus: focusOn('next'),
      notice: speak([
        t.result[kind],
        t.result.numbers(number(stats.thrust), number(stats.capacity)),
        boosted ? t.result.booster : '',
        bonus ? t.result.bonus(bonus) : ''
      ])
    });
  };

  /** Tras el rechazo: la misma pregunta, sin la respuesta descartada. */
  const proceed = () => {
    if (stateRef.current.phase !== 'wrong' || !ready()) return;

    flush();
    onReset?.();

    const now = stateRef.current;

    apply({
      phase: 'ask',
      slip: null,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(now.at)
    });
  };

  /** Pasa a la siguiente pregunta, a la carga de combustible o al informe. */
  const advance = () => {
    const now = stateRef.current;

    if ((now.phase !== 'result' && now.phase !== 'landed') || !ready()) return;

    flush();

    if (now.phase === 'landed') {
      const summary = summaryOf(questions, now);

      release();
      apply({ phase: 'done', focus: focusOn('summary'), notice: t.summary.ranks[summary.rank] });
      onFinish?.(summary);
      return;
    }

    if (now.at === total - 1) {
      apply({ phase: 'fuel', placed: null, turn: now.turn + 1, focus: focusOn('fuel'), notice: t.fuel.announce });
      return;
    }

    const at = now.at + 1;

    apply({
      ...startTurn(questions[at]),
      phase: 'ask',
      at,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(at)
    });
  };

  const load = (fuel: number) => {
    const now = stateRef.current;

    if (now.phase !== 'fuel') return;

    const { capacity } = statsOf(now.parts, now.booster, total);

    // El aviso de que no se levantó se quita al cambiar la carga
    apply({ fuel: Math.max(0, Math.min(capacity, Math.round(fuel))), flight: null });
  };

  /** El vuelo (o el intento) terminó de verse. */
  const arrive = () => {
    const now = stateRef.current;
    const { flight } = now;

    if (now.phase !== 'flight' || !flight) return;

    if (!flight.lifted) {
      const stats = statsOf(now.parts, now.booster, total);

      apply({
        phase: 'fuel',
        turn: now.turn + 1,
        focus: focusOn('fuel'),
        notice: speak([t.fuel.grounded, t.fuel.groundedText(number(stats.dry + flight.fuel), number(stats.thrust))])
      });
      return;
    }

    const reached = Math.max(now.best, flight.destination) as Destination;

    apply({
      phase: 'landed',
      launches: now.launches + 1,
      best: reached,
      score: now.score + flight.points,
      turn: now.turn + 1,
      focus: focusOn('next'),
      notice: speak([t.destinations[flight.destination].to, flight.points ? t.landed.points(flight.points) : ''])
    });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  const launch = () => {
    const now = stateRef.current;

    if (now.phase !== 'fuel' || !now.fuel || now.launches >= LAUNCHES || !ready()) return;

    flush();

    const stats = statsOf(now.parts, now.booster, total);
    const zone = zoneOf(ratioOf(stats, now.fuel));
    const lifted = zone !== 'none';
    const destination = destinationOf(stats, now.fuel, best);
    const flight: Flight = {
      fuel: now.fuel,
      lifted,
      zone,
      destination,
      points: Math.max(0, DESTINATION_POINTS[destination] - DESTINATION_POINTS[now.best]),
      further: furthestOf(stats, best) > destination
    };

    apply({ phase: 'flight', flight, notice: t.fuel.launching });
    // Sin movimiento se salta al final
    if (!canAnimate) arrive();
  };

  const adjust = () => {
    const now = stateRef.current;

    if (now.phase !== 'landed' || now.launches >= LAUNCHES || !ready()) return;

    flush();
    apply({
      phase: 'fuel',
      flight: null,
      turn: now.turn + 1,
      focus: focusOn('fuel'),
      notice: t.fuel.attempts(LAUNCHES - now.launches)
    });
  };

  const restart = () => {
    flush();
    held.current = null;
    onReset?.();

    const now = stateRef.current;

    apply({
      ...createState(questions),
      game: now.game + 1,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: `${t.live.restart} ${questionNotice(0)}`
    });
  };

  /** Los números (y las letras) responden con el foco dentro del juego. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const { phase, options } = stateRef.current;

    if (phase !== 'ask') return;

    const letter = 'abcd'.indexOf(event.key.toLowerCase());
    const choice = letter >= 0 ? letter : Number(event.key) - 1;

    if (!Number.isInteger(choice) || choice < 0 || choice >= options.length) return;

    event.preventDefault();
    answer(choice);
  };

  // Chispas donde la pieza queda atornillada
  useGSAP(
    () => {
      const fx = fxRef.current;
      const root = rootRef.current;
      const { placed, phase, parts } = stateRef.current;

      if (phase !== 'result' || !placed || !canAnimate || !fx || !root) return;

      gsap.delayedCall(LANDING_S, () => {
        const piece = root.querySelector(
          `[data-scene] [data-${placed.kind === 'tank' ? 'tank' : 'nozzle'}="${parts.length - 1}"]`
        );

        if (!piece) return;

        burst(fx, centerIn(piece.getBoundingClientRect(), fx.getBoundingClientRect()), {
          className: css.spark,
          colors: FX_COLORS,
          count: placed.boosted ? 30 : 14,
          reach: placed.boosted ? [40, 140] : [25, 70],
          size: [4, 8],
          gravity: 50
        });
      });
    },
    { scope: rootRef, dependencies: [state.phase, canAnimate], revertOnUpdate: true }
  );

  // Fiesta al llegar a la Luna
  const onMoon = state.phase === 'landed' && state.flight?.destination === 5;

  useGSAP(
    () => {
      const fx = fxRef.current;
      const scene = rootRef.current?.querySelector('[data-scene]');

      if (!onMoon || !canAnimate || !fx || !scene) return;

      burst(fx, centerIn(scene.getBoundingClientRect(), fx.getBoundingClientRect()), {
        className: css.spark,
        colors: FX_COLORS,
        shapes: CONFETTI,
        count: 48,
        reach: [60, 240],
        gravity: 120
      });
    },
    { scope: rootRef, dependencies: [onMoon, canAnimate] }
  );

  // El foco acompaña a cada paso (no al montar)
  useEffect(() => {
    const to = state.focus?.to;

    if (!to) return;

    const frame = requestAnimationFrame(() => {
      const root = rootRef.current;
      const scene = root?.querySelector('[data-scene]');
      const mat = root?.querySelector('[data-mat]');

      if (to === 'summary') {
        focusSpan(summaryRef.current, summaryRef.current?.closest('section'), summaryRef.current?.closest('section'));
      } else if (to === 'part' || to === 'fuel') {
        // Se ven la escena y lo que hay debajo
        focusSpan((to === 'part' ? partRef : fuelRef).current, scene, mat);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const stats = statsOf(state.parts, state.booster, total);
  /** Si la pieza en juego es nueva: antes de responder, mientras no haya fallos; al elegirla, si salió a la primera. */
  const tried = state.tries[question.id] ?? 0;
  const fine = state.phase === 'fit' ? tried === 1 : tried === 0;
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'thrust', label: t.hud.thrust, icon: 'thrust' as const, value: t.tons(number(stats.thrust)) },
    {
      id: 'fuel',
      label: t.hud.fuel,
      icon: 'fuel' as const,
      value: `${number(state.fuel)}/${t.tons(number(stats.capacity))}`
    }
  ];

  return (
    <div ref={rootRef} className={`${css.cohete} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <CoheteIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <CoheteScene
          key={state.game}
          phase={state.phase}
          turn={state.turn}
          total={total}
          parts={state.parts}
          booster={state.booster}
          placed={state.placed}
          fuel={state.fuel}
          flight={state.flight}
          fine={fine}
          onFlown={arrive}
        />

        <CoheteMat
          phase={state.phase}
          stats={stats}
          total={total}
          fine={fine}
          fuel={state.fuel}
          partRef={partRef}
          fuelRef={fuelRef}
          onChoose={choose}
          onFuel={load}
          onLaunch={launch}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <CoheteSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            parts={state.parts}
            booster={state.booster}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <CoheteCard
            question={question}
            state={state}
            total={total}
            answerRef={answerRef}
            actionRef={actionRef}
            onAnswer={answer}
            onContinue={proceed}
            onNext={advance}
            onAdjust={adjust}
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

GameCohete.Init = CoheteInit;

export { GameCohete };
