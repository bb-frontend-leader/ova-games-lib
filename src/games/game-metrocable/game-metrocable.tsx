import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { FX_COLORS, i18n } from './lib/constant';
import {
  isStreak,
  makeSegment,
  meters,
  originOf,
  passes,
  plain,
  pointsFor,
  prizeFor,
  rankOf,
  SCORE,
  SPOTS,
  START,
  startTurn,
  survey,
  toSpan
} from './lib/line';
import { MetroCard } from './metro-card';
import { MetroDesk } from './metro-desk';
import { MetroIcon } from './metro-icons';
import { MetroInit } from './metro-init';
import { MetroScene } from './metro-scene';
import { MetroSummary } from './metro-summary';

import type { FocusTarget, MetroQuestion, MetroResult, MetroSummary as Summary, State } from './types/types';

import css from './game-metrocable.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la escena. */
const RESULT_MS = { final: 1500, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni construye sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

/** Lo que se reinicia en cada tramo. */
const blank = (): Pick<State, 'spot' | 'discarded' | 'measured' | 'tried'> => ({
  spot: null,
  discarded: [],
  measured: [],
  tried: 0
});

const createState = (questions: MetroQuestion[]): State => ({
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
  line: [],
  segment: makeSegment(),
  prize: 0,
  bonus: 0,
  clean: 0,
  eye: 0,
  builds: 0,
  surveys: 0,
  arrived: false,
  focus: null,
  notice: ''
});

const summaryOf = (questions: MetroQuestion[], state: State): Summary => {
  const end = state.line.length ? state.line[state.line.length - 1].to : START;

  return {
    score: state.score,
    total: questions.length,
    firstTry: state.firstTry,
    attempts: state.attempts,
    towers: state.line.length,
    clean: state.clean,
    eye: state.eye,
    builds: state.builds,
    surveys: state.surveys,
    rise: meters(START.y - end.y),
    length: meters(end.x - START.x),
    rank: rankOf(state.firstTry, state.clean, questions.length)
  };
};

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: MetroQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que las cabinas lleguen arriba, para no taparlas con un modal.
   */
  onResult?: (result: MetroResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al informe, con las cifras de la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof MetroInit;
};

/**
 * El metrocable: cada acierto construye un tramo ladera arriba.
 *
 * - Hay tres sitios posibles para la torre y solo en uno el cable deja pasar la cabina sin tocar nada.
 * - Se puede medir un sitio antes de construir; acertar a ojo da puntos de más.
 * - Si la cabina choca, ese sitio se descarta y se escoge otro. Un error de pregunta solo descarta la respuesta.
 * - Al construir el último tramo las cabinas recorren toda la línea.
 */
const GameMetrocable: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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
  const spotRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El último acierto de la partida, a la espera de que las cabinas lleguen. */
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

  const goalOf = (at: number) => (at === total - 1 ? 'station' : 'tower');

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
    const result: MetroResult = {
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

    const goal = goalOf(now.at);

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
        t.right.title[goal],
        t.right.got[goal]
      ])
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** Tras un error de pregunta, la misma sin esa respuesta; tras un choque, a escoger otro sitio. */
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
      phase: 'site',
      spot: null,
      turn: now.turn + 1,
      focus: focusOn('spot'),
      notice: speak([t.site.title[goalOf(now.at)], t.site.pick])
    });
  };

  /** Pasa a la ladera, al tramo siguiente o al recorrido final. */
  const advance = () => {
    const now = stateRef.current;

    if ((now.phase !== 'right' && now.phase !== 'placed') || !ready()) return;

    flush();

    if (now.phase === 'right') {
      apply({
        phase: 'site',
        turn: now.turn + 1,
        focus: focusOn('spot'),
        notice: speak([t.site.title[goalOf(now.at)], t.site.help])
      });
      return;
    }

    if (now.spot === null) return;

    const line = [...now.line, toSpan(now.segment, now.spot, originOf(now.line))];

    if (now.at === total - 1) {
      apply({
        phase: 'ride',
        line,
        turn: now.turn + 1,
        focus: focusOn('next'),
        notice: speak([t.ride.title, t.ride.going])
      });
      return;
    }

    const at = now.at + 1;

    apply({
      ...startTurn(questions[at]),
      ...blank(),
      phase: 'ask',
      at,
      line,
      segment: makeSegment(),
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(at)
    });
  };

  /** Lo que se sabe de un sitio ya medido. */
  const verdictOf = (now: State, spot: number) => {
    const result = survey(now.segment, spot);

    return passes(result)
      ? t.site.fits(SPOTS[spot], meters(result.clearance))
      : t.site.hits(SPOTS[spot], t.things[result.hit!]);
  };

  const select = (spot: number) => {
    const now = stateRef.current;

    if (now.phase !== 'site' || spot < 0 || spot >= now.segment.spots.length) return;
    if (now.discarded.includes(spot) || now.spot === spot || !ready()) return;

    apply({
      spot,
      notice: speak([t.site.picked(SPOTS[spot]), now.measured.includes(spot) ? verdictOf(now, spot) : ''])
    });
  };

  /** Medir el sitio escogido: se ve por dónde pasaría el cable. */
  const measure = () => {
    const now = stateRef.current;

    if (now.phase !== 'site' || now.spot === null || now.measured.includes(now.spot) || !ready()) return;

    apply({
      measured: [...now.measured, now.spot],
      surveys: now.surveys + 1,
      notice: verdictOf(now, now.spot)
    });
  };

  const build = () => {
    const now = stateRef.current;

    if (now.phase !== 'site' || now.spot === null || now.discarded.includes(now.spot) || !ready()) return;

    flush();
    apply({ phase: 'build', tried: now.tried + 1, builds: now.builds + 1, notice: t.building });
  };

  /** La cabina de prueba terminó su recorrido (o chocó). */
  const built = () => {
    const now = stateRef.current;

    if (now.phase !== 'build' || now.spot === null) return;

    const result = survey(now.segment, now.spot);

    if (!passes(result)) {
      apply({
        phase: 'failed',
        discarded: [...now.discarded, now.spot],
        turn: now.turn + 1,
        focus: focusOn('continue'),
        notice: speak([t.crashed[result.hit!], t.failed.text(SPOTS[now.spot])])
      });
      return;
    }

    const prize = prizeFor(now.tried);
    /** Acertar a la primera sin haber medido ningún sitio. */
    const bonus = now.tried === 1 && !now.measured.length ? SCORE.eye : 0;
    const title = now.at === total - 1 ? t.placed.station : t.placed.tower(now.at + 1);

    apply({
      phase: 'placed',
      prize,
      bonus,
      score: now.score + prize + bonus,
      clean: now.clean + (now.tried === 1 ? 1 : 0),
      eye: now.eye + (bonus ? 1 : 0),
      turn: now.turn + 1,
      focus: focusOn('next'),
      notice: speak([title, `+${prize + bonus}`, bonus ? t.placed.eye(bonus) : ''])
    });
  };

  /** Las cabinas llegaron arriba. */
  const rode = () => {
    const now = stateRef.current;

    if (now.phase !== 'ride' || now.arrived) return;

    apply({ arrived: true, notice: t.ride.arrived });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  const finish = () => {
    const now = stateRef.current;

    if (now.phase !== 'ride' || !ready()) return;

    flush();

    const summary = summaryOf(questions, now);

    release();
    apply({
      phase: 'done',
      turn: now.turn + 1,
      focus: focusOn('summary'),
      notice: speak([t.summary.ranks[summary.rank], t.summary.text(summary.length, summary.rise)])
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

  /** Los números (y las letras) responden; en la ladera escogen el sitio. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const { phase, options, segment } = stateRef.current;

    if (phase !== 'ask' && phase !== 'site') return;

    const letter = 'abcdef'.indexOf(event.key.toLowerCase());
    const choice = letter >= 0 ? letter : Number(event.key) - 1;
    const count = phase === 'ask' ? options.length : segment.spots.length;

    if (!Number.isInteger(choice) || choice < 0 || choice >= count) return;

    event.preventDefault();

    if (phase === 'ask') answer(choice);
    else select(choice);
  };

  const done = state.phase === 'done';
  const standing = state.phase === 'placed' && state.spot !== null;
  const spans = state.line.length + (standing ? 1 : 0);
  /** Hasta dónde ha llegado la línea. */
  const top = standing
    ? toSpan(state.segment, state.spot!, originOf(state.line)).to
    : state.line.length
      ? state.line[state.line.length - 1].to
      : START;
  const hit = state.phase === 'failed' && state.spot !== null ? survey(state.segment, state.spot).hit : null;

  // Fiesta en lo alto cuando se levanta una torre y cuando llegan las cabinas
  const party = state.phase === 'placed' ? 'tower' : state.arrived && state.phase === 'ride' ? 'summit' : null;

  useGSAP(
    () => {
      const fx = fxRef.current;
      const target = rootRef.current?.querySelector(party === 'summit' ? '[data-train="0"]' : '[data-top]');

      if (!party || !canAnimate || !fx || !target) return;

      burst(fx, centerIn(target.getBoundingClientRect(), fx.getBoundingClientRect()), {
        className: css.spark,
        colors: FX_COLORS,
        shapes: CONFETTI,
        count: party === 'summit' ? 40 : 18,
        reach: party === 'summit' ? [50, 170] : [30, 90],
        gravity: 80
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
      const scene = root?.querySelector('[data-scene]');
      const desk = root?.querySelector('[data-desk]');

      if (to === 'summary') {
        focusSpan(summaryRef.current, summaryRef.current?.closest('section'), summaryRef.current?.closest('section'));
      } else if (to === 'spot') {
        // Se ven la ladera y los sitios
        focusSpan(spotRef.current, scene, desk);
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
    { id: 'towers', label: t.hud.towers, icon: 'tower' as const, value: `${spans}/${total}` },
    { id: 'rise', label: t.hud.rise, icon: 'climb' as const, value: `${meters(START.y - top.y)} m` }
  ];

  return (
    <div ref={rootRef} className={`${css.metro} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <MetroIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <MetroScene
          key={state.game}
          phase={state.phase}
          turn={state.turn}
          at={state.at}
          total={total}
          line={state.line}
          segment={state.segment}
          spot={state.spot}
          discarded={state.discarded}
          measured={state.measured}
          onSelect={select}
          onBuilt={built}
          onRode={rode}
        />

        <MetroDesk
          phase={state.phase}
          at={state.at}
          total={total}
          built={state.line.length}
          segment={state.segment}
          spot={state.spot}
          discarded={state.discarded}
          measured={state.measured}
          spotRef={spotRef}
          onSelect={select}
          onMeasure={measure}
          onBuild={build}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <MetroSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            line={state.line}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <MetroCard
            question={question}
            state={state}
            total={total}
            hit={hit}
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

GameMetrocable.Init = MetroInit;

export { GameMetrocable };
