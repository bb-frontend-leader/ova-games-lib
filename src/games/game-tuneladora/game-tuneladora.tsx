import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import {
  isHazard,
  isStreak,
  makeStretch,
  MIDDLE,
  MOVES,
  plain,
  pointsFor,
  prizeFor,
  rankOf,
  RING,
  rowOf,
  samplesIn,
  SCORE,
  startTurn,
  STEPS,
  tally,
  wayOf
} from './lib/bore';
import { FX, i18n } from './lib/constant';
import { TunnelCard } from './tunnel-card';
import { TunnelDesk } from './tunnel-desk';
import { TunnelIcon } from './tunnel-icons';
import { TunnelInit } from './tunnel-init';
import { TunnelScene } from './tunnel-scene';
import { TunnelSummary } from './tunnel-summary';

import type {
  FocusTarget,
  Move,
  State,
  Stretch,
  TunnelQuestion,
  TunnelResult,
  TunnelSummary as Summary
} from './types/types';

import css from './game-tuneladora.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la escena. */
const RESULT_MS = { final: 1500, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso o excavar: un doble toque no responde ni excava sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

const createState = (questions: TunnelQuestion[]): State => ({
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
  done: [],
  stretch: makeStretch(MIDDLE, questions.length === 1),
  route: [],
  radar: 'full',
  prize: 0,
  clean: 0,
  samples: 0,
  rock: 0,
  water: 0,
  arrived: false,
  focus: null,
  notice: ''
});

const summaryOf = (questions: TunnelQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  length: state.done.length * STEPS * RING,
  clean: state.clean,
  samples: state.samples,
  found: state.done.reduce((sum, { stretch }) => sum + samplesIn(stretch), 0),
  rock: state.rock,
  water: state.water,
  rank: rankOf(state.firstTry, state.clean, questions.length)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: TunnelQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que los vehículos crucen el túnel, para no taparlos con un modal.
   */
  onResult?: (result: TunnelResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al informe, con las cifras de la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof TunnelInit;
};

/**
 * La tuneladora: cada acierto permite excavar un tramo de montaña.
 *
 * - La máquina se guía anillo por anillo (subir, seguir o bajar) sin retroceder.
 * - Hay que esquivar la roca dura y el agua, y se pueden recoger muestras.
 * - Acertar a la primera enciende el radar completo; si no, solo se ven dos anillos por delante.
 * - El último tramo termina en la salida y por el túnel cruzan los primeros vehículos.
 */
const GameTuneladora: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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
  const steerRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  const pressedAt = useRef(0);
  /** El último acierto de la partida, a la espera de que se abra el túnel. */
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

  /** Lo que hay en cada una de las tres direcciones. */
  const aheadOf = (stretch: Stretch, route: number[]) =>
    t.steer.ahead(
      MOVES.map((move) => {
        const way = wayOf(stretch, route, move);
        const what =
          way === 'open' ? t.ground[stretch.cells[route.length][rowOf(stretch, route) + move]] : t.steer.ways[way];

        return `${t.steer.moves[`${move}`].toLowerCase()}, ${what}`;
      }).join('; ')
    );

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
    const result: TunnelResult = {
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

    const radar = first ? 'full' : 'short';

    apply({
      ...counters,
      phase: 'right',
      radar,
      last: { text: chosen.text, points, bonus },
      score: now.score + points + bonus,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('next'),
      notice: speak([
        t.correct,
        bonus ? t.streak(bonus) : '',
        plain(current.explanation ?? ''),
        t.right.title[radar],
        t.right.got[radar],
        now.stretch.exit === null ? '' : t.right.exit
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

  /** Pasa a los mandos, al tramo siguiente o a abrir el túnel. */
  const advance = () => {
    const now = stateRef.current;

    if ((now.phase !== 'right' && now.phase !== 'dug') || !ready()) return;

    flush();

    if (now.phase === 'right') {
      apply({
        phase: 'steer',
        turn: now.turn + 1,
        focus: focusOn('steer'),
        notice: speak([t.steer.title, t.steer.ring(1), aheadOf(now.stretch, now.route)])
      });
      return;
    }

    const done = [...now.done, { stretch: now.stretch, route: now.route }];

    if (now.at === total - 1) {
      apply({
        phase: 'drive',
        done,
        turn: now.turn + 1,
        focus: focusOn('next'),
        notice: speak([t.drive.title, t.drive.going])
      });
      return;
    }

    const at = now.at + 1;

    apply({
      ...startTurn(questions[at]),
      phase: 'ask',
      at,
      done,
      stretch: makeStretch(rowOf(now.stretch, now.route), at === total - 1),
      route: [],
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(at)
    });
  };

  /** Excava el anillo siguiente hacia ese lado. */
  const steer = (move: Move) => {
    const now = stateRef.current;

    if (now.phase !== 'steer' || !ready() || performance.now() - pressedAt.current < GUARD_MS) return;

    const way = wayOf(now.stretch, now.route, move);

    if (way !== 'open') {
      apply({ notice: speak([`${t.steer.moves[`${move}`]}: ${t.steer.waysLong[way]}`]) });
      return;
    }

    flush();
    pressedAt.current = performance.now();
    apply({ phase: 'move', route: [...now.route, rowOf(now.stretch, now.route) + move], notice: '' });
  };

  /** La máquina terminó un anillo. */
  const moved = () => {
    const now = stateRef.current;

    if (now.phase !== 'move') return;

    const ground = now.stretch.cells[now.route.length - 1][rowOf(now.stretch, now.route)];
    const sample = ground === 'sample' ? SCORE.sample : 0;
    const counters = {
      samples: now.samples + (sample ? 1 : 0),
      rock: now.rock + (ground === 'rock' ? 1 : 0),
      water: now.water + (ground === 'water' ? 1 : 0)
    };

    if (now.route.length < STEPS) {
      apply({
        ...counters,
        phase: 'steer',
        score: now.score + sample,
        notice: speak([t.bored[ground], t.steer.ring(now.route.length + 1), aheadOf(now.stretch, now.route)])
      });
      return;
    }

    const hits = tally(now.stretch, now.route);
    const wounds = hits.rock + hits.water;
    const prize = prizeFor(wounds);

    apply({
      ...counters,
      phase: 'dug',
      prize,
      score: now.score + sample + prize,
      clean: now.clean + (wounds ? 0 : 1),
      turn: now.turn + 1,
      focus: focusOn('next'),
      notice: speak([
        t.bored[ground],
        wounds ? t.dug.hit : t.dug.clean,
        wounds ? t.dug.hits(hits.rock, hits.water) : '',
        t.dug.samples(hits.sample),
        `+${prize}`
      ])
    });
  };

  /** Los vehículos cruzaron el túnel. */
  const drove = () => {
    const now = stateRef.current;

    if (now.phase !== 'drive' || now.arrived) return;

    apply({ arrived: true, notice: t.drive.arrived });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  const finish = () => {
    const now = stateRef.current;

    if (now.phase !== 'drive' || !ready()) return;

    flush();

    const summary = summaryOf(questions, now);

    release();
    apply({
      phase: 'done',
      turn: now.turn + 1,
      focus: focusOn('summary'),
      notice: speak([t.summary.ranks[summary.rank], t.summary.text(summary.length)])
    });
    onFinish?.(summary);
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

  /** Los números (y las letras) responden; con los mandos, las flechas guían la máquina. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const { phase, options } = stateRef.current;
    const key = event.key.toLowerCase();

    if (phase === 'steer' || phase === 'move') {
      const move = (
        { arrowup: -1, w: -1, '1': -1, arrowright: 0, d: 0, '2': 0, arrowdown: 1, s: 1, '3': 1 } as Record<string, Move>
      )[key];

      if (move === undefined) return;

      event.preventDefault(); // Las flechas no desplazan la página mientras se excava
      if (!event.repeat) steer(move);
      return;
    }

    if (phase !== 'ask' || event.repeat) return;

    const letter = 'abcdef'.indexOf(key);
    const choice = letter >= 0 ? letter : Number(key) - 1;

    if (!Number.isInteger(choice) || choice < 0 || choice >= options.length) return;

    event.preventDefault();
    answer(choice);
  };

  const done = state.phase === 'done';
  const finished = done || state.phase === 'drive';
  /** Anillos ya instalados (el que se está excavando todavía no cuenta). */
  const rings = finished
    ? state.done.length * STEPS
    : state.done.length * STEPS + state.route.length - (state.phase === 'move' ? 1 : 0);

  // Chispas, agua o brillo según lo que encontró la máquina, y fiesta al terminar
  const found = state.route.length
    ? state.stretch.cells[state.route.length - 1][rowOf(state.stretch, state.route)]
    : null;
  const party = state.arrived && state.phase === 'drive';
  const blast = party
    ? 'party'
    : (state.phase === 'steer' || state.phase === 'dug') && found && found !== 'soil'
      ? `${state.done.length}-${state.route.length}`
      : null;

  useGSAP(
    () => {
      const fx = fxRef.current;
      const target = rootRef.current?.querySelector(party ? '[data-train="0"]' : '[data-cutter]');

      if (!blast || !canAnimate || !fx || !target || (!party && !found)) return;

      burst(fx, centerIn(target.getBoundingClientRect(), fx.getBoundingClientRect()), {
        className: css.spark,
        colors: party ? FX.party : FX[found!],
        shapes: CONFETTI,
        count: party ? 40 : 18,
        reach: party ? [50, 170] : [26, 80],
        gravity: found && isHazard(found) ? 90 : 60
      });
    },
    { scope: rootRef, dependencies: [blast, canAnimate] }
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
      } else if (to === 'steer') {
        // Se ven la montaña y los mandos
        focusSpan(steerRef.current, scene, desk);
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
    { id: 'length', label: t.hud.length, icon: 'ruler' as const, value: `${rings * RING} m` },
    { id: 'samples', label: t.hud.samples, icon: 'gem' as const, value: state.samples }
  ];

  return (
    <div ref={rootRef} className={`${css.tunnel} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <TunnelIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <TunnelScene
          key={state.game}
          phase={state.phase}
          turn={state.turn}
          total={total}
          done={state.done}
          stretch={state.stretch}
          route={state.route}
          radar={state.radar}
          onTap={steer}
          onMoved={moved}
          onDrove={drove}
        />

        <TunnelDesk
          phase={state.phase}
          at={state.at}
          total={total}
          built={state.done.length}
          stretch={state.stretch}
          route={state.route}
          radar={state.radar}
          steerRef={steerRef}
          onSteer={steer}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <TunnelSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            done={state.done}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <TunnelCard
            question={question}
            state={state}
            total={total}
            answerRef={answerRef}
            actionRef={actionRef}
            onAnswer={answer}
            onContinue={proceed}
            onNext={advance}
            onFinish={finish}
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

GameTuneladora.Init = TunnelInit;

export { GameTuneladora };
