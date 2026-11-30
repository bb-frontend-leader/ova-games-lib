import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { EngranajesCard } from './engranajes-card';
import { GearIcon } from './engranajes-icons';
import { EngranajesInit } from './engranajes-init';
import { EngranajesMat } from './engranajes-mat';
import type { GearKind } from './engranajes-pieces';
import { EngranajesScene } from './engranajes-scene';
import { EngranajesSummary } from './engranajes-summary';
import { FX_COLORS, i18n } from './lib/constant';
import {
  buildMachines,
  fitOf,
  isStreak,
  outputSpin,
  placeOf,
  plain,
  pointsFor,
  rankOf,
  SCORE,
  startTurn
} from './lib/gears';

import type {
  EngranajesQuestion,
  EngranajesResult,
  EngranajesSummary as Summary,
  FocusTarget,
  Phase,
  Spin,
  State
} from './types/types';

import css from './game-engranajes.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la escena. */
const RESULT_MS = { final: 1500, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni instala sin haber mirado. */
const GUARD_MS = 400;
/** Lo que tarda el engranaje en llegar a su perno (s). */
const LANDING_S = 0.55;
/** Las fases en las que el engranaje de la pregunta actual ya está puesto. */
const MOUNTED: Phase[] = ['placed', 'predict', 'run', 'ran', 'done'];

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

const createState = (questions: EngranajesQuestion[]): State => ({
  phase: 'ask',
  game: 0,
  machines: buildMachines(questions.length),
  at: 0,
  ...startTurn(questions[0]),
  brass: [],
  turn: 0,
  tries: {},
  run: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  exact: 0,
  guessed: 0,
  built: 0,
  focus: null,
  notice: ''
});

const summaryOf = (questions: EngranajesQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  machines: state.built,
  exact: state.exact,
  guessed: state.guessed,
  brass: state.brass.filter(Boolean).length,
  rank: rankOf(state.firstTry, state.exact, state.guessed, questions.length, state.machines.length)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: EngranajesQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que la última máquina arranque, para no taparla con un modal.
   */
  onResult?: (result: EngranajesResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al informe, con las cifras de la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof EngranajesInit;
};

/**
 * Los engranajes: cada acierto da un engranaje.
 *
 * - Hay que escoger el tamaño que encaja entre dos ejes: si es grande se atasca, si es pequeño no alcanza. A la
 *   primera es de bronce; con reintento, de hierro.
 * - Un error saca un engranaje oxidado: descarta la respuesta.
 * - Cada máquina lleva hasta tres engranajes. Con la cadena completa se predice hacia dónde girará y se enciende:
 *   despulpadora, trapiche, molino, reloj o carrusel.
 */
const GameEngranajes: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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
  const gearRef = useRef<HTMLButtonElement>(null);
  const spinRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El último acierto de la partida, a la espera de la última máquina. */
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

  const answer = (option: number) => {
    const now = stateRef.current;
    const current = questions[now.at];
    const chosen = now.options[option];

    if (now.phase !== 'ask' || !chosen || now.crossed.includes(option) || !ready()) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente respuesta

    const ok = chosen.ok;
    const previous = now.tries[current.id] ?? 0;
    const first = ok && previous === 0;
    const run = first ? now.run + 1 : 0;
    const points = ok ? pointsFor(first) : 0;
    const bonus = isStreak(run) ? SCORE.streak : 0;
    const result: EngranajesResult = {
      result: ok,
      question: current.id,
      option: chosen.text,
      attempts: previous + 1,
      points: points + bonus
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
        crossed: [...now.crossed, option],
        focus: focusOn('continue'),
        notice: speak([t.wrong.title, t.wrong.back])
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    const brass = [...now.brass];

    brass[now.at] = first;

    apply({
      ...counters,
      phase: 'fit',
      brass,
      last: { text: chosen.text, points, bonus },
      score: now.score + points + bonus,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('gear'),
      notice: speak([
        t.correct,
        bonus ? t.streak(bonus) : '',
        plain(current.explanation ?? ''),
        t.fit.announce(t.qualities[first ? 'brass' : 'iron'])
      ])
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** Pone en el perno un engranaje de la bandeja. */
  const choose = (cm: number) => {
    const now = stateRef.current;

    if (now.phase !== 'fit' || now.tried.includes(cm) || !ready()) return;

    flush();

    const { index, slot } = placeOf(now.machines, now.at);
    const right = now.machines[index].radii[slot + 1];
    const fit = fitOf(cm, right);

    if (fit !== 'ok') {
      apply({
        misfit: cm,
        tried: [...now.tried, cm],
        turn: now.turn + 1,
        focus: focusOn('gear'),
        notice: speak([t.fit.misfit[fit].title, t.fit.misfit[fit].text(Math.abs(cm - right))])
      });
      return;
    }

    const exact = !now.tried.length;
    const points = exact ? SCORE.exact : 0;
    const gears = now.machines[index].trays.length;

    apply({
      phase: 'placed',
      misfit: null,
      placed: { exact, points },
      exact: now.exact + (exact ? 1 : 0),
      score: now.score + points,
      turn: now.turn + 1,
      focus: focusOn('next'),
      notice: speak([
        t.placed.title,
        exact ? t.placed.exact : '',
        slot === gears - 1 ? t.placed.full : t.placed.chain(slot + 1, gears)
      ])
    });
  };

  /** Tras el engranaje oxidado: la misma pregunta, sin la respuesta descartada. */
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

  /** Pasa a la siguiente pregunta, a probar la máquina o al informe. */
  const advance = () => {
    const now = stateRef.current;

    if ((now.phase !== 'placed' && now.phase !== 'ran') || !ready()) return;

    flush();

    const { index, slot } = placeOf(now.machines, now.at);
    const machine = now.machines[index];

    if (now.phase === 'placed' && slot === machine.trays.length - 1) {
      apply({
        phase: 'predict',
        turn: now.turn + 1,
        focus: focusOn('direction'),
        notice: speak([
          t.predict.title(t.machines[machine.theme].the),
          t.predict.chain(machine.trays.length, t.spinsLower[machine.motor])
        ])
      });
      return;
    }

    if (now.at === total - 1) {
      const summary = summaryOf(questions, now);

      release();
      apply({ phase: 'done', focus: focusOn('summary'), notice: t.summary.ranks[summary.rank] });
      onFinish?.(summary);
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

  /** Con la predicción hecha, arranca el motor. */
  const guess = (spin: Spin) => {
    const now = stateRef.current;

    if (now.phase !== 'predict' || !ready()) return;

    flush();

    const { index } = placeOf(now.machines, now.at);
    const right = spin === outputSpin(now.machines[index]);

    apply({
      phase: 'run',
      guess: spin,
      guessed: now.guessed + (right ? 1 : 0),
      score: now.score + (right ? SCORE.guess : 0),
      notice: t.run
    });
  };

  /** La máquina ya se vio funcionando. */
  const arrive = () => {
    const now = stateRef.current;

    if (now.phase !== 'run') return;

    const { index } = placeOf(now.machines, now.at);
    const machine = now.machines[index];
    const spin = outputSpin(machine);

    apply({
      phase: 'ran',
      built: now.built + 1,
      turn: now.turn + 1,
      focus: focusOn('next'),
      notice: speak([
        t.machines[machine.theme].works,
        now.guess === spin ? t.ran.right(t.spinsLower[spin]) : t.ran.wrong(t.spinsLower[spin])
      ])
    });

    if (held.current) later(release, true, RESULT_MS.final);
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

  const done = state.phase === 'done';
  const { index, slot } = placeOf(state.machines, state.at);
  const machine = state.machines[index];
  const installed = slot + (MOUNTED.includes(state.phase) ? 1 : 0);
  const kindOf = (brass: boolean): GearKind => (brass ? 'brass' : 'iron');
  const placed = Array.from({ length: installed }, (_, n) => kindOf(state.brass[state.at - slot + n]));
  /** El engranaje en juego: antes de responder es de bronce mientras no haya fallos. */
  const reward = kindOf(state.phase === 'fit' ? state.brass[state.at] : !state.tries[question.id]);

  // Chispas donde el engranaje queda puesto
  useGSAP(
    () => {
      const fx = fxRef.current;
      const root = rootRef.current;

      if (state.phase !== 'placed' || !canAnimate || !fx || !root) return;

      gsap.delayedCall(LANDING_S, () => {
        const gear = root.querySelector(`[data-scene] [data-chain="${installed}"]`);

        if (!gear) return;

        burst(fx, centerIn(gear.getBoundingClientRect(), fx.getBoundingClientRect()), {
          className: css.spark,
          colors: FX_COLORS,
          count: state.placed?.exact ? 20 : 10,
          reach: [30, 85],
          size: [4, 8],
          gravity: 50
        });
      });
    },
    { scope: rootRef, dependencies: [state.phase, canAnimate], revertOnUpdate: true }
  );

  // Fiesta cuando la máquina arranca
  const working = state.phase === 'ran';

  useGSAP(
    () => {
      const fx = fxRef.current;
      const scene = rootRef.current?.querySelector('[data-scene]');

      if (!working || !canAnimate || !fx || !scene) return;

      const right = stateRef.current.guess === outputSpin(machine);

      burst(fx, centerIn(scene.getBoundingClientRect(), fx.getBoundingClientRect()), {
        className: css.spark,
        colors: FX_COLORS,
        shapes: CONFETTI,
        count: right ? 44 : 20,
        reach: [60, 220],
        gravity: 120
      });
    },
    { scope: rootRef, dependencies: [working, canAnimate] }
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
      } else if (to === 'gear' || to === 'direction') {
        // Se ven la escena y lo que hay debajo
        focusSpan((to === 'gear' ? gearRef : spinRef).current, scene, mat);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'machine', label: t.hud.machine, icon: 'machine' as const, value: `${index + 1}/${state.machines.length}` },
    {
      id: 'exact',
      label: t.hud.exact,
      icon: 'target' as const,
      value: `${state.exact}/${state.at + (MOUNTED.includes(state.phase) ? 1 : 0)}`
    }
  ];

  return (
    <div ref={rootRef} className={`${css.engranajes} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <GearIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <EngranajesScene
          key={`${state.game}-${index}`}
          phase={state.phase}
          turn={state.turn}
          machine={machine}
          placed={placed}
          reward={reward}
          misfit={state.misfit}
          onRan={arrive}
        />

        <EngranajesMat
          phase={state.phase}
          machine={machine}
          index={index}
          count={state.machines.length}
          placed={placed}
          reward={reward}
          tried={state.tried}
          guess={state.guess}
          gearRef={gearRef}
          spinRef={spinRef}
          onChoose={choose}
          onGuess={guess}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <EngranajesSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            machines={state.machines}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <EngranajesCard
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

GameEngranajes.Init = EngranajesInit;

export { GameEngranajes };
