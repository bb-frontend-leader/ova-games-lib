import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { FX, i18n, mishapsOf, routeText } from './lib/constant';
import {
  bestOf,
  ISLANDS,
  isStreak,
  journeyOf,
  LETTERS,
  makeIslands,
  MAX_TUGS,
  plain,
  pointsFor,
  rankOf,
  sail,
  SCORE,
  startTurn
} from './lib/river';
import { RiverCard } from './river-card';
import { RiverDesk } from './river-desk';
import { RiverIcon } from './river-icons';
import { RiverInit } from './river-init';
import { RiverScene } from './river-scene';
import { RiverLog } from './river-summary';

import type { FocusTarget, RiverQuestion, RiverResult, RiverSummary, Side, State } from './types/types';

import css from './game-magdalena.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la escena. */
const RESULT_MS = { final: 1500, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde, zarpa ni salta sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?:…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

const emptyRoute = () => Array<Side | null>(ISLANDS).fill(null);

const createState = (questions: RiverQuestion[]): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  turn: 0,
  tries: {},
  streak: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  clear: false,
  tugs: 0,
  towed: false,
  islands: null,
  route: emptyRoute(),
  report: null,
  stops: [],
  focus: null,
  notice: ''
});

const summaryOf = (questions: RiverQuestion[], state: State): RiverSummary => {
  const delivered = state.stops.reduce((sum, stop) => sum + stop.delivered, 0);
  const cargo = state.stops.reduce((sum, stop) => sum + stop.best, 0);

  return {
    score: state.score,
    total: questions.length,
    firstTry: state.firstTry,
    attempts: state.attempts,
    delivered,
    cargo,
    perfect: state.stops.filter((stop) => stop.perfect).length,
    grounded: state.stops.reduce((sum, stop) => sum + stop.grounded, 0),
    rank: rankOf(state.firstTry, questions.length, delivered, cargo)
  };
};

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: RiverQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que el barco llegue al puerto, para no taparlo con un modal.
   */
  onResult?: (result: RiverResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar a la bitácora, con las cifras de la partida. */
  onFinish?: (summary: RiverSummary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof RiverInit;
};

/**
 * Por el río Magdalena: cada acierto abre un tramo con tres islas y se traza la ruta del vapor.
 *
 * - Acertar a la primera deja ver la profundidad de todos los brazos; si no, el agua turbia tapa dos.
 * - El barco necesita 1 m de agua y 1 m más por cada caja: si el brazo tiene menos, encalla y deja la carga.
 * - Algunos brazos tienen una caja en el muelle: se trata de llevar al puerto tantas como se pueda.
 * - Cada tres aciertos seguidos a la primera llega un remolcador que salva la carga al encallar.
 */
const GameMagdalena: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const total = questions.length;

  const [state, patch] = useReducer(
    (prev: State, next: Partial<State>) => ({ ...prev, ...next }),
    questions,
    createState
  );
  const stateRef = useRef(state); // Los manejadores leen el estado de ahora, aunque lleguen dos toques seguidos
  stateRef.current = state;

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  const pickedAt = useRef(0);
  /** El último acierto de la partida, a la espera de que el barco llegue. */
  const held = useRef<(() => void) | null>(null);

  const question = questions[state.at];
  const journey = journeyOf(state.at, total);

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
  }, [state.turn]);

  const ready = () => performance.now() - shownAt.current >= GUARD_MS;

  const focusOn = (to: FocusTarget) => ({ to, n: (stateRef.current.focus?.n ?? 0) + 1 });

  /** Guarda el cambio y lo deja a la vista de los siguientes manejadores sin esperar al nuevo render. */
  const apply = (next: Partial<State>) => {
    // La pausa empieza ya: otra activación puede llegar antes de que se redibuje
    if ('turn' in next) shownAt.current = performance.now();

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

  const answer = (option: number) => {
    const now = stateRef.current;
    const current = questions[now.at];
    const chosen = now.options[option];

    if (now.phase !== 'ask' || !chosen || now.crossed.includes(option) || !ready()) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente respuesta

    const ok = chosen.ok;
    const previous = now.tries[current.id] ?? 0;
    const first = ok && previous === 0;
    const streak = first ? now.streak + 1 : 0;
    const points = ok ? pointsFor(first) : 0;
    const reward = isStreak(streak);
    const bonus = reward ? SCORE.streak : 0;
    const towed = reward && now.tugs < MAX_TUGS;
    const result: RiverResult = {
      result: ok,
      question: current.id,
      option: chosen.text,
      attempts: previous + 1,
      points: points + bonus
    };
    const counters = {
      tries: { ...now.tries, [current.id]: previous + 1 },
      streak,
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
        notice: speak([t.wrong.title, t.wrong.text])
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    const kind = first ? 'clear' : 'murky';

    apply({
      ...counters,
      phase: 'right',
      clear: first,
      tugs: towed ? now.tugs + 1 : now.tugs,
      towed,
      islands: makeIslands(first),
      route: emptyRoute(),
      last: { text: chosen.text, points, bonus },
      score: now.score + points + bonus,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('next'),
      notice: speak([
        t.correct,
        bonus ? t.streak(bonus) : '',
        towed ? t.tug : '',
        plain(current.explanation ?? ''),
        t.right.title[kind],
        t.right.got[kind]
      ])
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** Tras un error, la misma pregunta sin esa respuesta. */
  const proceed = () => {
    const now = stateRef.current;

    if (now.phase !== 'wrong' || !ready()) return;

    flush();
    onReset?.();
    apply({
      phase: 'ask',
      slip: null,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(now.at)
    });
  };

  /** Pasa al timón, a la pregunta siguiente o a la bitácora. */
  const advance = () => {
    const now = stateRef.current;

    if ((now.phase !== 'right' && now.phase !== 'port') || !ready()) return;

    flush();

    if (now.phase === 'right') {
      apply({
        phase: 'plan',
        turn: now.turn + 1,
        focus: focusOn('map'),
        notice: speak([t.plan.title, t.plan.help, t.plan.rule, t.plan.keys])
      });
      return;
    }

    if (now.at === total - 1) {
      const summary = summaryOf(questions, now);

      release();
      apply({
        phase: 'done',
        turn: now.turn + 1,
        focus: focusOn('summary'),
        notice: speak([t.summary.ranks[summary.rank], t.summary.text(summary.delivered, summary.cargo)])
      });
      onFinish?.(summary);
      return;
    }

    const at = now.at + 1;
    const next = journeyOf(at, total);

    apply({
      ...startTurn(questions[at]),
      phase: 'ask',
      at,
      islands: null,
      route: emptyRoute(),
      report: null,
      towed: false,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: speak([questionNotice(at), t.scene.heading(next.port)])
    });
  };

  /** Escoge el brazo de una isla. */
  const pick = (island: number, side: Side) => {
    const now = stateRef.current;

    if (now.phase !== 'plan' || !ready() || now.route[island] === side) return;

    pickedAt.current = performance.now();
    apply({ route: now.route.map((value, i) => (i === island ? side : value)) });
  };

  /** Zarpa por la ruta trazada. */
  const depart = () => {
    const now = stateRef.current;

    if (now.phase !== 'plan' || !now.islands || !ready()) return;

    const missing = now.route.indexOf(null);

    if (missing >= 0) {
      apply({ notice: t.desk.pick(missing + 1) });
      return;
    }

    // Un toque en el brazo y enseguida en «Zarpar» sin querer no cuenta
    if (performance.now() - pickedAt.current < GUARD_MS) return;

    flush();

    const trip = sail(now.islands, now.route as Side[], now.tugs);
    const { best, routes } = bestOf(now.islands);
    const perfect = trip.delivered >= best && trip.grounded === 0;
    const points = trip.delivered * SCORE.box + (perfect ? SCORE.perfect : 0);

    apply({
      phase: 'sail',
      report: { ...trip, port: journeyOf(now.at, total).port, best, bestRoute: routes[0], perfect, points },
      turn: now.turn + 1,
      focus: focusOn('skip'),
      notice: speak([t.sail.title, routeText(t, now.route), t.sail.text])
    });
  };

  /** El barco llegó (o se saltó el recorrido): se cuenta cómo salió. */
  const arrive = () => {
    const now = stateRef.current;
    const report = now.report;

    if (now.phase !== 'sail' || !report) return;

    const stop = {
      voyage: journeyOf(now.at, total).voyage,
      port: report.port,
      delivered: report.delivered,
      best: report.best,
      grounded: report.grounded,
      perfect: report.perfect
    };

    apply({
      phase: 'port',
      tugs: now.tugs - report.used,
      score: now.score + report.points,
      stops: [...now.stops, stop],
      turn: now.turn + 1,
      focus: focusOn('next'),
      notice: speak([
        report.perfect ? t.report.full : t.report.arrived(report.port),
        t.report.delivered(report.delivered, report.best),
        ...(report.grounded ? mishapsOf(t, report) : [t.report.noGround]),
        report.perfect ? '' : t.report.best(routeText(t, report.bestRoute)),
        `+${report.points}`
      ])
    });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  const skip = () => {
    if (ready()) arrive();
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

  /** Los números (y las letras) responden. Las flechas, en el río, las atiende cada brazo. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;

    const { phase, options } = stateRef.current;

    if (phase !== 'ask') return;

    const letter = event.key.length === 1 ? LETTERS.indexOf(event.key.toLowerCase()) : -1;
    const choice = letter >= 0 ? letter : Number(event.key) - 1;

    if (!Number.isInteger(choice) || choice < 0 || choice >= options.length) return;

    event.preventDefault();
    answer(choice);
  };

  const done = state.phase === 'done';

  // Fiesta sobre el barco cuando entrega la carga completa
  const party = state.phase === 'port' && state.report?.perfect ? `${state.at}` : null;

  useGSAP(
    () => {
      const fx = fxRef.current;
      const target = rootRef.current?.querySelector('[data-boat]');

      if (!party || !canAnimate || !fx || !target) return;

      burst(fx, centerIn(target.getBoundingClientRect(), fx.getBoundingClientRect()), {
        className: css.spark,
        colors: FX.party,
        shapes: CONFETTI,
        count: 34,
        reach: [45, 150],
        gravity: 55
      });
    },
    { scope: rootRef, dependencies: [party, canAnimate] }
  );

  // El foco acompaña a cada paso (no al montar)
  useEffect(() => {
    const to = state.focus?.to;

    if (!to) return;

    const frame = requestAnimationFrame(() => {
      const root = rootRef.current;
      const scene = root?.querySelector('[data-scene]');
      const desk = root?.querySelector('[data-desk]');

      if (to === 'summary') {
        focusSpan(summaryRef.current, summaryRef.current?.closest('section'), summaryRef.current?.closest('section'));
      } else if (to === 'map') {
        // Se ven el río y el timón
        focusSpan(root?.querySelector<HTMLElement>('[data-arm="0-0"]') ?? null, scene, desk);
      } else if (to === 'skip') {
        focusSpan(skipRef.current, scene, desk);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const delivered = state.stops.reduce((sum, stop) => sum + stop.delivered, 0);
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    {
      id: 'cargo',
      label: t.hud.cargo,
      icon: 'box' as const,
      value: done ? `${delivered}/${state.stops.reduce((sum, stop) => sum + stop.best, 0)}` : delivered
    },
    { id: 'tugs', label: t.hud.tugs, icon: 'tug' as const, value: state.tugs }
  ];

  return (
    <div ref={rootRef} className={`${css.magdalena} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <RiverIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <RiverScene
          key={state.game}
          phase={state.phase}
          turn={state.turn}
          port={journey.port}
          islands={state.islands}
          route={state.route}
          report={state.report}
          onPick={pick}
          onDone={arrive}
        />

        <RiverDesk
          phase={state.phase}
          at={state.at}
          total={total}
          journey={journey}
          stops={state.stops}
          tugs={state.tugs}
          route={state.route}
          skipRef={skipRef}
          onDepart={depart}
          onSkip={skip}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <RiverLog
            questions={questions}
            summary={summaryOf(questions, state)}
            stops={state.stops}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <RiverCard
            question={question}
            state={state}
            total={total}
            answerRef={answerRef}
            actionRef={actionRef}
            onAnswer={answer}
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

GameMagdalena.Init = RiverInit;

export { GameMagdalena };
