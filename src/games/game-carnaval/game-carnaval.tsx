import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { CarnavalCard } from './carnaval-card';
import { CarnavalIcon } from './carnaval-icons';
import { CarnavalInit } from './carnaval-init';
import { CarnavalMat } from './carnaval-mat';
import { CarnavalScene } from './carnaval-scene';
import { CarnavalSummary } from './carnaval-summary';
import { FX_COLORS, i18n } from './lib/constant';
import {
  brush,
  canPaint,
  isGolden,
  nextWish,
  painted,
  PARTS,
  plain,
  pointsFor,
  rankOf,
  startTurn,
  strokesFor,
  summaryStats
} from './lib/parade';

import type {
  CarnavalQuestion,
  CarnavalResult,
  CarnavalSummary as Summary,
  ColorId,
  FocusTarget,
  PartId,
  State
} from './types/types';

import css from './game-carnaval.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la calle. */
const RESULT_MS = { final: 1600, wrong: 1200 };
/** Lo que tarda un brochazo. */
const BRUSH_MS = 1300;
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni pinta sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…]$/.test(text) ? text : `${text}.`);

const createState = (questions: CarnavalQuestion[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  paint: {},
  color: 'red',
  wish: nextWish('red', {}),
  turn: 0,
  tries: {},
  run: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  strokes: 0,
  wishes: 0,
  bestRun: 0,
  focus: null,
  notice
});

const summaryOf = (questions: CarnavalQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  strokes: state.strokes,
  wishes: state.wishes,
  bestRun: state.bestRun,
  rank: rankOf(state.firstTry, questions.length, state.wishes, state.strokes),
  paint: state.paint,
  ...summaryStats(state.paint)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: CarnavalQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que se den sus brochazos, para no tapar la carroza con un modal.
   */
  onResult?: (result: CarnavalResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al salir al desfile, con cómo quedó la carroza. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof CarnavalInit;
};

/**
 * El carnaval: cada acierto da brochazos para pintar la carroza.
 *
 * - Se elige un color y una pieza; la pintura avanza desde la brocha del pintor.
 * - El público pide un color: usarlo da puntos de más.
 * - Tres aciertos seguidos cargan la brocha de escarcha.
 * - Un error riega la pintura: descarta la respuesta.
 * - Al final, la carroza sale al desfile.
 */
const GameCarnaval: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const total = questions.length;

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
  const colorRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El brochazo que se está dando. */
  const brushing = useRef<number>();
  /** El último acierto de la partida, a la espera de sus brochazos. */
  const held = useRef<(() => void) | null>(null);

  const question = questions[state.at];

  // Si el juego se desmonta antes de entregar el último acierto, se entrega igual
  useEffect(
    () => () => {
      window.clearTimeout(brushing.current);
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
    const result: CarnavalResult = {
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
        stroke: null,
        crossed: [...now.crossed, option],
        focus: focusOn('continue'),
        notice: [t.wrong.title, t.wrong.back].map(sentence).join(' ')
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    const left = strokesFor(now.at, total);
    const golden = isGolden(run);
    const wish = nextWish(now.wish, now.paint);

    apply({
      ...counters,
      phase: 'paint',
      left,
      golden,
      wish,
      turnStrokes: [],
      last: { text: chosen.text, points },
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('color'),
      notice: [
        t.correct,
        plain(current.explanation ?? ''),
        t.paint.left(left),
        `${t.paint.wish} ${t.colors[wish]}`,
        golden ? t.paint.golden : ''
      ]
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  const pickColor = (color: ColorId) => {
    if (stateRef.current.phase === 'paint') apply({ color });
  };

  /** Termina el brochazo: si quedan, se sigue pintando. */
  const landed = () => {
    const now = stateRef.current;
    const { stroke } = now;

    if (now.phase !== 'brush' || !stroke) return;

    const told = [
      t.result.stroke(t.parts[stroke.part], t.colors[stroke.color]),
      stroke.points ? `+${stroke.points}` : ''
    ];

    if (now.left > 0) {
      const wish = nextWish(now.wish, now.paint);

      apply({
        phase: 'paint',
        wish,
        focus: focusOn('color'),
        notice: [
          ...told,
          t.paint.left(now.left),
          `${t.paint.wish} ${t.colors[wish]}`,
          painted(now.paint) === PARTS.length ? t.paint.retouch : ''
        ]
          .filter(Boolean)
          .map(sentence)
          .join(' ')
      });
      return;
    }

    apply({
      phase: 'result',
      focus: focusOn('next'),
      notice: [
        ...told,
        now.turnStrokes.some(({ wished }) => wished) ? t.result.applause : '',
        t.progress(painted(now.paint), PARTS.length)
      ]
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  const paintPart = (part: PartId) => {
    const now = stateRef.current;

    if (now.phase !== 'paint' || !canPaint(now.paint, part) || !ready()) return;

    flush();

    const { stroke, paint } = brush(now, part);

    apply({
      phase: 'brush',
      paint,
      stroke,
      turnStrokes: [...now.turnStrokes, stroke],
      left: now.left - 1,
      golden: false,
      score: now.score + stroke.points,
      strokes: now.strokes + 1,
      wishes: now.wishes + (stroke.wished ? 1 : 0),
      notice: t.paint.painting
    });

    // El temporizador se queda con este `landed`, que lee todo de `stateRef`
    if (canAnimate) brushing.current = window.setTimeout(landed, BRUSH_MS);
    else landed();
  };

  /** Tras regar la pintura: la misma pregunta, sin la respuesta descartada. */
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

  /** Pasa a la siguiente pregunta, al desfile o, después de verlo, al premio. */
  const advance = () => {
    const now = stateRef.current;

    if ((now.phase !== 'result' && now.phase !== 'parade') || !ready()) return;

    flush();

    if (now.phase === 'parade') {
      apply({
        phase: 'done',
        focus: focusOn('summary'),
        notice: t.summary.ranks[summaryOf(questions, now).rank]
      });
      return;
    }

    if (now.at === total - 1) {
      apply({ phase: 'parade', focus: focusOn('next'), notice: `${t.done} ${t.parade.text}` });
      onFinish?.(summaryOf(questions, stateRef.current));
      return;
    }

    const at = now.at + 1;

    apply({
      ...startTurn(questions[at]),
      // El pintor se queda donde terminó
      stroke: now.stroke,
      phase: 'ask',
      at,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(at)
    });
  };

  const restart = () => {
    window.clearTimeout(brushing.current);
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

  /** Los números (o las letras) responden, con el foco dentro del juego. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = stateRef.current;

    if (now.phase !== 'ask') return;

    const letter = 'abcd'.indexOf(event.key.toLowerCase());
    const slot = letter >= 0 ? letter : Number(event.key) - 1;

    if (!Number.isInteger(slot) || slot < 0 || slot >= now.options.length) return;

    event.preventDefault();
    answer(slot);
  };

  // Papelitos cuando el público aplaude y en el desfile
  useGSAP(
    () => {
      const fx = fxRef.current;
      const scene = rootRef.current?.querySelector('[data-scene]');
      const parade = state.phase === 'parade';
      const cheer = state.phase === 'result' && stateRef.current.turnStrokes.some(({ wished }) => wished);

      if (!(parade || cheer) || !canAnimate || !fx || !scene) return;

      (parade ? [0.1, 0.6, 1.1] : [0.05]).forEach((delay) => {
        gsap.delayedCall(delay, () => {
          const at = centerIn(scene.getBoundingClientRect(), fx.getBoundingClientRect());

          burst(fx, parade ? { x: at.x + gsap.utils.random(-160, 160), y: at.y - 40 } : at, {
            className: css.spark,
            colors: FX_COLORS,
            shapes: CONFETTI,
            count: parade ? 34 : 26,
            reach: [40, 180],
            gravity: 120
          });
        });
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
      const mat = root?.querySelector('[data-mat]');

      if (to === 'summary') {
        focusSpan(summaryRef.current, summaryRef.current?.closest('section'), summaryRef.current?.closest('section'));
      } else if (to === 'color') {
        // Se ven la carroza, los colores y las piezas
        focusSpan(colorRef.current, scene, mat);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        // Tras pintar basta con ver lo que quedó; lo aprendido queda debajo
        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'pieces', label: t.hud.pieces, icon: 'float' as const, value: `${painted(state.paint)}/${PARTS.length}` },
    { id: 'run', label: t.hud.run, icon: 'run' as const, value: state.run }
  ];

  return (
    <div ref={rootRef} className={`${css.carnaval} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <CarnavalIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <CarnavalScene
          key={state.game}
          phase={state.phase}
          paint={state.paint}
          stroke={state.stroke}
          turnStrokes={state.turnStrokes}
          color={state.color}
          onPick={paintPart}
        />

        <CarnavalMat
          phase={state.phase}
          paint={state.paint}
          color={state.color}
          wish={state.wish}
          golden={state.golden}
          left={state.left}
          painting={state.stroke?.part}
          colorRef={colorRef}
          onColor={pickColor}
          onPart={paintPart}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <CarnavalSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <CarnavalCard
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

GameCarnaval.Init = CarnavalInit;

export { GameCarnaval };
