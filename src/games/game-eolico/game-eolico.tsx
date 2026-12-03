import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { FX, i18n } from './lib/constant';
import {
  bestGain,
  forecast,
  isStreak,
  makeField,
  plain,
  pointsFor,
  powersOf,
  rankOf,
  SCORE,
  sectorsFor,
  shadeOf,
  sizeOf,
  startCell,
  startTurn,
  totalOf,
  windOf
} from './lib/wind';
import { WindCard } from './wind-card';
import { WindDesk } from './wind-desk';
import { WindIcon } from './wind-icons';
import { WindInit } from './wind-init';
import { WindScene } from './wind-scene';
import { WindReport } from './wind-summary';

import type { FocusTarget, Sector, State, WindQuestion, WindResult, WindSummary } from './types/types';

import css from './game-eolico.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la escena. */
const RESULT_MS = { final: 1500, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni instala sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?:…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

/** El terreno nuevo de un sector. */
const startSector = (
  sector: number,
  total: number
): Pick<State, 'sector' | 'wind' | 'cells' | 'goal' | 'turbines' | 'selected' | 'cursor' | 'build'> => {
  const wind = windOf(sector);
  const { cells, goal } = makeField(wind, sizeOf(sector, total));

  return { sector, wind, cells, goal, turbines: [], selected: null, cursor: startCell(cells), build: null };
};

const createState = (questions: WindQuestion[]): State => ({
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
  big: false,
  ...startSector(0, questions.length),
  sectors: [],
  best: 0,
  bigs: 0,
  lit: false,
  focus: null,
  notice: ''
});

const energyOf = (sectors: Sector[]) => sectors.reduce((sum, { total }) => sum + total, 0);

const summaryOf = (questions: WindQuestion[], state: State): WindSummary => {
  const met = state.sectors.filter((sector) => sector.met).length;
  const sectors = sectorsFor(questions.length);

  return {
    score: state.score,
    total: questions.length,
    firstTry: state.firstTry,
    attempts: state.attempts,
    energy: energyOf(state.sectors),
    met,
    sectors,
    best: state.best,
    big: state.bigs,
    rank: rankOf(state.firstTry, questions.length, met, sectors)
  };
};

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: WindQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que el parque quede encendido, para no taparlo con un modal.
   */
  onResult?: (result: WindResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al informe, con las cifras de la partida. */
  onFinish?: (summary: WindSummary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof WindInit;
};

/**
 * Parque eólico en La Guajira: cada acierto entrega un aerogenerador.
 *
 * - Acertar a la primera da una torre grande; si no, una mediana.
 * - Se ubica en el terreno: cada molino deja una estela que le quita viento a los que quedan detrás.
 * - Cada sector tiene hasta cinco molinos, su propio viento y una meta de energía.
 * - Al final el parque se enciende al atardecer y la energía llega al pueblo.
 */
const GameEolico: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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
  /** El último acierto de la partida, a la espera de que el parque quede encendido. */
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

    if (now.phase !== 'ask' || !chosen || now.crossed.includes(option) || !ready()) return;

    flush(); // Un resultado en espera se entrega antes de la siguiente respuesta

    const ok = chosen.ok;
    const previous = now.tries[current.id] ?? 0;
    const first = ok && previous === 0;
    const streak = first ? now.streak + 1 : 0;
    const points = ok ? pointsFor(first) : 0;
    const bonus = isStreak(streak) ? SCORE.streak : 0;
    const result: WindResult = {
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

    const size = first ? 'big' : 'mid';

    apply({
      ...counters,
      phase: 'right',
      big: first,
      selected: null,
      build: null,
      last: { text: chosen.text, points, bonus },
      score: now.score + points + bonus,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('next'),
      notice: speak([
        t.correct,
        bonus ? t.streak(bonus) : '',
        plain(current.explanation ?? ''),
        t.right.title[size],
        t.right.got[size]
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

  /** Pasa al terreno, a la pregunta siguiente o al atardecer. */
  const advance = () => {
    const now = stateRef.current;

    if ((now.phase !== 'right' && now.phase !== 'built') || !ready()) return;

    flush();

    if (now.phase === 'right') {
      apply({
        phase: 'place',
        selected: null,
        cursor: startCell(now.cells, now.turbines),
        turn: now.turn + 1,
        focus: focusOn('map'),
        notice: speak([t.place.title, t.wind[now.wind].name, t.wind[now.wind].wake, t.place.keys])
      });
      return;
    }

    if (now.at === total - 1) {
      apply({
        phase: 'dusk',
        turn: now.turn + 1,
        focus: focusOn('next'),
        notice: speak([t.dusk.title, t.dusk.going])
      });
      return;
    }

    const at = now.at + 1;
    // Si el sector quedó completo, la siguiente pregunta ya es en un terreno nuevo
    const ground = now.build?.sector ? startSector(now.sector + 1, total) : null;

    apply({
      ...startTurn(questions[at]),
      ...ground,
      phase: 'ask',
      at,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: speak([
        ground ? speak([t.desk.sector(ground.sector + 1, sectorsFor(total)), t.wind[ground.wind].name]) : '',
        questionNotice(at)
      ])
    });
  };

  /** Pone el aerogenerador en la casilla que se está estudiando. */
  const install = () => {
    const now = stateRef.current;

    if (now.phase !== 'place' || !ready()) return;

    const cell = now.selected;

    if (cell === null) {
      apply({ notice: t.desk.pick });
      return;
    }

    if (performance.now() - pickedAt.current < GUARD_MS) return;

    flush();

    const plan = forecast(now.cells, now.turbines, now.wind, cell, now.big);
    const best = plan.gain >= bestGain(now.cells, now.turbines, now.wind, now.big);
    const turbines = [...now.turbines, { cell, big: now.big }];
    let sector: Sector | null = null;

    if (turbines.length === sizeOf(now.sector, total)) {
      const energy = totalOf(now.cells, turbines, now.wind);

      sector = {
        wind: now.wind,
        cells: now.cells,
        turbines,
        total: energy,
        goal: now.goal,
        met: energy >= now.goal
      };
    }

    const points = Math.max(0, plan.gain) * SCORE.mw + (best ? SCORE.best : 0) + (sector?.met ? SCORE.goal : 0);

    apply({
      phase: 'rise',
      turbines,
      cursor: cell,
      build: { ...plan, best, points, sector },
      focus: focusOn('map'),
      notice: t.desk.installing
    });
  };

  /** Tocar una casilla: la primera vez se estudia; la segunda, se instala ahí. */
  const press = (id: number) => {
    const now = stateRef.current;

    if (now.phase !== 'place' || !ready()) return;

    const cell = now.cells[id];
    const mine = now.turbines.findIndex((turbine) => turbine.cell === id);

    if (cell.block || mine >= 0) {
      apply({
        cursor: id,
        selected: null,
        notice: cell.block ? t.desk.blocked[cell.block] : t.desk.taken(mine + 1)
      });
      return;
    }

    if (now.selected === id) {
      install();
      return;
    }

    pickedAt.current = performance.now();

    const plan = forecast(now.cells, now.turbines, now.wind, id, now.big);
    const shade = shadeOf(now.turbines, now.wind)[id];

    apply({
      cursor: id,
      selected: id,
      notice: speak([
        t.desk.here(cell.row + 1, cell.col + 1),
        t.desk.base(cell.wind),
        now.big ? t.desk.big : '',
        shade ? t.desk.shade(shade) : '',
        t.desk.makes(plan.power),
        ...plan.victims.map(({ number, loss }) => t.desk.hurts(number, loss)),
        t.desk.gain(plan.gain)
      ])
    });
  };

  const moveCursor = (id: number) => {
    if (stateRef.current.phase === 'place') apply({ cursor: id });
  };

  /** La torre quedó en pie: se cuenta lo que sumó. */
  const risen = () => {
    const now = stateRef.current;
    const build = now.build;

    if (now.phase !== 'rise' || !build) return;

    const done = build.sector;

    apply({
      phase: 'built',
      selected: null,
      score: now.score + build.points,
      best: now.best + (build.best ? 1 : 0),
      bigs: now.bigs + (now.big ? 1 : 0),
      sectors: done ? [...now.sectors, done] : now.sectors,
      turn: now.turn + 1,
      focus: focusOn('next'),
      notice: speak([
        t.built[build.gain <= 0 ? 'worse' : build.best ? 'best' : 'done'],
        t.built.power(build.power),
        ...build.victims.map(({ number, loss }) => t.built.victim(number, loss)),
        t.built.gain(build.gain),
        done ? (done.met ? t.sector.met : t.sector.short(done.goal - done.total)) : '',
        `+${build.points}`
      ])
    });
  };

  /** La energía llegó al pueblo. */
  const lit = () => {
    const now = stateRef.current;

    if (now.phase !== 'dusk' || now.lit) return;

    apply({ lit: true, notice: t.dusk.arrived });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  const finish = () => {
    const now = stateRef.current;

    if (now.phase !== 'dusk' || !ready()) return;

    flush();

    const summary = summaryOf(questions, now);

    release();
    apply({
      phase: 'done',
      turn: now.turn + 1,
      focus: focusOn('summary'),
      notice: speak([
        t.summary.ranks[summary.rank],
        t.summary.text(
          now.sectors.reduce((sum, sector) => sum + sector.turbines.length, 0),
          summary.energy
        )
      ])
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

  /** Los números (y las letras) responden. En el terreno las flechas las atiende cada casilla. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const { phase, options } = stateRef.current;

    if (phase !== 'ask' || event.repeat) return;

    const letter = 'abcdef'.indexOf(event.key.toLowerCase());
    const choice = letter >= 0 ? letter : Number(event.key) - 1;

    if (!Number.isInteger(choice) || choice < 0 || choice >= options.length) return;

    event.preventDefault();
    answer(choice);
  };

  const done = state.phase === 'done';

  // Destello en el mejor sitio, y fiesta cuando el pueblo se enciende
  const party = state.lit && state.phase === 'dusk';
  const blast = party ? 'party' : state.phase === 'built' && state.build?.best ? `${state.at}` : null;

  useGSAP(
    () => {
      const fx = fxRef.current;
      const target = rootRef.current?.querySelector(party ? '[data-town]' : `[data-cell="${state.build?.cell}"]`);

      if (!blast || !canAnimate || !fx || !target) return;

      burst(fx, centerIn(target.getBoundingClientRect(), fx.getBoundingClientRect()), {
        className: css.spark,
        colors: party ? FX.party : FX.build,
        shapes: CONFETTI,
        count: party ? 40 : 18,
        reach: party ? [50, 170] : [30, 84],
        gravity: party ? 60 : -30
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

      if (to === 'summary') {
        focusSpan(summaryRef.current, summaryRef.current?.closest('section'), summaryRef.current?.closest('section'));
      } else if (to === 'map') {
        // Se ven el terreno y el estudio de la casilla
        const cell = root?.querySelector<HTMLElement>(`[data-cell="${stateRef.current.cursor}"]`) ?? null;

        focusSpan(cell, scene, root?.querySelector('[data-desk]'));
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const evening = state.phase === 'dusk' || done;
  // Lo que ya produce el parque (mientras sube una torre, sin ella)
  const standing = state.phase === 'rise' ? state.turbines.slice(0, -1) : state.turbines;
  const closed = state.sectors.length > state.sector;
  const energy = energyOf(state.sectors) + (closed ? 0 : totalOf(state.cells, standing, state.wind));
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'energy', label: t.hud.energy, icon: 'bolt' as const, value: t.mw(energy) },
    {
      id: 'goal',
      label: evening ? t.summary.goals : t.hud.goal,
      icon: 'flag' as const,
      value: evening ? `${state.sectors.filter(({ met }) => met).length}/${state.sectors.length}` : t.mw(state.goal)
    }
  ];
  const mills = evening
    ? state.sectors.flatMap((sector) => {
        const powers = powersOf(sector.cells, sector.turbines, sector.wind);

        return sector.turbines.map(({ big }, i) => ({ big, power: powers[i] }));
      })
    : [];

  return (
    <div ref={rootRef} className={`${css.eolico} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <WindIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <WindScene
          key={state.game}
          phase={state.phase}
          turn={state.turn}
          sector={state.sector}
          wind={state.wind}
          cells={state.cells}
          turbines={state.turbines}
          selected={state.selected}
          cursor={state.cursor}
          build={state.build}
          big={state.big}
          mills={mills}
          lit={state.lit}
          onCell={press}
          onCursor={moveCursor}
          onRisen={risen}
          onLit={lit}
        />

        <WindDesk
          phase={state.phase}
          sector={state.sector}
          sectors={sectorsFor(total)}
          wind={state.wind}
          cells={state.cells}
          turbines={state.turbines}
          goal={state.goal}
          selected={state.selected}
          big={state.big}
          energy={energy}
          onInstall={install}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <WindReport
            questions={questions}
            summary={summaryOf(questions, state)}
            sectors={state.sectors}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <WindCard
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

GameEolico.Init = WindInit;

export { GameEolico };
