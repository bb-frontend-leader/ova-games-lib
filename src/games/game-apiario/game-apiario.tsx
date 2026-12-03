import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { ApiaryBoard } from './apiary-board';
import { ApiaryCard } from './apiary-card';
import { ApiaryDesk } from './apiary-desk';
import { ApiaryIcon } from './apiary-icons';
import { ApiaryInit } from './apiary-init';
import { ApiaryLog } from './apiary-summary';
import { FX, i18n } from './lib/constant';
import {
  bestOf,
  CELLS,
  isStreak,
  journeyOf,
  LETTERS,
  makeHive,
  place,
  plain,
  pointsFor,
  rankOf,
  SCORE,
  startTurn,
  veilOf
} from './lib/hive';

import type { ApiaryQuestion, ApiaryResult, ApiarySummary, FocusTarget, Hive, State } from './types/types';

import css from './game-apiario.module.css';

const CONFETTI = ['polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)', 'circle(50%)', 'inset(25% 0)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en el panal. */
const RESULT_MS = { final: 1700, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no pone, ni sigue, sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?:…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

/** Las gotas que ya se cosecharon en un panal. */
const honeyOf = (hive: Hive) => hive.nectar.reduce((sum, n, c) => sum + (hive.taken[c] ? n : 0), 0);

const createState = (questions: ApiaryQuestion[]): State => ({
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
  hive: makeHive(journeyOf(0, questions.length).size),
  veiled: [],
  pick: null,
  harvest: null,
  report: null,
  stops: [],
  focus: null,
  notice: ''
});

const summaryOf = (questions: ApiaryQuestion[], state: State): ApiarySummary => {
  const honey = state.stops.reduce((sum, stop) => sum + stop.honey, 0);
  const best = state.stops.reduce((sum, stop) => sum + stop.best, 0);

  return {
    score: state.score,
    total: questions.length,
    firstTry: state.firstTry,
    attempts: state.attempts,
    honey,
    best,
    perfect: state.stops.filter((stop) => stop.perfect).length,
    panals: state.stops.length,
    rank: rankOf(state.firstTry, questions.length, honey, best)
  };
};

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: ApiaryQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que la abeja coseche, para no taparla con un modal.
   */
  onResult?: (result: ApiaryResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al resumen, con las cifras de la partida. */
  onFinish?: (summary: ApiarySummary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof ApiaryInit;
};

/**
 * El apiario: cada acierto da una abeja que se pone en una celda del panal y cosecha su néctar y el de las vecinas.
 *
 * - Acertar a la primera destapa todo el panal; si no, la cera tapa cuatro celdas.
 * - Una celda cosechada ya no da más néctar: las abejas no deben pisarse.
 * - Cada panal lleva hasta tres abejas y se compara con la mejor cosecha posible.
 */
const GameApiario: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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
  const pickedAt = useRef(0);
  /** El último acierto de la partida, a la espera de que la abeja coseche. */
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
    const result: ApiaryResult = {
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

    const veiled = first ? [] : veilOf(now.hive);

    apply({
      ...counters,
      phase: 'plan',
      clear: first,
      veiled,
      pick: null,
      harvest: null,
      last: { text: chosen.text, points, bonus },
      score: now.score + points + bonus,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('cell'),
      notice: speak([
        t.correct,
        bonus ? t.streak(bonus) : '',
        plain(current.explanation ?? ''),
        t.plan.title,
        first ? t.plan.clear : t.plan.veiled(veiled.length),
        t.plan.help,
        t.plan.rule,
        t.plan.keys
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

  /** Pasa a la pregunta siguiente (con el mismo panal o con uno nuevo) o al resumen. */
  const advance = () => {
    const now = stateRef.current;

    if (now.phase !== 'harvest' || !ready()) return;

    flush();

    if (now.at === total - 1) {
      const summary = summaryOf(questions, now);

      release();
      apply({
        phase: 'done',
        turn: now.turn + 1,
        focus: focusOn('summary'),
        notice: speak([t.summary.ranks[summary.rank], t.summary.text(summary.honey, summary.best)])
      });
      onFinish?.(summary);
      return;
    }

    const at = now.at + 1;
    const next = journeyOf(at, total);
    const fresh = next.bee === 0;

    apply({
      ...startTurn(questions[at]),
      phase: 'ask',
      at,
      hive: fresh ? makeHive(next.size) : now.hive,
      veiled: [],
      pick: null,
      harvest: null,
      report: null,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: speak([questionNotice(at), fresh ? t.scene.board(next.panal + 1, next.panals) : ''])
    });
  };

  /** Escoge la celda donde irá la abeja. */
  const pick = (cell: number) => {
    const now = stateRef.current;

    if (now.phase !== 'plan' || !ready() || now.pick === cell || now.hive.bees.includes(cell)) return;

    pickedAt.current = performance.now();
    apply({ pick: cell });
  };

  /** Pone la abeja en la celda escogida y cosecha. */
  const put = () => {
    const now = stateRef.current;

    if (now.phase !== 'plan' || !ready()) return;

    if (now.pick === null) {
      apply({ notice: t.desk.choose });
      return;
    }

    // Un toque en la celda y enseguida en «Poner la abeja» sin querer no cuenta
    if (performance.now() - pickedAt.current < GUARD_MS) return;

    flush();

    const { hive, harvest } = place(now.hive, now.pick, now.veiled);
    const journey = journeyOf(now.at, total);
    const points = harvest.drops * SCORE.drop;
    const base = {
      phase: 'harvest' as const,
      hive,
      harvest,
      pick: null,
      veiled: [],
      turn: now.turn + 1,
      focus: focusOn('next')
    };

    if (journey.bee < journey.size - 1) {
      apply({
        ...base,
        score: now.score + points,
        notice: speak([t.report.got(harvest.drops), harvest.drops ? '' : t.report.empty])
      });
      return;
    }

    // La última abeja del panal: se compara con la mejor cosecha posible
    const honey = honeyOf(hive);
    const { best, sets } = bestOf(hive.nectar, hive.size);
    const perfect = honey >= best;
    // De las mejores colocaciones, la que más se parece a la que se hizo
    const bestCells = [...sets].sort(
      (a, b) => b.filter((c) => hive.bees.includes(c)).length - a.filter((c) => hive.bees.includes(c)).length
    )[0];
    const bonus = perfect ? SCORE.perfect : 0;
    const report = { panal: journey.panal, honey, best, bestCells, perfect, points: bonus };
    const cells = bestCells.map((c) => t.cell.name(CELLS[c].row + 1, CELLS[c].col + 1)).join(' · ');

    apply({
      ...base,
      report,
      score: now.score + points + bonus,
      stops: [...now.stops, { panal: journey.panal, size: hive.size, honey, best, perfect }],
      notice: speak([
        t.report.got(harvest.drops),
        t.report.panal,
        t.report.honey(honey, best),
        perfect ? t.report.perfect : t.report.best(cells)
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

  /** Los números (y las letras) responden. Las flechas, en el panal, las atiende cada celda. */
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

  // Fiesta sobre el panal cuando se cosecha la mejor cosecha posible
  const party = state.phase === 'harvest' && state.report?.perfect ? `${state.at}` : null;

  useGSAP(
    () => {
      const fx = fxRef.current;
      const target = rootRef.current?.querySelector('[data-bee]');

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
      const scene = root?.querySelector('[data-stage]');
      const desk = root?.querySelector('[data-desk]');

      if (to === 'summary') {
        focusSpan(summaryRef.current, summaryRef.current?.closest('section'), summaryRef.current?.closest('section'));
      } else if (to === 'cell') {
        // Se ven el panal y el botón que pone la abeja
        focusSpan(root?.querySelector<HTMLElement>('[role="radio"][tabindex="0"]') ?? null, scene, desk);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const honey = state.stops.reduce((sum, stop) => sum + stop.honey, 0) + (state.report ? 0 : honeyOf(state.hive));
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'honey', label: t.hud.honey, icon: 'drop' as const, value: honey },
    {
      id: 'bees',
      label: t.hud.bees,
      icon: 'bee' as const,
      value: `${state.hive.bees.length}/${state.hive.size}`
    }
  ];

  return (
    <div ref={rootRef} className={`${css.apiario} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <ApiaryIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <ApiaryBoard
          key={state.game}
          phase={state.phase}
          journey={journey}
          hive={state.hive}
          veiled={state.veiled}
          clear={state.clear}
          pick={state.pick}
          harvest={state.harvest}
          report={state.report}
          onPick={pick}
        />

        <ApiaryDesk
          phase={state.phase}
          journey={journey}
          hive={state.hive}
          veiled={state.veiled}
          pick={state.pick}
          onPlace={put}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <ApiaryLog
            questions={questions}
            summary={summaryOf(questions, state)}
            stops={state.stops}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <ApiaryCard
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

GameApiario.Init = ApiaryInit;

export { GameApiario };
