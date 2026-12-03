import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { DiveCard } from './dive-card';
import { DiveDesk } from './dive-desk';
import { DiveIcon } from './dive-icons';
import { DiveInit } from './dive-init';
import { DiveScene } from './dive-scene';
import { DiveSummary } from './dive-summary';
import { FX, i18n } from './lib/constant';
import {
  ALBUM,
  DEPTHS,
  DOWN,
  isStranded,
  isStreak,
  pickSpecies,
  plain,
  pointsFor,
  rankOf,
  riskOf,
  SCORE,
  spend,
  startTurn,
  surface,
  TANK,
  UP,
  waterOf,
  wayOf
} from './lib/dive';

import type { DiveQuestion, DiveResult, DiveSummary as Summary, FocusTarget, Move, State } from './types/types';

import css from './game-buceo.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la escena. */
const RESULT_MS = { final: 1500, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni baja sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?:…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

const createState = (questions: DiveQuestion[]): State => ({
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
  tank: 'full',
  air: 0,
  depth: 0,
  spent: 0,
  water: 'normal',
  seen: [],
  rescue: false,
  dives: [],
  album: [],
  arrived: false,
  focus: null,
  notice: ''
});

const summaryOf = (questions: DiveQuestion[], state: State): Summary => {
  const safe = state.dives.filter(({ outcome }) => outcome === 'safe').length;

  return {
    score: state.score,
    total: questions.length,
    firstTry: state.firstTry,
    attempts: state.attempts,
    safe,
    rescues: state.dives.filter(({ outcome }) => outcome === 'rescue').length,
    deepest: Math.max(0, ...state.dives.map(({ depth }) => DEPTHS[depth])),
    photos: state.dives.reduce((sum, { outcome, seen }) => sum + (outcome === 'rescue' ? 0 : seen.length), 0),
    species: state.album.length,
    rank: rankOf(state.firstTry, safe, questions.length)
  };
};

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: DiveQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que el bote llegue a la isla, para no taparlo con un modal.
   */
  onResult?: (result: DiveResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar a la bitácora, con las cifras de la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof DiveInit;
};

/**
 * Buceo en Providencia: cada acierto permite hacer una inmersión.
 *
 * - Acertar a la primera llena el tanque; si no, queda a medias.
 * - Se baja nivel por nivel fotografiando especies: más hondo, más puntos, y cada bajada gasta distinto.
 * - Las fotos solo cuentan al volver al bote; sin aire para subir hay rescate y se pierden.
 * - Al final el bote regresa a la isla y se abre la bitácora.
 */
const GameBuceo: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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
  const downRef = useRef<HTMLButtonElement>(null);
  const upRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  const pressedAt = useRef(0);
  /** El último acierto de la partida, a la espera de que el bote llegue a la isla. */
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

  /** Lo que se puede hacer desde un nivel, con lo que cuesta. */
  const optionsOf = (depth: number, air: number) => {
    const down = wayOf(depth, air, 'down');
    const next = depth + 1;
    const danger = down === 'open' ? riskOf(depth, air) : null;

    return speak([
      t.desk.bar(air),
      depth ? `${t.desk.toSurface(UP[depth])}` : '',
      down === 'open' && danger
        ? `${t.desk.down(DEPTHS[next])}: ${t.desk.downCost(...DOWN[next])}, ${t.desk.safety(danger.safety, danger.risk)}`
        : down === 'open'
          ? ''
          : `${t.desk.bottom}: ${t.desk.ways[down]}`
    ]);
  };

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
    const result: DiveResult = {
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

    const tank = first ? 'full' : 'short';

    apply({
      ...counters,
      phase: 'right',
      tank,
      air: TANK[tank],
      depth: 0,
      spent: 0,
      water: 'normal',
      seen: [],
      rescue: false,
      last: { text: chosen.text, points, bonus },
      score: now.score + points + bonus,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('next'),
      notice: speak([
        t.correct,
        bonus ? t.streak(bonus) : '',
        plain(current.explanation ?? ''),
        t.right.title[tank],
        t.right.got[tank]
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

  /** Pasa al agua, a la pregunta siguiente o de regreso a la isla. */
  const advance = () => {
    const now = stateRef.current;

    if ((now.phase !== 'right' && now.phase !== 'back') || !ready()) return;

    flush();

    if (now.phase === 'right') {
      apply({
        phase: 'choose',
        turn: now.turn + 1,
        focus: focusOn('down'),
        notice: speak([t.choose.title, t.desk.start, optionsOf(0, now.air)])
      });
      return;
    }

    if (now.at === total - 1) {
      apply({
        phase: 'sail',
        turn: now.turn + 1,
        focus: focusOn('next'),
        notice: speak([t.sail.title, t.sail.going])
      });
      return;
    }

    const at = now.at + 1;

    apply({
      ...startTurn(questions[at]),
      phase: 'ask',
      at,
      air: 0,
      seen: [],
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(at)
    });
  };

  /** Baja un nivel o sube al bote. */
  const move = (to: Move) => {
    const now = stateRef.current;

    if (now.phase !== 'choose' || !ready() || performance.now() - pressedAt.current < GUARD_MS) return;

    const way = wayOf(now.depth, now.air, to);

    if (way !== 'open') {
      apply({
        notice: speak([`${to === 'up' ? t.desk.up : t.desk.bottom}: ${t.desk.ways[way]}`])
      });
      return;
    }

    flush();
    pressedAt.current = performance.now();

    if (to === 'up') {
      apply({ phase: 'rise', rescue: false, notice: now.depth > 1 ? t.desk.stopping : t.desk.rising });
      return;
    }

    const cost = spend(now.depth + 1);

    apply({ phase: 'sink', depth: now.depth + 1, spent: cost, water: waterOf(now.depth + 1, cost), notice: '' });
  };

  /** El buzo llegó a un nivel: gasta el aire, fotografía y, si ya no alcanza a volver, sube con ayuda. */
  const sunk = () => {
    const now = stateRef.current;

    if (now.phase !== 'sink') return;

    const air = now.air - now.spent;
    const species = pickSpecies(now.depth, now.album);
    const seen = [...now.seen, { level: now.depth, species }];
    const photo = t.desk.photo(t.species[species], SCORE.level[now.depth]);

    if (isStranded(now.depth, air)) {
      apply({
        phase: 'rise',
        air: Math.max(0, air),
        seen,
        rescue: true,
        notice: speak([t.desk.water[now.water], t.back.rescue, t.desk.sharing])
      });
      return;
    }

    apply({
      phase: 'choose',
      air,
      seen,
      turn: now.turn + 1,
      // Si ya no se puede bajar, el foco pasa a «Subir»
      ...(wayOf(now.depth, air, 'down') === 'open' ? {} : { focus: focusOn('up') }),
      notice: speak([t.desk.water[now.water], photo, optionsOf(now.depth, air)])
    });
  };

  /** El buzo volvió al bote: se cuentan las fotos. */
  const rose = () => {
    const now = stateRef.current;

    if (now.phase !== 'rise') return;

    const dive = surface(now.depth, now.air, now.seen, now.album, now.rescue);
    const points = dive.photos + dive.bonus;
    const text = {
      safe: t.back.safeText(dive.air),
      low: t.back.lowText(dive.air),
      rescue: t.back.rescueText
    }[dive.outcome];

    apply({
      phase: 'back',
      air: dive.air,
      depth: 0,
      dives: [...now.dives, dive],
      album: [...now.album, ...dive.fresh],
      score: now.score + points,
      turn: now.turn + 1,
      focus: focusOn('next'),
      notice: speak([t.back[dive.outcome], text, `+${points}`])
    });
  };

  /** El bote llegó a la isla. */
  const sailed = () => {
    const now = stateRef.current;

    if (now.phase !== 'sail' || now.arrived) return;

    apply({ arrived: true, notice: t.sail.arrived });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  const finish = () => {
    const now = stateRef.current;

    if (now.phase !== 'sail' || !ready()) return;

    flush();

    const summary = summaryOf(questions, now);

    release();
    apply({
      phase: 'done',
      turn: now.turn + 1,
      focus: focusOn('summary'),
      notice: speak([t.summary.ranks[summary.rank], t.summary.text(summary.species, summary.deepest)])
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

  /** Los números (y las letras) responden; en el agua, las flechas arriba y abajo mueven al buzo. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const { phase, options } = stateRef.current;
    const key = event.key.toLowerCase();

    if (phase === 'choose' || phase === 'sink' || phase === 'rise') {
      const to = ({ arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down' } as Record<string, Move>)[key];

      if (!to) return;

      event.preventDefault(); // Las flechas no desplazan la página durante la inmersión
      if (!event.repeat) move(to);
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
  const outcome = state.phase === 'back' ? (state.dives[state.dives.length - 1]?.outcome ?? null) : null;

  // Destello con cada foto, y fiesta al volver a la isla
  const party = state.arrived && state.phase === 'sail';
  const blast = party ? 'party' : state.phase === 'choose' && state.depth > 0 ? `${state.at}-${state.depth}` : null;

  useGSAP(
    () => {
      const fx = fxRef.current;
      const target = rootRef.current?.querySelector(party ? '[data-boat]' : `[data-found="${state.depth}"]`);

      if (!blast || !canAnimate || !fx || !target) return;

      burst(fx, centerIn(target.getBoundingClientRect(), fx.getBoundingClientRect()), {
        className: css.spark,
        colors: party ? FX.party : FX.photo,
        shapes: CONFETTI,
        count: party ? 40 : 16,
        reach: party ? [50, 170] : [26, 76],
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
      const desk = root?.querySelector('[data-desk]');

      if (to === 'summary') {
        focusSpan(summaryRef.current, summaryRef.current?.closest('section'), summaryRef.current?.closest('section'));
      } else if (to === 'down' || to === 'up') {
        // Se ven el mar y los mandos
        focusSpan((to === 'down' ? downRef : upRef).current, scene, desk);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const diving = state.phase !== 'ask' && state.phase !== 'wrong' && state.phase !== 'sail' && !done;
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'air', label: t.hud.air, icon: 'gauge' as const, value: diving ? t.desk.bar(state.air) : '—' },
    { id: 'species', label: t.hud.species, icon: 'fish' as const, value: `${state.album.length}/${ALBUM.length}` }
  ];

  return (
    <div ref={rootRef} className={`${css.dive} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <DiveIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <DiveScene
          key={state.game}
          phase={state.phase}
          turn={state.turn}
          depth={state.depth}
          air={state.air}
          water={state.water}
          seen={state.seen}
          rescue={state.rescue}
          outcome={outcome}
          onTap={move}
          onSunk={sunk}
          onRose={rose}
          onSailed={sailed}
        />

        <DiveDesk
          phase={state.phase}
          air={state.air}
          depth={state.depth}
          water={state.water}
          seen={state.seen}
          rescue={state.rescue}
          album={state.album}
          downRef={downRef}
          upRef={upRef}
          onMove={move}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <DiveSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            dives={state.dives}
            album={state.album}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <DiveCard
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

GameBuceo.Init = DiveInit;

export { GameBuceo };
