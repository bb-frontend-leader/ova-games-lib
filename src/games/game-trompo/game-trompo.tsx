import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { FX_COLORS, i18n } from './lib/constant';
import {
  canDo,
  canDoAny,
  doTrick,
  hasWax,
  needleAt,
  pickRequest,
  plain,
  pointsFor,
  rankOf,
  SCORE,
  SPIN,
  startTurn,
  sweepFor,
  throwOf,
  TIME,
  TRICK_IDS,
  TRICKS,
  WAX
} from './lib/top';
import { TrompoCard } from './trompo-card';
import { TrompoIcon } from './trompo-icons';
import { TrompoInit } from './trompo-init';
import { TrompoMat } from './trompo-mat';
import { TrompoScene } from './trompo-scene';
import { TrompoSummary } from './trompo-summary';

import type {
  FocusTarget,
  Mode,
  State,
  Throw,
  TrickId,
  TrompoQuestion,
  TrompoResult,
  TrompoSummary as Summary
} from './types/types';

import css from './game-trompo.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en el patio. */
const RESULT_MS = { final: 1500, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni lanza sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…»”]$/.test(text) ? text : `${text}.`);

const createState = (questions: TrompoQuestion[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  mode: 'pulse',
  request: 'sleep',
  turn: 0,
  tries: {},
  run: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  tricks: 0,
  turns: 0,
  full: 0,
  clean: 0,
  focus: null,
  notice
});

const summaryOf = (questions: TrompoQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  tricks: state.tricks,
  turns: state.turns,
  full: state.full,
  clean: state.clean,
  rank: rankOf(state.firstTry, questions.length, state.tricks, state.turns)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: TrompoQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que termine el turno con el trompo, para no taparlo con un modal.
   */
  onResult?: (result: TrompoResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al resultado, con las cifras de la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof TrompoInit;
};

/**
 * El trompo: cada acierto da un tiro.
 *
 * - Con pulso, se lanza cuando la aguja pasa por el centro: entre más limpio el tiro, más giro. En cada pregunta la
 *   aguja va más rápida. Sin pulso (o sin movimiento) siempre sale un buen tiro.
 * - Con el trompo bailando se hacen trucos: cada uno pide un mínimo de giro y gasta una parte. No hay límite de tiempo.
 * - El truco que pide el parche da puntos extra; hacer los cuatro, todavía más.
 * - Con tres respuestas seguidas se encera la punta: más giro.
 * - Un error enreda la pita: descarta la respuesta.
 */
const GameTrompo: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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
  const startRef = useRef<HTMLButtonElement>(null);
  const throwRef = useRef<HTMLButtonElement>(null);
  const flyRef = useRef<HTMLParagraphElement>(null);
  const trickRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** Lo que está por pasar con el trompo. */
  const timer = useRef(0);
  /** Hasta cuándo dura el truco que se está haciendo. */
  const busyUntil = useRef(0);
  /** El último acierto de la partida, a la espera de que termine el turno. */
  const held = useRef<(() => void) | null>(null);

  const question = questions[state.at];
  /** Sin movimiento no hay aguja que seguir. */
  const mode: Mode = canAnimate ? state.mode : 'calm';

  const clearTimer = () => window.clearTimeout(timer.current);

  const after = (ms: number, task: () => void) => {
    clearTimer();
    timer.current = window.setTimeout(task, ms);
  };

  // Si el juego se desmonta antes de entregar el último acierto, se entrega igual
  useEffect(
    () => () => {
      clearTimer();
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
    const result: TrompoResult = {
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
        play: null,
        spin: 0,
        crossed: [...now.crossed, option],
        focus: focusOn('continue'),
        notice: [t.wrong.title, t.wrong.back].map(sentence).join(' ')
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    const wax = hasWax(run);
    const request = pickRequest();

    apply({
      ...counters,
      phase: 'ready',
      wax,
      request,
      spin: 0,
      play: null,
      ending: false,
      last: { text: chosen.text, points },
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('start'),
      notice: [
        t.correct,
        plain(current.explanation ?? ''),
        t.ready.title,
        t.ready.request(t.tricks[request], SCORE.request),
        wax ? t.ready.wax(WAX) : ''
      ]
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** El trompo toca el suelo: empiezan los trucos. */
  const land = () => {
    if (stateRef.current.phase !== 'throw') return;

    clearTimer();
    apply({ phase: 'dance', focus: focusOn('trick') });
  };

  /** El trompo sale de la mano. */
  const launch = (kind: Throw) => {
    const now = stateRef.current;
    const spin = SPIN[kind] + (now.wax ? WAX : 0);

    clearTimer();
    busyUntil.current = 0;
    apply({
      phase: canAnimate ? 'throw' : 'dance',
      aim: null,
      spin,
      play: { kind, done: [], points: 0, pleased: false, full: false },
      ending: false,
      clean: now.clean + (kind === 'clean' ? 1 : 0),
      focus: focusOn(canAnimate ? 'flight' : 'trick'),
      notice: [t.throws[kind], t.dance.start(spin, t.tricks[now.request])].map(sentence).join(' ')
    });

    if (canAnimate) after(TIME.flight, land);
  };

  /** Se enrolla la pita (o, sin pulso, se lanza de una vez). */
  const start = () => {
    if (stateRef.current.phase !== 'ready' || !ready()) return;

    flush();

    if (mode === 'calm') launch('good');
    else apply({ phase: 'aim', aim: performance.now(), focus: focusOn('throw'), notice: t.ready.announce });
  };

  /** Lanza según donde esté la aguja. */
  const throwNow = () => {
    const now = stateRef.current;
    const at = performance.now();

    // Mientras se enrolla la pita todavía no se puede lanzar
    if (now.phase !== 'aim' || now.aim === null || !ready() || at < now.aim + TIME.wind) return;

    launch(throwOf(needleAt(at, now.aim, sweepFor(now.at, total))));
  };

  /** Guarda el trompo, sin castigo. */
  const stop = () => {
    if (stateRef.current.phase !== 'aim') return;

    apply({ phase: 'ready', aim: null, focus: focusOn('start'), notice: t.ready.stopped });
  };

  /** Se acuesta el trompo: termina el turno. */
  const finish = () => {
    const now = stateRef.current;
    const { play } = now;

    if (now.phase !== 'dance' || !play) return;

    clearTimer();
    apply({
      phase: 'result',
      ending: false,
      turns: now.turns + 1,
      full: now.full + (play.full ? 1 : 0),
      focus: focusOn('next'),
      notice: [
        play.done.length ? t.tricks[play.done[play.done.length - 1]] : '',
        play.full ? t.result.full : t.result.end,
        t.result.tricks(play.done.length),
        play.pleased ? t.result.pleased : '',
        play.full ? t.result.bonus(SCORE.full) : '',
        `+${play.points}`
      ]
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  const trick = (id: TrickId) => {
    const now = stateRef.current;
    const { play } = now;
    const at = performance.now();

    if (now.phase !== 'dance' || now.ending || !play || !ready() || at < busyUntil.current) return;
    if (!canDo(id, now.spin, play.done)) return;

    busyUntil.current = at + (canAnimate ? TIME.trick : GUARD_MS);

    const spin = now.spin - TRICKS[id].cost;
    const next = doTrick(play, id, now.request);
    const ending = !canDoAny(spin, next.play.done);

    apply({
      spin,
      play: next.play,
      ending,
      score: now.score + next.points,
      tricks: now.tricks + 1,
      focus: ending ? now.focus : focusOn('trick'),
      notice: t.dance.did(t.tricks[id], next.points, spin)
    });

    if (!ending) return;

    if (canAnimate) after(TIME.end, finish);
    else finish();
  };

  /** Se ocultó la página o se detuvieron las animaciones a mitad de camino. */
  const interrupt = () => {
    const now = stateRef.current;

    // La aguja a medias no cuenta; lo que ya salió de la mano sigue su camino de una vez
    if (now.phase === 'aim') stop();
    else if (now.phase === 'throw') land();
    else if (now.phase === 'dance' && now.ending) finish();
  };
  const interruptRef = useRef(interrupt);
  interruptRef.current = interrupt;

  useEffect(() => {
    if (!canAnimate) interruptRef.current();
  }, [canAnimate]);

  useEffect(() => {
    const onHide = () => document.hidden && interruptRef.current();

    document.addEventListener('visibilitychange', onHide);

    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  const pickMode = (next: Mode) => {
    if (stateRef.current.phase === 'ready') apply({ mode: next, notice: t.ready.how[next] });
  };

  /** Tras enredarse la pita: la misma pregunta, sin la respuesta descartada. */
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

      release();
      apply({ phase: 'done', spin: 0, focus: focusOn('summary'), notice: t.summary.ranks[summary.rank] });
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

  const restart = () => {
    clearTimer();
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

  /** Los números responden (también las letras) y eligen el truco, con el foco dentro del juego. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = stateRef.current;
    const number = Number(event.key) - 1;

    if (now.phase === 'dance') {
      const id = TRICK_IDS[number];

      if (!id) return;

      event.preventDefault();
      trick(id);
      return;
    }

    if (now.phase !== 'ask') return;

    const letter = 'abcd'.indexOf(event.key.toLowerCase());
    const slot = letter >= 0 ? letter : number;

    if (!Number.isInteger(slot) || slot < 0 || slot >= now.options.length) return;

    event.preventDefault();
    answer(slot);
  };

  // Papelitos al completar los cuatro trucos
  useGSAP(
    () => {
      const fx = fxRef.current;
      const scene = rootRef.current?.querySelector('[data-scene]');
      const { play, phase } = stateRef.current;

      if (phase !== 'result' || !play?.full || !canAnimate || !fx || !scene) return;

      const at = centerIn(scene.getBoundingClientRect(), fx.getBoundingClientRect());

      burst(
        fx,
        { x: at.x, y: at.y - 30 },
        { className: css.spark, colors: FX_COLORS, shapes: CONFETTI, count: 26, reach: [40, 170], gravity: 120 }
      );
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
      } else if (to === 'start' || to === 'throw' || to === 'flight' || to === 'trick') {
        // Se ven el patio y lo que hay para hacer
        const refs = { start: startRef, throw: throwRef, flight: flyRef, trick: trickRef };

        focusSpan(refs[to].current, scene, mat);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        // Tras el turno basta con ver lo que pasó; lo aprendido queda debajo
        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'spin', label: t.hud.spin, icon: 'spin' as const, value: state.spin },
    { id: 'tricks', label: t.hud.tricks, icon: 'trick' as const, value: state.tricks }
  ];

  return (
    <div ref={rootRef} className={`${css.trompo} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <TrompoIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <TrompoScene key={state.game} phase={state.phase} play={state.play} spin={state.spin} />

        <TrompoMat
          phase={state.phase}
          mode={mode}
          canSwing={canAnimate}
          wax={state.wax}
          request={state.request}
          aim={state.aim}
          sweep={sweepFor(state.at, total)}
          spin={state.spin}
          done={state.play?.done ?? []}
          tricks={state.tricks}
          full={state.full}
          startRef={startRef}
          throwRef={throwRef}
          flyRef={flyRef}
          trickRef={trickRef}
          onMode={pickMode}
          onStart={start}
          onThrow={throwNow}
          onStop={stop}
          onTrick={trick}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <TrompoSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <TrompoCard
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

GameTrompo.Init = TrompoInit;

export { GameTrompo };
