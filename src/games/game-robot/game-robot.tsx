import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { FX_COLORS, i18n } from './lib/constant';
import {
  buildMissions,
  HINT_AFTER,
  hintProgram,
  isStreak,
  MAX_STEPS,
  movesOf,
  nextLock,
  placeOf,
  plain,
  pointsFor,
  prizeFor,
  rankOf,
  SCORE,
  startTurn,
  unused,
  walk
} from './lib/robot';
import { RobotCard } from './robot-card';
import { RobotIcon } from './robot-icons';
import { RobotInit } from './robot-init';
import { type Quality, RobotMat } from './robot-mat';
import { RobotScene } from './robot-scene';
import { RobotSummary } from './robot-summary';

import type {
  FocusTarget,
  Mission,
  RobotQuestion,
  RobotResult,
  RobotSummary as Summary,
  State,
  Step,
  Turn
} from './types/types';

import css from './game-robot.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la escena. */
const RESULT_MS = { final: 1500, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni programa sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

/** Lo que se reinicia al empezar a programar una misión y al pasar de pregunta. */
const blank = (): Pick<State, 'program' | 'tried' | 'locked' | 'result' | 'cursor' | 'spot'> => ({
  program: [],
  tried: 0,
  locked: 0,
  result: null,
  cursor: null,
  spot: -1
});

const createState = (questions: RobotQuestion[]): State => ({
  phase: 'ask',
  game: 0,
  missions: buildMissions(questions.length),
  at: 0,
  ...startTurn(questions[0]),
  ...blank(),
  gold: [],
  turn: 0,
  tries: {},
  streak: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  key: 1,
  prize: 0,
  built: 0,
  clean: 0,
  runs: 0,
  hints: 0,
  routes: [],
  focus: null,
  notice: ''
});

const summaryOf = (questions: RobotQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  missions: state.built,
  clean: state.clean,
  runs: state.runs,
  hints: state.hints,
  gold: state.gold.filter(Boolean).length,
  rank: rankOf(state.firstTry, state.clean, questions.length, state.missions.length)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: RobotQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que el robot cumpla la última misión, para no taparla con un modal.
   */
  onResult?: (result: RobotResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al informe, con las cifras de la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof RobotInit;
};

/**
 * Programar el robot: cada acierto da un bloque de «Avanzar».
 *
 * - A la primera el bloque es dorado; con reintento, plateado. Un error descarta la respuesta.
 * - Cada misión junta hasta tres bloques. Con ellos se arma el programa: se ordenan y se agregan los giros que hagan
 *   falta para que el robot esquive los obstáculos y llegue a la meta.
 * - Al ejecutar, el robot cumple las instrucciones. Si choca, se sale o termina en otra casilla, se corrige el
 *   programa (depurar); tras dos intentos hay pistas.
 */
const GameRobot: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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
  const paletteRef = useRef<HTMLButtonElement>(null);
  const stepRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El último acierto de la partida, a la espera de la última misión. */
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

  const missionNow = (now: State): Mission => now.missions[placeOf(now.missions, now.at).index];

  const stepName = (mission: Mission, step: Step) =>
    step.kind === 'move' ? t.move(mission.blocks[step.block]) : t.turns[step.turn];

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
    const bonus = isStreak(streak) ? SCORE.streak : 0;
    const result: RobotResult = {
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
        notice: speak([t.wrong.title, t.wrong.back])
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    const gold = [...now.gold];
    const { slot } = placeOf(now.missions, now.at);

    gold[now.at] = first;

    apply({
      ...counters,
      phase: 'earned',
      gold,
      last: { text: chosen.text, points, bonus },
      score: now.score + points + bonus,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('next'),
      notice: speak([
        t.correct,
        bonus ? t.streak(bonus) : '',
        plain(current.explanation ?? ''),
        t.earned.got(t.move(missionNow(now).blocks[slot]))
      ])
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** Tras un error de pregunta, la misma sin esa respuesta; tras un fallo del robot, a corregir el programa. */
  const proceed = () => {
    const now = stateRef.current;

    if ((now.phase !== 'wrong' && now.phase !== 'crash') || !ready()) return;

    flush();

    if (now.phase === 'wrong') {
      onReset?.();
      apply({
        phase: 'ask',
        slip: null,
        turn: now.turn + 1,
        focus: focusOn('answer'),
        notice: questionNotice(now.at)
      });
      return;
    }

    const { result, locked } = now;
    /** Si falló en un paso que se puede quitar, el foco va a él. */
    const spot = result && result.end !== 'short' && result.at >= locked ? result.at : -1;

    apply({
      phase: 'build',
      spot,
      cursor: null,
      turn: now.turn + 1,
      focus: focusOn(spot >= 0 ? 'step' : 'palette'),
      notice: t.build.again
    });
  };

  /** Pasa a la siguiente pregunta, a programar el robot o al informe. */
  const advance = () => {
    const now = stateRef.current;

    if ((now.phase !== 'earned' && now.phase !== 'arrived') || !ready()) return;

    flush();

    const { slot } = placeOf(now.missions, now.at);
    const mission = missionNow(now);

    if (now.phase === 'earned' && slot === mission.blocks.length - 1) {
      const goal = t.missions[mission.theme].goal;

      apply({
        ...blank(),
        phase: 'build',
        turn: now.turn + 1,
        focus: focusOn('palette'),
        notice: speak([t.build.title(goal), t.build.help])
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
      ...blank(),
      phase: 'ask',
      at,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(at)
    });
  };

  const add = (step: { kind: 'move'; block: number } | { kind: 'turn'; turn: Turn }) => {
    const now = stateRef.current;

    if (now.phase !== 'build' || !ready()) return;

    const mission = missionNow(now);

    if (now.program.length >= MAX_STEPS || (step.kind === 'move' && !unused(mission, now.program).includes(step.block)))
      return;

    const next: Step = { ...step, key: now.key };
    const program = [...now.program, next];

    apply({
      program,
      key: now.key + 1,
      spot: -1,
      notice: speak([
        t.live.added(program.length, stepName(mission, next)),
        program.length >= MAX_STEPS ? t.live.full : ''
      ])
    });
  };

  /** Quita un paso. El foco queda en el que ocupa su lugar. */
  const remove = (position: number) => {
    const now = stateRef.current;
    const step = now.program[position];

    if (now.phase !== 'build' || !step || position < now.locked || !ready()) return;

    const program = now.program.filter((_, i) => i !== position);
    const spot = Math.min(position, program.length - 1);
    const stays = spot >= now.locked;

    apply({
      program,
      spot: stays ? spot : -1,
      focus: focusOn(stays ? 'step' : 'palette'),
      notice: speak([t.live.removed(stepName(missionNow(now), step))])
    });
  };

  const undo = () => {
    const now = stateRef.current;
    const step = now.program[now.program.length - 1];

    if (now.phase !== 'build' || now.program.length <= now.locked || !ready()) return;

    const last = now.program.length - 1;

    // Si el foco está en el paso que se va, hay que dejarlo en otro sitio
    if (document.activeElement?.getAttribute('data-step') === String(last)) {
      remove(last);
      return;
    }

    apply({
      program: now.program.slice(0, -1),
      spot: -1,
      notice: speak([t.live.removed(stepName(missionNow(now), step))])
    });
  };

  /** Fija otro tramo del programa que funciona. */
  const hint = () => {
    const now = stateRef.current;

    if (now.phase !== 'build' || now.tried < HINT_AFTER || !ready()) return;

    const mission = missionNow(now);
    const locked = nextLock(mission, now.locked);

    if (locked === now.locked) return;

    apply({
      locked,
      program: hintProgram(mission, locked, now.key),
      key: now.key + locked,
      hints: now.hints + 1,
      spot: -1,
      focus: focusOn(locked === mission.solution.length ? 'run' : 'palette'),
      notice: t.live.hint(locked)
    });
  };

  const run = () => {
    const now = stateRef.current;
    const mission = missionNow(now);

    if (now.phase !== 'build' || !now.program.length || unused(mission, now.program).length || !ready()) return;

    flush();
    apply({
      phase: 'run',
      result: walk(mission, movesOf(mission, now.program)),
      cursor: null,
      spot: -1,
      tried: now.tried + 1,
      runs: now.runs + 1,
      focus: focusOn('run'),
      notice: t.run
    });
  };

  const step = (cursor: number) => {
    if (stateRef.current.phase === 'run') apply({ cursor });
  };

  /** El robot terminó el recorrido. */
  const arrive = () => {
    const now = stateRef.current;
    const { result } = now;

    if (now.phase !== 'run' || !result) return;

    const mission = missionNow(now);

    if (result.end !== 'goal') {
      const name = stepName(mission, now.program[result.at]);

      apply({
        phase: 'crash',
        cursor: null,
        turn: now.turn + 1,
        focus: focusOn('continue'),
        notice: speak([t.crash[result.end], t.crashText[result.end](result.at + 1, name)])
      });
      return;
    }

    const { index } = placeOf(now.missions, now.at);
    const prize = prizeFor(now.tried, now.locked > 0);
    const routes = [...now.routes];

    routes[index] = result.path;

    apply({
      phase: 'arrived',
      cursor: null,
      prize,
      routes,
      score: now.score + prize,
      built: now.built + 1,
      clean: now.clean + (now.tried === 1 && !now.locked ? 1 : 0),
      turn: now.turn + 1,
      focus: focusOn('next'),
      notice: speak([t.missions[mission.theme].works, `+${prize}`])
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

  /** Los números (y las letras) responden; al programar, la tecla de borrar quita el último paso. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const { phase, options } = stateRef.current;

    if (phase === 'build' && event.key === 'Backspace') {
      event.preventDefault();
      undo();
      return;
    }

    if (phase !== 'ask') return;

    const letter = 'abcd'.indexOf(event.key.toLowerCase());
    const choice = letter >= 0 ? letter : Number(event.key) - 1;

    if (!Number.isInteger(choice) || choice < 0 || choice >= options.length) return;

    event.preventDefault();
    answer(choice);
  };

  const done = state.phase === 'done';
  const { index, slot } = placeOf(state.missions, state.at);
  const mission = state.missions[index];
  /** Los bloques de la misión que ya se ganaron. */
  const owned = state.phase === 'ask' || state.phase === 'wrong' ? slot : slot + 1;
  const earned = Array.from(
    { length: owned },
    (_, i): Quality => (state.gold[state.at - slot + i] ? 'gold' : 'silver')
  );

  // Chispas en el bloque recién ganado
  const gained = state.phase === 'earned';

  useGSAP(
    () => {
      const fx = fxRef.current;
      const block = rootRef.current?.querySelectorAll('[data-mat] li')[slot];

      if (!gained || !canAnimate || !fx || !block) return;

      burst(fx, centerIn(block.getBoundingClientRect(), fx.getBoundingClientRect()), {
        className: css.spark,
        colors: FX_COLORS,
        count: state.gold[state.at] ? 18 : 10,
        reach: [25, 70],
        size: [4, 8],
        gravity: 50
      });
    },
    { scope: rootRef, dependencies: [gained, canAnimate] }
  );

  // Fiesta cuando el robot llega
  const landed = state.phase === 'arrived';

  useGSAP(
    () => {
      const fx = fxRef.current;
      const goal = rootRef.current?.querySelector('[data-goal]');

      if (!landed || !canAnimate || !fx || !goal) return;

      burst(fx, centerIn(goal.getBoundingClientRect(), fx.getBoundingClientRect()), {
        className: css.spark,
        colors: FX_COLORS,
        shapes: CONFETTI,
        count: stateRef.current.tried === 1 ? 44 : 20,
        reach: [60, 200],
        gravity: 120
      });
    },
    { scope: rootRef, dependencies: [landed, canAnimate] }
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
      } else if (to === 'palette' || to === 'step' || to === 'run') {
        // Se ven la escena y el editor
        const target =
          to === 'run'
            ? root?.querySelector<HTMLButtonElement>('[data-action="run"]')
            : ((to === 'step' ? stepRef.current : null) ?? paletteRef.current);

        focusSpan(target ?? null, scene, mat);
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
    { id: 'mission', label: t.hud.mission, icon: 'flag' as const, value: `${index + 1}/${state.missions.length}` },
    { id: 'clean', label: t.hud.clean, icon: 'target' as const, value: `${state.clean}/${state.built}` }
  ];

  return (
    <div ref={rootRef} className={`${css.robot} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <RobotIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <RobotScene
          key={`${state.game}-${index}`}
          phase={state.phase}
          turn={state.turn}
          mission={mission}
          result={state.result}
          onStep={step}
          onRan={arrive}
        />

        <RobotMat
          phase={state.phase}
          mission={mission}
          index={index}
          count={state.missions.length}
          earned={earned}
          program={state.program}
          locked={state.locked}
          tried={state.tried}
          result={state.result}
          cursor={state.cursor}
          paletteRef={paletteRef}
          stepRef={stepRef}
          spot={state.spot}
          onAdd={add}
          onRemove={remove}
          onUndo={undo}
          onHint={hint}
          onRun={run}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <RobotSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            missions={state.missions}
            routes={state.routes}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <RobotCard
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

GameRobot.Init = RobotInit;

export { GameRobot };
