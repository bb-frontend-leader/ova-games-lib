import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { ArcoAids, ArcoCard } from './arco-card';
import { ArcoIcon } from './arco-icons';
import { ArcoInit } from './arco-init';
import { ArcoLog } from './arco-log';
import type { Assist } from './arco-scene';
import { ArcoScene } from './arco-scene';
import { BULL, isStreak, LETTERS, plain, pointsFor, rankOf, SCORE, startTurn, STREAK } from './lib/arco';
import { FX, i18n } from './lib/constant';
import type { Point, TargetState } from './lib/physics';
import { aimFor, makeTargets, shoot } from './lib/physics';

import type { ArcoQuestion, ArcoResult, ArcoSummary, FocusTarget, State } from './types/types';

import css from './game-arco.module.css';

const CONFETTI = ['circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)', 'inset(25% 0)'];
/** Lo que se espera antes de entregar un error, para que se vea lo que pasó en el campo. */
const WRONG_MS = 1200;
/** Pausa (ms) tras cambiar de paso: un doble toque no sigue sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?:…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

const createState = (questions: ArcoQuestion[]): State => ({
  phase: 'aim',
  game: 0,
  at: 0,
  ...startTurn(questions[0], 0),
  turn: 0,
  tries: {},
  streak: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  shots: 0,
  misses: 0,
  bullseyes: 0,
  focus: null,
  notice: ''
});

const summaryOf = (questions: ArcoQuestion[], state: State): ArcoSummary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  misses: state.misses,
  bullseyes: state.bullseyes,
  rank: rankOf(state.firstTry, questions.length, state.misses)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: ArcoQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que se pase al marcador.
   */
  onResult?: (result: ArcoResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al marcador, con las cifras de la partida. */
  onFinish?: (summary: ArcoSummary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof ArcoInit;
};

/**
 * El tiro con arco con viento: cada respuesta es un objetivo con letra en el campo. Se apunta, se tensa el arco y se
 * dispara; el viento desvía la flecha, así que hay que apuntar un poco contra él.
 *
 * - Una respuesta equivocada se descarta; una flecha que no da en nada se pierde sin castigo.
 * - Hay ayudas (ver dónde caerá la flecha y apuntar solo a una respuesta).
 */
const GameArco: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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

  const [assist, setAssist] = useState<Assist>({ predict: false, aim: null });
  const [aimTo, setAimTo] = useState<{ n: number; point: Point } | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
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

  const statesOf = (now: State): TargetState[] =>
    now.options.map((_, i) => (now.hit === i ? 'won' : now.crossed.includes(i) ? 'out' : 'live'));

  /** Dispara: la flecha sale con la mira y la tensión de ese momento y se decide al llegar. */
  const fire = (aim: Point, draw: number) => {
    const now = stateRef.current;

    if (now.phase !== 'aim') return;

    flush(); // Un resultado en espera se entrega antes del siguiente disparo

    const shot = shoot(aim, now.wind, draw, makeTargets(statesOf(now), now.spots));
    const id = now.shots + 1;

    apply({ phase: 'flight', flight: { id, shot }, shots: id, missNote: '', notice: t.live.fired });
  };

  /** La respuesta que se golpeó. `ring` mide la puntería (0 en el centro). */
  const answer = (option: number, ring: number) => {
    const now = stateRef.current;
    const current = questions[now.at];
    const chosen = now.options[option];

    if (!chosen || now.crossed.includes(option)) return;

    const ok = chosen.ok;
    const previous = now.tries[current.id] ?? 0;
    const first = ok && previous === 0;
    const streak = first ? now.streak + 1 : 0;
    const points = ok ? pointsFor(first) : 0;
    const bonus = isStreak(streak) ? SCORE.streak : 0;
    const bull = ok && ring <= BULL ? SCORE.bull : 0;
    const result: ArcoResult = {
      result: ok,
      question: current.id,
      option: chosen.text,
      attempts: previous + 1,
      points: points + bonus + bull
    };
    const counters = {
      tries: { ...now.tries, [current.id]: previous + 1 },
      streak,
      attempts: now.attempts + 1,
      flight: null,
      turn: now.turn + 1
    };
    const deliver = () => onResult?.(result);

    if (!ok) {
      if (assist.aim === option) setAssist((prev) => ({ ...prev, aim: null }));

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
      last: { text: chosen.text, points, bonus, bull },
      score: now.score + points + bonus + bull,
      firstTry: now.firstTry + (first ? 1 : 0),
      bullseyes: now.bullseyes + (bull ? 1 : 0),
      focus: focusOn('continue'),
      notice: speak([
        t.correct,
        bull ? t.right.bull : '',
        bonus ? t.streak(bonus) : '',
        plain(current.explanation ?? '')
      ])
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** La flecha llegó: da en un objetivo (se responde) o se pierde. */
  const landed = (id: number) => {
    const now = stateRef.current;

    if (now.phase !== 'flight' || now.flight?.id !== id) return;

    const { shot } = now.flight;

    if (shot.hit) {
      answer(shot.hit.index, shot.hit.ring);
      return;
    }

    // Se perdió: se dice dónde cayó respecto al objetivo más cercano
    const live = makeTargets(statesOf(now), now.spots).filter((target) => target.state === 'live');
    const near = live.sort(
      (a, b) =>
        Math.hypot(a.x - shot.impact.x, a.y - shot.impact.y) - Math.hypot(b.x - shot.impact.x, b.y - shot.impact.y)
    )[0];
    const dx = near ? shot.impact.x - near.x : 0;
    const dy = near ? shot.impact.y - near.y : 0;
    const where =
      Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? t.where.left : t.where.right) : dy < 0 ? t.where.above : t.where.below;
    const missNote = t.miss(where);

    apply({ phase: 'aim', flight: null, misses: now.misses + 1, missNote, notice: speak([missNote]) });
  };

  /** Tras un error, la misma pregunta sin esa respuesta. */
  const proceed = () => {
    const now = stateRef.current;

    if (now.phase !== 'wrong' || !ready()) return;

    flush();
    onReset?.();
    apply({
      phase: 'aim',
      slip: null,
      turn: now.turn + 1,
      focus: focusOn('scene'),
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
    const next = startTurn(questions[at], at);

    setAssist((prev) => ({ ...prev, aim: null }));
    apply({
      ...next,
      phase: 'aim',
      at,
      turn: now.turn + 1,
      focus: focusOn('scene'),
      notice: speak([questionNotice(at), t.live.wind(windName(next.wind))])
    });
  };

  const windName = (wind: number) => (wind === 0 ? t.wind.calm : wind < 0 ? t.wind.left(-wind) : t.wind.right(wind));

  const restart = () => {
    flush();
    held.current = null;
    onReset?.();

    const now = stateRef.current;
    const fresh = createState(questions);

    setAssist((prev) => ({ ...prev, aim: null }));
    apply({
      ...fresh,
      game: now.game + 1,
      turn: now.turn + 1,
      focus: focusOn('scene'),
      notice: `${t.live.restart} ${questionNotice(0)}`
    });
  };

  const onAssist = (next: Partial<Assist>) => {
    setAssist((prev) => ({ ...prev, ...next }));

    if (next.aim !== undefined && next.aim !== null) {
      const now = stateRef.current;
      const target = makeTargets(statesOf(now), now.spots)[next.aim];

      if (target) setAimTo((prev) => ({ n: (prev?.n ?? 0) + 1, point: aimFor(target, now.wind, 1) }));
    }
  };

  const done = state.phase === 'done';

  // Fiesta sobre el campo al acertar
  const party = state.phase === 'correct' ? `${state.at}` : null;

  useGSAP(
    () => {
      const fx = fxRef.current;
      const scene = sceneRef.current;

      if (!party || !canAnimate || !fx || !scene) return;

      const from = scene.getBoundingClientRect();
      const to = fx.getBoundingClientRect();

      burst(
        fx,
        { x: from.left - to.left + from.width / 2, y: from.top - to.top + from.height * 0.4 },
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
      } else if (to === 'scene') {
        focusSpan(sceneRef.current, stage, stage);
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
  const letters = useMemo(() => state.options.map((_, i) => LETTERS[i].toUpperCase()), [state.options]);

  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'streak', label: t.hud.streak, icon: 'bolt' as const, value: `${state.streak % STREAK}/${STREAK}` },
    { id: 'arrows', label: t.hud.arrows, icon: 'arrows' as const, value: String(state.shots) }
  ];

  return (
    <div ref={rootRef} className={`${css.arco} ${addClass ?? ''}`} data-phase={state.phase}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <ArcoIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <ArcoScene
          key={state.game}
          phase={state.phase}
          states={targets}
          spots={state.spots}
          letters={letters}
          wind={state.wind}
          flight={state.flight}
          assist={assist}
          aimTo={aimTo}
          turnKey={`${state.game}-${state.at}`}
          banner={state.phase === 'aim' ? state.missNote : ''}
          onFire={fire}
          onLanded={landed}
          sceneRef={sceneRef}
          top={
            done ? null : (
              <div className={css.console}>
                <ArcoCard
                  question={question}
                  state={state}
                  total={total}
                  actionRef={actionRef}
                  onContinue={proceed}
                  onNext={advance}
                />

                <ArcoAids state={state} assist={assist} onAssist={onAssist} />
              </div>
            )
          }
        />
      </div>

      {done && (
        <div className={css.console}>
          <ArcoLog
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

GameArco.Init = ArcoInit;

export { GameArco };
