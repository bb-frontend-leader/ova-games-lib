import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { FX, i18n } from './lib/constant';
import { newInputs } from './lib/inputs';
import type { Ev, TargetState } from './lib/physics';
import { HEAT_MAX, heatBonus, isStreak, plain, pointsFor, rankOf, SCORE, startTurn, STREAK } from './lib/pin';
import { PinAids, PinCard } from './pin-card';
import { PinIcon } from './pin-icons';
import { PinInit } from './pin-init';
import { PinLog } from './pin-log';
import type { Assist } from './pin-table';
import { PinTable } from './pin-table';

import type { FocusTarget, PinQuestion, PinResult, PinSummary, State } from './types/types';

import css from './game-pinball.module.css';

const CONFETTI = ['circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)', 'inset(25% 0)'];
/** Lo que se espera antes de entregar un error, para que se vea lo que pasó en la mesa. */
const WRONG_MS = 1200;
/** Pausa (ms) tras cambiar de paso: un doble toque no sigue sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?:…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

const createState = (questions: PinQuestion[]): State => ({
  phase: 'play',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  hit: null,
  turn: 0,
  tries: {},
  streak: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  heat: 0,
  bestHeat: 0,
  lost: 0,
  spawn: 0,
  serve: 0,
  focus: null,
  notice: ''
});

const summaryOf = (questions: PinQuestion[], state: State): PinSummary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  lost: state.lost,
  bestHeat: state.bestHeat,
  rank: rankOf(state.firstTry, questions.length, state.lost)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: PinQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que se pase al marcador.
   */
  onResult?: (result: PinResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al marcador, con las cifras de la partida. */
  onFinish?: (summary: PinSummary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof PinInit;
};

/**
 * El pinball: cada respuesta es un objetivo con letra en la mesa. Se lanza la bola, se golpea con las aletas y se
 * acierta dándole al objetivo correcto; uno equivocado se apaga.
 *
 * - Chocar con los topes antes de acertar da un bono.
 * - Hay un modo asistido (aletas y lanzamiento automáticos, y la bola se dirige a la respuesta escogida).
 */
const GamePinball: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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
  const stateRef = useRef(state); // Los manejadores leen el estado de ahora, aunque lleguen dos eventos seguidos
  stateRef.current = state;

  const [assist, setAssist] = useState<Assist>({ on: false, slow: false, aim: null });

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const inputs = useRef(newInputs());
  const shownAt = useRef(0);
  /** El último acierto de la partida, a la espera de que se pase al marcador. */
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

    if (now.phase !== 'play' || !chosen || now.crossed.includes(option)) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente respuesta

    const ok = chosen.ok;
    const previous = now.tries[current.id] ?? 0;
    const first = ok && previous === 0;
    const streak = first ? now.streak + 1 : 0;
    const points = ok ? pointsFor(first) : 0;
    const bonus = isStreak(streak) ? SCORE.streak : 0;
    const extra = ok ? heatBonus(now.heat) : 0;
    const result: PinResult = {
      result: ok,
      question: current.id,
      option: chosen.text,
      attempts: previous + 1,
      points: points + bonus + extra
    };
    const counters = {
      tries: { ...now.tries, [current.id]: previous + 1 },
      streak,
      attempts: now.attempts + 1,
      turn: now.turn + 1,
      bestHeat: Math.max(now.bestHeat, Math.min(now.heat, HEAT_MAX))
    };
    const deliver = () => onResult?.(result);

    inputs.current.key = { left: false, right: false, pull: false };
    inputs.current.btn = { left: false, right: false, pull: false };

    if (!ok) {
      apply({
        ...counters,
        phase: 'wrong',
        slip: option,
        crossed: [...now.crossed, option],
        focus: focusOn('continue'),
        notice: speak([t.wrong.title, t.wrong.text])
      });
      later(deliver, false, WRONG_MS);
      return;
    }

    apply({
      ...counters,
      phase: 'correct',
      hit: option,
      last: { text: chosen.text, points, bonus, heat: extra },
      score: now.score + points + bonus + extra,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('continue'),
      notice: speak([
        t.correct,
        extra ? t.right.heat(extra) : '',
        bonus ? t.streak(bonus) : '',
        plain(current.explanation ?? '')
      ])
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** Tras un error, la misma pregunta sin esa respuesta y con la bola donde estaba. */
  const proceed = () => {
    const now = stateRef.current;

    if (now.phase !== 'wrong' || !ready()) return;

    flush();
    onReset?.();
    apply({
      phase: 'play',
      slip: null,
      turn: now.turn + 1,
      focus: focusOn('table'),
      notice: questionNotice(now.at)
    });
  };

  /** Pasa a la pregunta siguiente o al marcador. */
  const advance = () => {
    const now = stateRef.current;

    if (now.phase !== 'correct' || !ready()) return;

    flush();

    if (now.at === total - 1) {
      const summary = summaryOf(questions, now);

      release();
      apply({
        phase: 'done',
        turn: now.turn + 1,
        focus: focusOn('summary'),
        notice: speak([t.summary.ranks[summary.rank], t.summary.text(summary.firstTry, summary.total)])
      });
      onFinish?.(summary);
      return;
    }

    const at = now.at + 1;
    const multi = Boolean(now.last?.bonus);

    setAssist((prev) => ({ ...prev, aim: null }));
    apply({
      ...startTurn(questions[at]),
      phase: 'play',
      at,
      hit: null,
      heat: 0,
      spawn: now.spawn + (multi ? 1 : 0),
      serve: now.serve + 1,
      turn: now.turn + 1,
      focus: focusOn('table'),
      notice: speak([questionNotice(at), multi ? t.live.multi : ''])
    });
  };

  const restart = () => {
    flush();
    held.current = null;
    onReset?.();

    const now = stateRef.current;

    setAssist((prev) => ({ ...prev, aim: null }));
    apply({
      ...createState(questions),
      game: now.game + 1,
      spawn: now.spawn,
      serve: now.serve + 1,
      turn: now.turn + 1,
      focus: focusOn('table'),
      notice: `${t.live.restart} ${questionNotice(0)}`
    });
  };

  /** Todo lo que pasa en la mesa. Solo cuenta mientras la bola está en juego. */
  const onEvent = (event: Ev) => {
    const now = stateRef.current;

    if (now.phase !== 'play') return;

    if (event.type === 'target') {
      answer(event.index);
    } else if (event.type === 'pop' || event.type === 'sling') {
      apply({ heat: now.heat + 1 });
    } else if (event.type === 'drain' && event.last) {
      apply({ lost: now.lost + 1, notice: t.live.lost });
    }
  };

  /** Las flechas mueven las aletas; la flecha abajo o Espacio lanzan (mantener y soltar). */
  const keyInput = (event: React.KeyboardEvent, down: boolean) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const target = event.target as HTMLElement;
    const field = /^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName);
    const button = target.tagName === 'BUTTON' || target.tagName === 'SUMMARY';
    const key = event.key;
    const side = key === 'ArrowLeft' ? 'left' : key === 'ArrowRight' ? 'right' : null;
    const pull = key === 'ArrowDown' || (key === ' ' && !button);

    if (field || (!side && !pull)) return;

    event.preventDefault();

    if (stateRef.current.phase !== 'play') return;

    if (side) inputs.current.key[side] = down;
    else inputs.current.key.pull = down;
  };

  const releaseKeys = () => {
    inputs.current.key = { left: false, right: false, pull: false };
  };

  const done = state.phase === 'done';

  // Fiesta sobre la mesa al acertar
  const party = state.phase === 'correct' ? `${state.at}` : null;

  useGSAP(
    () => {
      const fx = fxRef.current;
      const table = tableRef.current;

      if (!party || !canAnimate || !fx || !table) return;

      const from = table.getBoundingClientRect();
      const to = fx.getBoundingClientRect();

      burst(
        fx,
        { x: from.left - to.left + from.width / 2, y: from.top - to.top + from.height * 0.28 },
        {
          className: css.spark,
          colors: FX.party,
          shapes: CONFETTI,
          count: 40,
          reach: [60, 190],
          gravity: 60
        }
      );
    },
    { scope: rootRef, dependencies: [party, canAnimate] }
  );

  // El foco acompaña a cada paso (no al montar)
  useEffect(() => {
    const to = state.focus?.to;

    if (!to) return;

    const frame = requestAnimationFrame(() => {
      const root = rootRef.current;
      const stage = root?.querySelector('[data-stage]');

      if (to === 'summary') {
        focusSpan(summaryRef.current, summaryRef.current?.closest('section'), summaryRef.current?.closest('section'));
      } else if (to === 'table') {
        focusSpan(tableRef.current, stage, stage);
      } else {
        const target = actionRef.current;

        focusSpan(target, stage, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const targets = useMemo<TargetState[]>(
    () => state.options.map((_, i) => (state.hit === i ? 'won' : state.crossed.includes(i) ? 'out' : 'live')),
    [state.options, state.crossed, state.hit]
  );
  const letters = useMemo(() => state.options.map((_, i) => 'ABCD'[i]), [state.options]);

  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'streak', label: t.hud.streak, icon: 'bolt' as const, value: `${state.streak % STREAK}/${STREAK}` },
    { id: 'heat', label: t.hud.heat, icon: 'fire' as const, value: `${Math.min(state.heat, HEAT_MAX)}/${HEAT_MAX}` }
  ];

  return (
    <div
      ref={rootRef}
      className={`${css.pinball} ${addClass ?? ''}`}
      data-phase={state.phase}
      onKeyDown={(event) => keyInput(event, true)}
      onKeyUp={(event) => keyInput(event, false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) releaseKeys();
      }}
    >
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <PinIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <PinTable
          key={state.game}
          phase={state.phase}
          targets={targets}
          letters={letters}
          assist={assist}
          inputs={inputs}
          spawn={state.spawn}
          serve={state.serve}
          onEvent={onEvent}
          tableRef={tableRef}
          top={
            done ? null : (
              <div className={css.console}>
                <PinCard
                  question={question}
                  state={state}
                  total={total}
                  actionRef={actionRef}
                  onContinue={proceed}
                  onNext={advance}
                />

                <PinAids
                  state={state}
                  assist={assist}
                  onAssist={(next) => setAssist((prev) => ({ ...prev, ...next }))}
                />
              </div>
            )
          }
        />
      </div>

      {done && (
        <div className={css.console}>
          <PinLog
            questions={questions}
            summary={summaryOf(questions, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        </div>
      )}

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

GamePinball.Init = PinInit;

export { GamePinball };
