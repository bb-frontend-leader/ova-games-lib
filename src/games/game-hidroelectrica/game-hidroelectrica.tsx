import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { HidroCard } from './hidro-card';
import { HidroDesk } from './hidro-desk';
import { HidroIcon } from './hidro-icons';
import { HidroInit } from './hidro-init';
import { HidroScene } from './hidro-scene';
import { HidroSummary } from './hidro-summary';
import { DISTRICTS, FX_COLORS, i18n } from './lib/constant';
import {
  BAND,
  districtsOf,
  flowOf,
  forecast,
  GATES,
  HINT_AFTER,
  isStreak,
  judge,
  passes,
  placeOf,
  plain,
  pointsFor,
  prizeFor,
  progressOf,
  rankOf,
  SCALE,
  SCORE,
  START,
  startTurn,
  WRONG_MAX
} from './lib/dam';

import type { FocusTarget, HidroQuestion, HidroResult, HidroSummary as Summary, State } from './types/types';

import css from './game-hidroelectrica.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la escena. */
const RESULT_MS = { final: 1500, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni opera sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

const closed = () => GATES.map(() => false);

/** Lo que se reinicia en cada maniobra. */
const blank = (): Pick<State, 'open' | 'tried' | 'hinted' | 'outcome'> => ({
  open: closed(),
  tried: 0,
  hinted: false,
  outcome: null
});

const createState = (questions: HidroQuestion[]): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  ...blank(),
  turn: 0,
  tries: {},
  streak: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  level: START,
  forecast: null,
  prize: 0,
  bonus: 0,
  clean: 0,
  exact: 0,
  releases: 0,
  hints: 0,
  history: [],
  focus: null,
  notice: ''
});

const summaryOf = (questions: HidroQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  districts: districtsOf(questions.length).length,
  clean: state.clean,
  exact: state.exact,
  releases: state.releases,
  hints: state.hints,
  rank: rankOf(state.firstTry, state.clean, questions.length)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: HidroQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que se encienda el último barrio, para no taparlo con un modal.
   */
  onResult?: (result: HidroResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al informe, con las cifras de la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof HidroInit;
};

/**
 * La hidroeléctrica: cada acierto da el mando de las compuertas.
 *
 * - Cada compuerta saca 1, 2 o 3 de agua, y esa agua es la energía que recibe el barrio en turno.
 * - Hay que sumar la lluvia que llega, restar lo que sale y dejar el embalse en la franja segura. Si sale bien, el
 *   barrio se enciende; si no, se repite la maniobra y tras dos intentos hay pista.
 * - El nivel se conserva de una pregunta a otra. Un error descarta la respuesta y llueve: el embalse sube.
 */
const GameHidroelectrica: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const total = questions.length;
  const sizes = districtsOf(total);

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
  const gateRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El último acierto de la partida, a la espera de la última maniobra. */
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

  const districtNow = (now: State) => DISTRICTS[placeOf(sizes, now.at).index];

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
    const result: HidroResult = {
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
      const level = Math.max(now.level, Math.min(WRONG_MAX, now.level + 1));

      apply({
        ...counters,
        phase: 'wrong',
        slip: option,
        crossed: [...now.crossed, option],
        level,
        focus: focusOn('continue'),
        notice: speak([t.wrong.title, level > now.level ? t.wrong.rose(level) : t.wrong.still(level)])
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    apply({
      ...counters,
      phase: 'right',
      last: { text: chosen.text, points, bonus },
      score: now.score + points + bonus,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('next'),
      notice: speak([
        t.correct,
        bonus ? t.streak(bonus) : '',
        plain(current.explanation ?? ''),
        t.right.got(districtNow(now))
      ])
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** Tras un error de pregunta, la misma sin esa respuesta; tras una maniobra fallida, a corregirla. */
  const proceed = () => {
    const now = stateRef.current;

    if ((now.phase !== 'wrong' && now.phase !== 'failed') || !ready()) return;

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

    apply({
      phase: 'gates',
      turn: now.turn + 1,
      focus: focusOn('gate'),
      notice: speak([t.gates.again, t.gates.level(now.level)])
    });
  };

  /** Pasa a operar la represa, a la siguiente pregunta o al informe. */
  const advance = () => {
    const now = stateRef.current;

    if ((now.phase !== 'right' && now.phase !== 'lit') || !ready()) return;

    flush();

    if (now.phase === 'right') {
      const next = forecast(now.level, now.forecast?.ideal ?? null);

      apply({
        ...blank(),
        phase: 'gates',
        forecast: next,
        turn: now.turn + 1,
        focus: focusOn('gate'),
        notice: speak([
          t.gates.title(districtNow(now)),
          t.gates.level(now.level),
          t.gates.conditions(next.rain, next.demand),
          t.gates.help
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
      open: closed(),
      outcome: null,
      phase: 'ask',
      at,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(at)
    });
  };

  /** Lo que se oye con la pista: cómo quedaría el embalse con esas compuertas. */
  const previewNotice = (now: State, open: boolean[]) => {
    if (!now.forecast) return '';

    const { after, mark, lack } = judge(now.level, now.forecast, flowOf(open));

    return t.live.preview(after, lack ? `${t.marks[mark]}, ${t.gates.short}` : t.marks[mark]);
  };

  const toggle = (gate: number) => {
    const now = stateRef.current;

    if (now.phase !== 'gates' || gate < 0 || gate >= GATES.length || !ready()) return;

    const open = now.open.map((value, i) => (i === gate ? !value : value));

    apply({
      open,
      notice: speak([t.live.gate(GATES[gate], open[gate], flowOf(open)), now.hinted ? previewNotice(now, open) : ''])
    });
  };

  /** La pista: desde ahora se ve cómo quedaría el embalse antes de soltar el agua. */
  const hint = () => {
    const now = stateRef.current;

    if (now.phase !== 'gates' || now.tried < HINT_AFTER || now.hinted || !ready()) return;

    apply({
      hinted: true,
      hints: now.hints + 1,
      focus: focusOn('gate'),
      notice: speak([t.gates.hintOn, previewNotice(now, now.open)])
    });
  };

  const operate = () => {
    const now = stateRef.current;
    const flow = flowOf(now.open);

    if (now.phase !== 'gates' || !now.forecast || !flow || !ready()) return;

    flush();
    apply({
      phase: 'flow',
      outcome: judge(now.level, now.forecast, flow),
      tried: now.tried + 1,
      releases: now.releases + 1,
      notice: t.flowing
    });
  };

  /** El agua terminó de moverse. */
  const flowed = () => {
    const now = stateRef.current;
    const { outcome, forecast: asked } = now;

    if (now.phase !== 'flow' || !outcome || !asked) return;

    if (!passes(outcome)) {
      const lack = outcome.lack ? t.failed.lack(outcome.flow, asked.demand) : '';
      const level =
        outcome.mark === 'ok'
          ? ''
          : outcome.mark === 'spill'
            ? t.failed.spill()
            : t.failed[outcome.mark](outcome.after);

      apply({
        phase: 'failed',
        turn: now.turn + 1,
        focus: focusOn('continue'),
        notice: speak([t.failed.title[outcome.mark], level, lack, t.failed.back])
      });
      return;
    }

    const { index, slot, size } = placeOf(sizes, now.at);
    const prize = prizeFor(now.tried, now.hinted);
    /** Quedar justo en el nivel ideal sin mirar la pista. */
    const bonus = outcome.after === BAND.ideal && !now.hinted ? SCORE.exact : 0;
    const district = DISTRICTS[index];

    apply({
      phase: 'lit',
      level: outcome.after,
      prize,
      bonus,
      score: now.score + prize + bonus,
      clean: now.clean + (now.tried === 1 && !now.hinted ? 1 : 0),
      exact: now.exact + (bonus ? 1 : 0),
      history: [...now.history, outcome.after],
      turn: now.turn + 1,
      focus: focusOn('next'),
      notice: speak([
        slot === size - 1 ? t.lit.whole(district) : t.lit.sector(district),
        `+${prize + bonus}`,
        bonus ? t.lit.exact(bonus) : t.lit.level(outcome.after)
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

  /** Los números (y las letras) responden; al operar, 1, 2 y 3 abren y cierran las compuertas. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const { phase, options } = stateRef.current;

    if (phase !== 'ask' && phase !== 'gates') return;

    const letter = 'abcd'.indexOf(event.key.toLowerCase());
    const choice = phase === 'ask' && letter >= 0 ? letter : Number(event.key) - 1;
    const count = phase === 'ask' ? options.length : GATES.length;

    if (!Number.isInteger(choice) || choice < 0 || choice >= count) return;

    event.preventDefault();

    if (phase === 'ask') answer(choice);
    else toggle(choice);
  };

  const done = state.phase === 'done';
  const { index, slot, size } = placeOf(sizes, state.at);
  const progress = progressOf(sizes, state.history.length);
  const preview =
    state.phase === 'gates' && state.hinted && state.forecast
      ? judge(state.level, state.forecast, flowOf(state.open)).after
      : null;
  const reading = state.phase === 'failed' && state.outcome ? state.outcome.after : state.level;

  // Fiesta de luces cuando se enciende un barrio
  const lit = state.phase === 'lit';

  useGSAP(
    () => {
      const fx = fxRef.current;
      const plot = rootRef.current?.querySelector(`[data-district="${index}"]`);

      if (!lit || !canAnimate || !fx || !plot) return;

      const whole = slot === size - 1;

      burst(fx, centerIn(plot.getBoundingClientRect(), fx.getBoundingClientRect()), {
        className: css.spark,
        colors: FX_COLORS,
        shapes: CONFETTI,
        count: whole ? 38 : 16,
        reach: whole ? [50, 160] : [30, 90],
        gravity: 80
      });
    },
    { scope: rootRef, dependencies: [lit, canAnimate] }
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
      } else if (to === 'gate') {
        // Se ven la represa y las compuertas
        focusSpan(gateRef.current, scene, desk);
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
    { id: 'district', label: t.hud.district, icon: 'house' as const, value: `${index + 1}/${sizes.length}` },
    { id: 'level', label: t.hud.level, icon: 'drop' as const, value: `${reading}/${SCALE}` }
  ];

  return (
    <div ref={rootRef} className={`${css.hidro} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <HidroIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <HidroScene
          key={state.game}
          phase={state.phase}
          turn={state.turn}
          level={state.level}
          forecast={state.forecast}
          open={state.open}
          outcome={state.outcome}
          preview={preview}
          sizes={sizes}
          progress={progress}
          current={index}
          onFlowed={flowed}
        />

        <HidroDesk
          phase={state.phase}
          district={DISTRICTS[index]}
          slot={slot}
          size={size}
          level={state.level}
          forecast={state.forecast}
          open={state.open}
          tried={state.tried}
          hinted={state.hinted}
          outcome={state.outcome}
          gateRef={gateRef}
          onToggle={toggle}
          onHint={hint}
          onRelease={operate}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <HidroSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            history={state.history}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <HidroCard
            question={question}
            state={state}
            total={total}
            sizes={sizes}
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

GameHidroelectrica.Init = HidroInit;

export { GameHidroelectrica };
