import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { LabBench } from './lab-bench';
import { LabCard } from './lab-card';
import { LabDesk } from './lab-desk';
import { LabIcon } from './lab-icons';
import { LabInit } from './lab-init';
import { LabLog } from './lab-log';
import { FX, i18n } from './lib/constant';
import {
  isStreak,
  journeyOf,
  LETTERS,
  levelOf,
  makeFlask,
  outcomeOf,
  plain,
  pointsFor,
  rankOf,
  reactionPoints,
  SCORE,
  startTurn
} from './lib/lab';

import type { Dose, FocusTarget, LabQuestion, LabResult, LabSummary, Reaction, State } from './types/types';

import css from './game-laboratorio.module.css';

const CONFETTI = ['circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)', 'inset(25% 0)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en el matraz. */
const RESULT_MS = { react: 3100, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no vierte, ni sigue, sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?:…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

const createState = (questions: LabQuestion[]): State => ({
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
  guided: false,
  flask: makeFlask(journeyOf(0, questions.length).size),
  poured: null,
  reaction: null,
  trials: [],
  focus: null,
  notice: ''
});

const summaryOf = (questions: LabQuestion[], state: State): LabSummary => {
  const exact = state.trials.filter((trial) => trial.outcome === 'exact').length;

  return {
    score: state.score,
    total: questions.length,
    firstTry: state.firstTry,
    attempts: state.attempts,
    exact,
    experiments: state.trials.length,
    gap: state.trials.reduce((sum, trial) => sum + Math.abs(trial.level - trial.target), 0),
    rank: rankOf(state.firstTry, questions.length, exact, state.trials.length)
  };
};

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: LabQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que termine la reacción, para no taparla con un modal.
   */
  onResult?: (result: LabResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al resumen, con las cifras de la partida. */
  onFinish?: (summary: LabSummary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof LabInit;
};

/**
 * El laboratorio: cada acierto da un vertido. Se escoge una pipeta de 5, 10 o 20 mL y se vierte en un matraz con una
 * marca de meta; al terminar el experimento, el nivel debe quedar justo en la marca.
 *
 * - Acertar a la primera hace que las pipetas indiquen si todavía se llega a la marca.
 * - Cada experimento lleva hasta tres vertidos y reacciona según lo cerca que quedó el nivel.
 */
const GameLaboratorio: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El último acierto de la partida, a la espera de que termine la reacción. */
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
    const bonus = isStreak(streak) ? SCORE.streak : 0;
    const result: LabResult = {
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

    apply({
      ...counters,
      phase: 'pour',
      guided: first,
      poured: null,
      reaction: null,
      last: { text: chosen.text, points, bonus },
      score: now.score + points + bonus,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('pipette'),
      notice: speak([
        t.correct,
        bonus ? t.streak(bonus) : '',
        plain(current.explanation ?? ''),
        t.pour.title,
        t.scene.label(levelOf(now.flask.pours), now.flask.target),
        first ? t.pour.guided : t.pour.unguided,
        t.pour.help,
        t.pour.rule,
        t.pour.keys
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

  /** Pasa a la pregunta siguiente (con el mismo matraz o con uno nuevo) o al resumen. */
  const advance = () => {
    const now = stateRef.current;

    if (now.phase !== 'mix' || !ready()) return;

    flush();

    if (now.at === total - 1) {
      const summary = summaryOf(questions, now);

      release();
      apply({
        phase: 'done',
        turn: now.turn + 1,
        focus: focusOn('summary'),
        notice: speak([t.summary.ranks[summary.rank], t.summary.text(summary.exact, summary.experiments)])
      });
      onFinish?.(summary);
      return;
    }

    const at = now.at + 1;
    const next = journeyOf(at, total);
    const fresh = next.pour === 0;
    const flask = fresh ? makeFlask(next.size) : now.flask;

    apply({
      ...startTurn(questions[at]),
      phase: 'ask',
      at,
      flask,
      poured: null,
      reaction: null,
      guided: false,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: speak([
        questionNotice(at),
        fresh ? t.desk.experiment(next.experiment + 1, next.experiments) : '',
        fresh ? t.scene.label(0, flask.target) : ''
      ])
    });
  };

  /** Vierte la pipeta escogida en el matraz. */
  const pour = (dose: Dose) => {
    const now = stateRef.current;

    if (now.phase !== 'pour' || !ready()) return;

    flush();

    const from = levelOf(now.flask.pours);
    const to = from + dose;
    const pours = [...now.flask.pours, dose];
    const flask = { ...now.flask, pours };
    const poured = { dose, from, to };
    const here = journeyOf(now.at, total);
    const base = {
      phase: 'mix' as const,
      flask,
      poured,
      reaction: null,
      turn: now.turn + 1,
      focus: focusOn('next')
    };

    if (here.pour < here.size - 1) {
      const rest = flask.target - to;
      const left = here.size - pours.length;

      apply({
        ...base,
        notice: speak([
          t.report.poured(dose, from, to),
          rest > 0 ? t.report.nextPour(rest, left) : rest === 0 ? t.report.onMark(left) : t.report.past(-rest)
        ])
      });

      return;
    }

    // El último vertido del experimento: el matraz reacciona
    const outcome = outcomeOf(to, flask.target);
    const gap = Math.abs(to - flask.target);
    const points = reactionPoints(to, flask.target);
    const reaction: Reaction = { experiment: here.experiment, level: to, target: flask.target, outcome, gap, points };

    apply({
      ...base,
      reaction,
      score: now.score + points,
      trials: [
        ...now.trials,
        { experiment: here.experiment, size: here.size, level: to, target: flask.target, outcome }
      ],
      notice: speak([
        t.report.poured(dose, from, to),
        t.report.outcome[outcome].title,
        t.report.outcome[outcome].text(gap)
      ])
    });

    if (held.current) later(release, true, RESULT_MS.react);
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

  /** Los números (y las letras) responden las preguntas. Las pipetas se escogen con el puntero o con Tab. */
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

  // Fiesta sobre el matraz cuando el nivel queda justo en la marca
  const party = state.phase === 'mix' && state.reaction?.outcome === 'exact' ? `${state.at}` : null;

  useGSAP(
    () => {
      const fx = fxRef.current;
      const target = rootRef.current?.querySelector('[data-flask]');

      if (!party || !canAnimate || !fx || !target) return;

      // Cuando el líquido ya cambió de color
      gsap.delayedCall(2.1, () => {
        burst(fx, centerIn(target.getBoundingClientRect(), fx.getBoundingClientRect()), {
          className: css.spark,
          colors: FX.party,
          shapes: CONFETTI,
          count: 36,
          reach: [50, 160],
          gravity: 55
        });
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
      const scene = root?.querySelector('[data-stage]');
      const desk = root?.querySelector('[data-desk]');

      if (to === 'summary') {
        focusSpan(summaryRef.current, summaryRef.current?.closest('section'), summaryRef.current?.closest('section'));
      } else if (to === 'pipette') {
        // Se ven el matraz y las pipetas
        focusSpan(root?.querySelector<HTMLElement>('[data-dose]') ?? null, scene, desk);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const exact = state.trials.filter((trial) => trial.outcome === 'exact').length;
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'exact', label: t.hud.exact, icon: 'check' as const, value: `${exact}/${state.trials.length}` },
    {
      id: 'experiment',
      label: t.hud.experiment,
      icon: 'flask' as const,
      value: `${journey.experiment + 1}/${journey.experiments}`
    }
  ];

  return (
    <div
      ref={rootRef}
      className={`${css.laboratorio} ${addClass ?? ''}`}
      data-phase={state.phase}
      onKeyDown={onKeyDown}
    >
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <LabIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <LabBench
          key={state.game}
          phase={state.phase}
          journey={journey}
          flask={state.flask}
          poured={state.poured}
          reaction={state.reaction}
        />

        <LabDesk phase={state.phase} journey={journey} flask={state.flask} guided={state.guided} onPour={pour} />
      </div>

      <div className={css.console}>
        {done ? (
          <LabLog
            questions={questions}
            summary={summaryOf(questions, state)}
            trials={state.trials}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <LabCard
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

GameLaboratorio.Init = LabInit;

export { GameLaboratorio };
