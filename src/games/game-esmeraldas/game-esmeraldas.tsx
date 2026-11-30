import { useEffect, useReducer, useRef, useState } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { EsmeraldasBag } from './esmeraldas-bag';
import { EsmeraldasCard } from './esmeraldas-card';
import { EsmeraldasIcon } from './esmeraldas-icons';
import { EsmeraldasInit } from './esmeraldas-init';
import { EsmeraldasMine } from './esmeraldas-mine';
import { EsmeraldasSummary } from './esmeraldas-summary';
import { GEM_COLORS, i18n, ROCK_COLORS, SCORE } from './lib/constant';
import { buildWall, closedNear, dig, plain, pointsFor, rankOf, startTurn } from './lib/wall';

import type {
  EsmeraldasQuestion,
  EsmeraldasResult,
  EsmeraldasSummary as Summary,
  FocusTarget,
  State
} from './types/types';

import css from './game-esmeraldas.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
const PEBBLES = ['polygon(20% 0, 100% 30%, 70% 100%, 0 70%)', 'polygon(50% 0, 100% 100%, 0 80%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la mina. */
const RESULT_MS = { final: 1600, wrong: 1200 };
/** Lo que tarda el minero en llegar y picar. */
const HIT_MS = 1100;
/** Pausa (ms) tras cambiar de paso: un doble toque no responde sin haber leído. */
const GUARD_MS = 400;
/** Aciertos seguidos que dan el mazo. */
const MALLET_RUN = 3;
/** Dónde queda el cursor al empezar: hacia el centro de la pared. */
const START_CELL = 8;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…]$/.test(text) ? text : `${text}.`);

const createState = (questions: EsmeraldasQuestion[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  wall: buildWall(),
  walls: 1,
  cursor: START_CELL,
  strikes: 0,
  big: false,
  bag: [],
  turn: 0,
  tries: {},
  run: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  blows: 0,
  hits: 0,
  bestRun: 0,
  focus: null,
  notice
});

const summaryOf = (questions: EsmeraldasQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  gems: state.bag.length,
  bestRun: state.bestRun,
  rank: rankOf(state, questions.length)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante: no cambian mientras se juega. */
  questions: EsmeraldasQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que se rompa la roca, para no tapar la jugada con un modal.
   */
  onResult?: (result: EsmeraldasResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof EsmeraldasInit;
};

/**
 * La mina de esmeraldas: cada acierto da un golpe de pica en la roca que se elija.
 *
 * - Los destellos orientan: entre más fuerte el brillo, más probable la esmeralda (el cuarzo engaña).
 * - Al hallar una, la veta marca las rocas donde sigue; al final de la veta larga está la gota de aceite.
 * - Tres aciertos seguidos dan el mazo, que rompe también las rocas de al lado.
 * - Un error descarta la respuesta. Si se agotan las esmeraldas, se entra a una pared nueva.
 */
const GameEsmeraldas: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const [state, patch] = useReducer(
    (prev: State, next: Partial<State>) => ({ ...prev, ...next }),
    questions,
    (list) => createState(list)
  );
  const stateRef = useRef(state); // Los manejadores leen el estado de ahora, aunque lleguen dos toques seguidos
  stateRef.current = state;

  const [hover, setHover] = useState<number | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El golpe en camino. */
  const swing = useRef<number>();
  /** El último acierto de la partida, a la espera de su golpe. */
  const held = useRef<(() => void) | null>(null);

  const total = questions.length;
  const question = questions[state.at];

  // Si el juego se desmonta antes de entregar el último acierto, se entrega igual
  useEffect(
    () => () => {
      window.clearTimeout(swing.current);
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
    const run = ok ? now.run + 1 : 0;
    const earned = ok && run % MALLET_RUN === 0;
    const result: EsmeraldasResult = {
      result: ok,
      question: current.id,
      option: chosen.text,
      attempts: previous + 1,
      points
    };
    const counters = {
      tries: { ...now.tries, [current.id]: previous + 1 },
      run,
      attempts: now.attempts + 1,
      bestRun: Math.max(now.bestRun, run),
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
        notice: [t.wrong.title, t.wrong.back].map(sentence).join(' ')
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    const big = now.big || earned;

    setHover(null);
    apply({
      ...counters,
      phase: 'dig',
      big,
      cursor: closedNear(now.wall, now.cursor),
      last: { text: chosen.text, points },
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('dig'),
      notice: [
        t.correct,
        plain(current.explanation ?? ''),
        now.fresh ? t.dig.fresh : '',
        earned ? t.dig.earned : '',
        big ? t.dig.mallet : '',
        t.dig.title
      ]
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** La roca se rompe: se anota lo que había. */
  const land = () => {
    const now = stateRef.current;
    const { strike } = now;

    if (now.phase !== 'hit' || !strike) return;

    const { wall, haul } = dig(now.wall, strike.index, strike.big);

    apply({
      phase: 'result',
      wall,
      haul,
      big: false,
      bag: [...now.bag, ...haul.found],
      score: now.score + haul.points,
      blows: now.blows + 1,
      hits: now.hits + (haul.found.length ? 1 : 0),
      focus: focusOn('next'),
      notice: [
        t.result.title(haul),
        haul.found.length ? t.result.found(haul.found) : haul.quartz ? t.result.quartz : t.result.rock,
        haul.leads && !haul.cleared ? t.result.lead(haul.leads) : '',
        haul.cleared ? t.result.cleared(SCORE.cleared) : ''
      ]
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  const strikeAt = (index: number) => {
    const now = stateRef.current;

    if (now.phase !== 'dig' || !now.wall[index] || now.wall[index].open || !ready()) return;

    flush();

    const id = now.strikes + 1;

    setHover(null);
    apply({
      phase: 'hit',
      strike: { id, index, big: now.big },
      strikes: id,
      cursor: index,
      focus: focusOn('hit'),
      notice: t.dig.hitting
    });

    // El temporizador se queda con este `land`, que lee todo de `stateRef`
    if (canAnimate) swing.current = window.setTimeout(land, HIT_MS);
    else land();
  };

  const moveCursor = (index: number) => {
    // Mientras se pica, el minero no cambia de columna
    if (stateRef.current.phase !== 'hit' && stateRef.current.cursor !== index) apply({ cursor: index });
  };

  /** Tras un error: la misma pregunta, sin la respuesta descartada. */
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

  /** Pasa a la siguiente pregunta o sale de la mina. */
  const advance = () => {
    const now = stateRef.current;

    if (now.phase !== 'result' || !ready()) return;

    flush();

    if (now.at === total - 1) {
      apply({ phase: 'done', haul: null, strike: null, focus: focusOn('summary'), notice: t.summary.kicker });
      onFinish?.(summaryOf(questions, stateRef.current));
      return;
    }

    const at = now.at + 1;
    // Sin esmeraldas (o sin rocas) se entra a otra pared
    const fresh = !!now.haul?.cleared || now.wall.every((cell) => cell.open);

    apply({
      ...startTurn(questions[at]),
      ...(fresh && { wall: buildWall(), walls: now.walls + 1, cursor: START_CELL, fresh }),
      phase: 'ask',
      at,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: [fresh ? t.dig.fresh : '', questionNotice(at)].filter(Boolean).join(' ')
    });
  };

  const restart = () => {
    window.clearTimeout(swing.current);
    flush();
    held.current = null;
    onReset?.();

    const now = stateRef.current;

    apply({
      ...createState(questions),
      game: now.game + 1,
      turn: now.turn + 1,
      strikes: now.strikes,
      focus: focusOn('answer'),
      notice: `${t.live.restart} ${questionNotice(0)}`
    });
  };

  /** Los números (o las letras) responden, con el foco dentro del juego. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = stateRef.current;

    if (now.phase !== 'ask') return;

    const letter = 'abcd'.indexOf(event.key.toLowerCase());
    const option = letter >= 0 ? letter : Number(event.key) - 1;

    if (!Number.isInteger(option) || option < 0 || option >= now.options.length) return;

    event.preventDefault();
    answer(option);
  };

  // Piedritas al romper la roca, brillos si había esmeralda y confeti al salir
  useGSAP(
    () => {
      const fx = fxRef.current;
      const served = state.phase === 'done';
      const broke = state.phase === 'result';

      if (!(served || broke) || !canAnimate || !fx) return;

      const { strike, haul } = stateRef.current;
      const origin = rootRef.current?.querySelector(served ? '[data-scene]' : `[data-cell="${strike?.index}"]`);

      if (!origin) return;

      gsap.delayedCall(0.05, () => {
        const at = centerIn(origin.getBoundingClientRect(), fx.getBoundingClientRect());
        const gems = served || !!haul?.found.length;

        if (broke) {
          burst(fx, at, {
            className: css.spark,
            colors: ROCK_COLORS,
            shapes: PEBBLES,
            count: strike?.big ? 30 : 16,
            reach: [20, strike?.big ? 150 : 90],
            gravity: 190
          });
        }

        if (gems) {
          burst(fx, at, {
            className: css.spark,
            colors: GEM_COLORS,
            shapes: CONFETTI,
            count: served ? 46 : 22,
            reach: [30, served ? 190 : 120],
            gravity: 110
          });
        }
      });
    },
    { scope: rootRef, dependencies: [state.phase, canAnimate] }
  );

  // El foco acompaña a cada paso (no al montar)
  useEffect(() => {
    const to = state.focus?.to;

    if (!to) return;

    const frame = requestAnimationFrame(() => {
      const root = rootRef.current;
      const scene = root?.querySelector('[data-scene]');

      if (to === 'summary') {
        focusSpan(summaryRef.current, summaryRef.current?.closest('section'), summaryRef.current?.closest('section'));
      } else if (to === 'dig' || to === 'hit') {
        // Se ven la pared y el minero
        const cell = root?.querySelector<HTMLElement>(`[data-cell="${stateRef.current.cursor}"]`) ?? null;
        focusSpan(cell, scene, scene);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        // Tras picar basta con ver lo que salió; lo aprendido queda debajo
        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'gems', label: t.hud.gems, icon: 'gem' as const, value: state.bag.length },
    { id: 'run', label: t.hud.run, icon: 'streak' as const, value: state.run }
  ];

  return (
    <div ref={rootRef} className={`${css.esmeraldas} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <EsmeraldasIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <EsmeraldasMine
          key={`${state.game}-${state.walls}`}
          phase={state.phase}
          wall={state.wall}
          cursor={state.cursor}
          hover={hover}
          big={state.big}
          strike={state.strike}
          haul={state.haul}
          onCursor={moveCursor}
          onHover={setHover}
          onStrike={strikeAt}
        />

        <EsmeraldasBag bag={state.bag} />
      </div>

      <div className={css.console}>
        {done ? (
          <EsmeraldasSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <EsmeraldasCard
            question={question}
            state={state}
            hover={state.phase === 'dig' && hover !== null ? hover : null}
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

GameEsmeraldas.Init = EsmeraldasInit;

export { GameEsmeraldas };
