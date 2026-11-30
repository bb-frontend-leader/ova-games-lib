import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { CocaCard } from './coca-card';
import { CocaIcon } from './coca-icons';
import { CocaInit } from './coca-init';
import { CocaMat } from './coca-mat';
import { CocaScene } from './coca-scene';
import { CocaSummary } from './coca-summary';
import { FX_COLORS, i18n } from './lib/constant';
import { flightMs } from './lib/geometry';
import {
  crossingAt,
  IDLE_MS,
  inZone,
  isSteady,
  oddsOf,
  plain,
  pointsFor,
  rankOf,
  startTurn,
  SWING,
  swingAt,
  throwOf,
  TRICKS
} from './lib/swing';

import type {
  CocaQuestion,
  CocaResult,
  CocaSummary as Summary,
  FocusTarget,
  Mode,
  State,
  TrickId
} from './types/types';

import css from './game-coca.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en el patio. */
const RESULT_MS = { final: 1600, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni lanza sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…]$/.test(text) ? text : `${text}.`);

const createState = (questions: CocaQuestion[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  mode: 'rhythm',
  trick: 'single',
  swingAt: 0,
  shot: null,
  steady: false,
  turn: 0,
  tries: {},
  run: 0,
  streak: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  throws: 0,
  catches: 0,
  worlds: 0,
  bestStreak: 0,
  focus: null,
  notice
});

const summaryOf = (questions: CocaQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  throws: state.throws,
  catches: state.catches,
  worlds: state.worlds,
  bestStreak: state.bestStreak,
  rank: rankOf(state.firstTry, questions.length, state.catches, state.throws)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: CocaQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que caiga la bola, para no taparla con un modal.
   */
  onResult?: (result: CocaResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al resultado, con las cifras de la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof CocaInit;
};

/**
 * La coca: cada acierto da un lanzamiento del balero.
 *
 * - Se elige la jugada: la más difícil da más puntos.
 * - Con ritmo, la bola se mece y se jala cuando pasa por la franja, una vez por cada golpe.
 * - Sin ritmo (o sin movimiento), la bola sale de una con la probabilidad que se ve.
 * - Encajar seguido suma puntos; tres respuestas seguidas dan pulso firme.
 * - Un error enreda la pita: descarta la respuesta.
 */
const GameCoca: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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
  const trickRef = useRef<HTMLButtonElement>(null);
  const pullRef = useRef<HTMLButtonElement>(null);
  const flyRef = useRef<HTMLParagraphElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** La espera en curso: la bola en el aire o el vaivén sin jalar. */
  const timer = useRef<number>();
  /** El paso por el centro en el que se dio el último golpe. */
  const crossing = useRef(-1);
  /** El último acierto de la partida, a la espera de que caiga la bola. */
  const held = useRef<(() => void) | null>(null);

  const question = questions[state.at];
  /** Sin movimiento no hay vaivén. */
  const mode: Mode = canAnimate ? state.mode : 'calm';

  // Si el juego se desmonta antes de entregar el último acierto, se entrega igual
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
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
    const result: CocaResult = {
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
      turn: now.turn + 1
    };
    const deliver = () => onResult?.(result);

    if (!ok) {
      apply({
        ...counters,
        phase: 'wrong',
        slip: option,
        shot: null,
        crossed: [...now.crossed, option],
        focus: focusOn('continue'),
        notice: [t.wrong.title, t.wrong.back].map(sentence).join(' ')
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    const steady = isSteady(run);

    apply({
      ...counters,
      phase: 'aim',
      beat: 0,
      shot: null,
      steady,
      last: { text: chosen.text, points },
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('trick'),
      notice: [t.correct, plain(current.explanation ?? ''), t.aim.title, steady ? t.aim.steady : '']
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** Cae la bola: ahora se sabe si encajó. */
  const landed = () => {
    const now = stateRef.current;
    const { shot } = now;

    if (now.phase !== 'flight' || !shot) return;

    const streak = shot.caught ? now.streak + 1 : 0;
    const name = t.tricks[shot.trick];

    apply({
      phase: 'result',
      steady: false,
      streak,
      score: now.score + shot.points,
      throws: now.throws + 1,
      catches: now.catches + (shot.caught ? 1 : 0),
      worlds: now.worlds + (shot.caught && shot.trick === 'world' ? 1 : 0),
      bestStreak: Math.max(now.bestStreak, streak),
      focus: focusOn('next'),
      notice: [
        shot.caught ? t.result.caught : shot.mode === 'rhythm' ? t.result.early : t.result.missed,
        shot.caught ? t.result.caughtText(name) : t.result.missedText(name),
        shot.points ? `+${shot.points}` : '',
        shot.bonus ? t.result.bonus(shot.bonus) : ''
      ]
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  /** La bola sale. */
  const launch = (shot: ReturnType<typeof throwOf>) => {
    window.clearTimeout(timer.current);
    apply({ phase: 'flight', shot, focus: focusOn('flight'), notice: t.flight.title });

    // El temporizador se queda con este `landed`, que lee todo de `stateRef`
    if (canAnimate) timer.current = window.setTimeout(landed, flightMs(shot));
    else landed();
  };

  /** Deja la bola quieta, sin castigo. */
  const stop = () => {
    const now = stateRef.current;

    if (now.phase !== 'swing') return;

    window.clearTimeout(timer.current);
    apply({ phase: 'aim', beat: 0, focus: focusOn('trick'), notice: t.aim.stopped });
  };

  /** Si nadie jala en un buen rato, la bola se queda quieta. */
  const wait = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(stop, IDLE_MS);
  };

  const pickMode = (next: Mode) => {
    if (stateRef.current.phase === 'aim') apply({ mode: next, notice: t.modeHelp[next] });
  };

  const pickTrick = (trick: TrickId) => {
    const now = stateRef.current;

    if (now.phase !== 'aim' || !ready()) return;

    flush();

    if (mode === 'rhythm') {
      crossing.current = -1;
      apply({
        phase: 'swing',
        trick,
        beat: 0,
        swingAt: performance.now(),
        focus: focusOn('pull'),
        notice: t.swing.start(TRICKS[trick].beats)
      });
      wait();
      return;
    }

    apply({ trick });
    launch(
      throwOf(stateRef.current, {
        mode: 'calm',
        caught: Math.random() < oddsOf(trick, now.steady),
        // Casi quieta: el signo solo decide hacia qué lado se va si falla
        angle: Math.random() < 0.5 ? -0.1 : 0.1
      })
    );
  };

  /** Un golpe de ritmo. */
  const pull = () => {
    const now = stateRef.current;

    if (now.phase !== 'swing' || !ready()) return;

    const ms = performance.now() - now.swingAt;
    const pass = crossingAt(ms);

    // Un solo golpe por cada paso de la bola
    if (pass === crossing.current) return;

    const position = swingAt(ms);
    const hit = inZone(position, now.steady);
    const left = TRICKS[now.trick].beats - now.beat - 1;

    if (hit && left > 0) {
      crossing.current = pass;
      apply({ beat: now.beat + 1, notice: t.swing.good(left) });
      wait();
      return;
    }

    launch(throwOf(now, { mode: 'rhythm', caught: hit, angle: position * SWING[now.beat] }));
  };

  // Si se detienen las animaciones en pleno vaivén, se vuelve a elegir la jugada
  useEffect(() => {
    if (!canAnimate) stop();
    // `stop` lee todo de `stateRef`: solo importa cuándo cambia el movimiento
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canAnimate]);

  /** Tras enredar la pita: la misma pregunta, sin la respuesta descartada. */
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

  /** Pasa a la siguiente pregunta o al resultado. */
  const advance = () => {
    const now = stateRef.current;

    if (now.phase !== 'result' || !ready()) return;

    flush();

    if (now.at === total - 1) {
      const summary = summaryOf(questions, now);

      apply({ phase: 'done', focus: focusOn('summary'), notice: t.summary.ranks[summary.rank] });
      onFinish?.(summary);
      return;
    }

    const at = now.at + 1;

    apply({
      ...startTurn(questions[at]),
      phase: 'ask',
      at,
      shot: null,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(at)
    });
  };

  const restart = () => {
    window.clearTimeout(timer.current);
    flush();
    held.current = null;
    onReset?.();

    const now = stateRef.current;

    apply({
      ...createState(questions),
      mode: now.mode,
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

  // Papelitos cuando la bola encaja
  useGSAP(
    () => {
      const fx = fxRef.current;
      const scene = rootRef.current?.querySelector('[data-scene]');
      const { shot, phase } = stateRef.current;

      if (phase !== 'result' || !shot?.caught || !canAnimate || !fx || !scene) return;

      const world = shot.trick === 'world';

      (world ? [0, 0.35, 0.7] : [0]).forEach((delay) => {
        gsap.delayedCall(delay, () => {
          const at = centerIn(scene.getBoundingClientRect(), fx.getBoundingClientRect());

          burst(fx, world ? { x: at.x + gsap.utils.random(-120, 120), y: at.y - 40 } : { x: at.x, y: at.y - 40 }, {
            className: css.spark,
            colors: FX_COLORS,
            shapes: CONFETTI,
            count: world ? 30 : 22,
            reach: [40, 170],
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
      } else if (to === 'trick' || to === 'pull' || to === 'flight') {
        // Se ven el patio y lo que hay para lanzar
        focusSpan((to === 'trick' ? trickRef : to === 'pull' ? pullRef : flyRef).current, scene, mat);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        // Tras lanzar basta con ver lo que pasó; lo aprendido queda debajo
        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'catches', label: t.hud.catches, icon: 'cup' as const, value: state.catches },
    { id: 'streak', label: t.hud.streak, icon: 'run' as const, value: state.streak }
  ];

  return (
    <div ref={rootRef} className={`${css.coca} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <CocaIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <CocaScene
          key={state.game}
          phase={state.phase}
          shot={state.shot}
          beat={state.beat}
          since={state.swingAt}
          steady={state.steady}
          catches={state.catches}
        />

        <CocaMat
          phase={state.phase}
          mode={mode}
          canSwing={canAnimate}
          trick={state.trick}
          beat={state.beat}
          steady={state.steady}
          streak={state.streak}
          catches={state.catches}
          throws={state.throws}
          trickRef={trickRef}
          pullRef={pullRef}
          flyRef={flyRef}
          onMode={pickMode}
          onTrick={pickTrick}
          onPull={pull}
          onStop={stop}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <CocaSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <CocaCard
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

GameCoca.Init = CocaInit;

export { GameCoca };
