import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { FX_COLORS, i18n } from './lib/constant';
import { MAX_FIRE, offerFor, plain, pointsFor, rankOf, serve, stageOf, START_FIRE, startTurn } from './lib/kitchen';
import { SancochoCard } from './sancocho-card';
import { SancochoIcon } from './sancocho-icons';
import { SancochoInit } from './sancocho-init';
import { SancochoMat } from './sancocho-mat';
import { SancochoScene } from './sancocho-scene';
import { SancochoSummary } from './sancocho-summary';

import type { FocusTarget, SancochoQuestion, SancochoResult, SancochoSummary as Summary, State } from './types/types';

import css from './game-sancocho.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en el fogón. */
const RESULT_MS = { final: 1600, wrong: 1200 };
/** Lo que dura el vuelo del ingrediente. */
const TOSS_MS = 1300;
/** Pausa (ms) tras cambiar de paso: un doble toque no responde sin haber leído. */
const GUARD_MS = 400;
/** Aciertos seguidos que avivan el fuego. */
const FAN_RUN = 2;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…]$/.test(text) ? text : `${text}.`);

const createState = (questions: SancochoQuestion[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  fire: START_FIRE,
  pot: [],
  tosses: 0,
  turn: 0,
  tries: {},
  run: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  onPoint: 0,
  heat: 0,
  bestRun: 0,
  focus: null,
  notice
});

const summaryOf = (questions: SancochoQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  onPoint: state.onPoint,
  bestRun: state.bestRun,
  rank: rankOf(state, questions.length)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante: no cambian mientras se juega. */
  questions: SancochoQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que caiga su ingrediente, para no tapar la jugada con un modal.
   */
  onResult?: (result: SancochoResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof SancochoInit;
};

/**
 * El sancocho de río: cada acierto echa un ingrediente a la olla.
 *
 * - Se elige entre tres: primero va lo que más demora y al final lo que se cocina rápido.
 * - Con el fuego vivo cada ingrediente da más puntos.
 * - Un error baja el fuego y la respuesta queda descartada; dos aciertos seguidos lo avivan.
 * - Al final se sirve el plato y la sazón da la medalla.
 */
const GameSancocho: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const ingredientRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El ingrediente que va en el aire. */
  const flight = useRef<number>();
  /** El último acierto de la partida, a la espera de su ingrediente. */
  const held = useRef<(() => void) | null>(null);

  const total = questions.length;
  const question = questions[state.at];

  // Si el juego se desmonta antes de entregar el último acierto, se entrega igual
  useEffect(
    () => () => {
      window.clearTimeout(flight.current);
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
    const fanned = ok && run % FAN_RUN === 0 && now.fire < MAX_FIRE;
    const fire = ok ? now.fire + (fanned ? 1 : 0) : Math.max(1, now.fire - 1);
    const result: SancochoResult = {
      result: ok,
      question: current.id,
      option: chosen.text,
      attempts: previous + 1,
      points
    };
    const counters = {
      tries: { ...now.tries, [current.id]: previous + 1 },
      run,
      fire,
      fireMoved: fire !== now.fire,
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
        notice: [fire === now.fire ? t.wrong.low : t.wrong.title, t.wrong.back].map(sentence).join(' ')
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    apply({
      ...counters,
      phase: 'pick',
      offer: offerFor(now.pot),
      last: { text: chosen.text, points },
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('pick'),
      notice: [
        t.correct,
        plain(current.explanation ?? ''),
        fanned ? t.pick.fanned : '',
        t.pick.title,
        t.pick.stage[stageOf(now.at, total)]
      ]
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** El ingrediente cae en la olla: se anota. */
  const land = () => {
    const now = stateRef.current;
    const { toss } = now;

    if (now.phase !== 'toss' || !toss) return;

    const serving = serve(toss.ingredient, stageOf(now.at, total), now.fire);

    apply({
      phase: 'result',
      serving,
      pot: [...now.pot, toss.ingredient],
      onPoint: now.onPoint + (serving.timing === 'point' ? 1 : 0),
      heat: now.heat + now.fire,
      score: now.score + serving.firePoints + serving.bonus,
      focus: focusOn('next'),
      notice: [
        t.result.banner[serving.timing],
        t.result.text[serving.timing](t.ingredients[serving.ingredient].the),
        t.result.fire(t.fire[now.fire], serving.firePoints),
        serving.bonus ? t.result.bonus(serving.bonus) : ''
      ]
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  const pick = (slot: number) => {
    const now = stateRef.current;
    const ingredient = now.offer[slot];

    if (now.phase !== 'pick' || !ingredient || !ready()) return;

    flush();

    const id = now.tosses + 1;

    apply({
      phase: 'toss',
      toss: { id, ingredient, slot },
      tosses: id,
      focus: focusOn('toss'),
      notice: t.pick.tossing
    });

    // El temporizador se queda con este `land`, que lee todo de `stateRef`
    if (canAnimate) flight.current = window.setTimeout(land, TOSS_MS);
    else land();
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

  /** Pasa a la siguiente pregunta o sirve el plato. */
  const advance = () => {
    const now = stateRef.current;

    if (now.phase !== 'result' || !ready()) return;

    flush();

    if (now.at === total - 1) {
      apply({ phase: 'done', serving: null, toss: null, focus: focusOn('summary'), notice: t.summary.kicker });
      onFinish?.(summaryOf(questions, stateRef.current));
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

  const restart = () => {
    window.clearTimeout(flight.current);
    flush();
    held.current = null;
    onReset?.();

    const now = stateRef.current;

    apply({
      ...createState(questions),
      game: now.game + 1,
      turn: now.turn + 1,
      tosses: now.tosses,
      focus: focusOn('answer'),
      notice: `${t.live.restart} ${questionNotice(0)}`
    });
  };

  /** Los números (o las letras) responden y eligen el ingrediente, con el foco dentro del juego. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = stateRef.current;
    const letter = now.phase === 'ask' ? 'abcd'.indexOf(event.key.toLowerCase()) : -1;
    const slot = letter >= 0 ? letter : Number(event.key) - 1;
    const options = now.phase === 'ask' ? now.options.length : now.phase === 'pick' ? now.offer.length : 0;

    if (!Number.isInteger(slot) || slot < 0 || slot >= options) return;

    event.preventDefault();

    if (now.phase === 'ask') answer(slot);
    else pick(slot);
  };

  // Confeti cuando el ingrediente entra en su momento y al servir
  useGSAP(
    () => {
      const fx = fxRef.current;
      const broth = rootRef.current?.querySelector('[data-broth]');
      const served = state.phase === 'done';
      const onTime = state.phase === 'result' && stateRef.current.serving?.timing === 'point';

      if (!(served || onTime) || !canAnimate || !fx || !broth) return;

      gsap.delayedCall(0.05, () => {
        burst(fx, centerIn(broth.getBoundingClientRect(), fx.getBoundingClientRect()), {
          className: css.spark,
          colors: FX_COLORS,
          shapes: CONFETTI,
          count: served ? 46 : 26,
          reach: [30, served ? 190 : 130],
          gravity: 120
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
      const stage = root?.querySelector('[data-scene]');
      const mat = root?.querySelector('[data-mat]');

      if (to === 'summary') {
        focusSpan(summaryRef.current, summaryRef.current?.closest('section'), summaryRef.current?.closest('section'));
      } else if (to === 'pick') {
        // Se ven la olla y la hoja con los ingredientes
        focusSpan(ingredientRef.current, stage, mat);
      } else if (to === 'toss') {
        // El vuelo se tiene que ver completo (el foco se queda en el ingrediente)
        focusSpan(document.activeElement as HTMLElement, stage, stage);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        // Tras echar algo basta con ver cómo cayó; lo aprendido queda debajo
        focusSpan(target, stage, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'fire', label: t.hud.fire, icon: 'flame' as const, value: t.fire[state.fire] },
    { id: 'run', label: t.hud.run, icon: 'streak' as const, value: state.run }
  ];

  return (
    <div ref={rootRef} className={`${css.sancocho} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <SancochoIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <SancochoScene
          key={state.game}
          phase={state.phase}
          fire={state.fire}
          pot={state.pot}
          toss={state.toss}
          serving={state.serving}
        />

        <SancochoMat
          phase={state.phase}
          offer={state.offer}
          pot={state.pot}
          toss={state.toss}
          firstRef={ingredientRef}
          onPick={pick}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <SancochoSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <SancochoCard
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

GameSancocho.Init = SancochoInit;

export { GameSancocho };
