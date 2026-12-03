import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { blockedText, damageText, FX, i18n } from './lib/constant';
import {
  countOf,
  coverOf,
  fight,
  HEALTH,
  isStreak,
  KINDS,
  LAYOUT_COUNT,
  LETTERS,
  networksFor,
  pathOf,
  plain,
  planOf,
  pointOf,
  pointsFor,
  rankOf,
  REPAIR,
  SAFE,
  SCORE,
  sizeOf,
  startCell,
  startTurn,
  wavesOf
} from './lib/net';
import { NetCard } from './net-card';
import { NetDesk } from './net-desk';
import { NetIcon } from './net-icons';
import { NetInit } from './net-init';
import { NetScene } from './net-scene';
import { NetReport } from './net-summary';

import type { Enemy, FocusTarget, GuardQuestion, GuardResult, GuardSummary, Kind, State } from './types/types';

import css from './game-guardianes.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la escena. */
const RESULT_MS = { final: 1500, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde, instala ni salta sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?:…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

/** Una red nueva: otro plano, sin defensas y con la protección completa. */
const startNetwork = (network: number, total: number, first: number) => {
  const { layout, flipped } = planOf(network, first);

  return {
    network,
    wave: 0,
    layout,
    flipped,
    waves: wavesOf(sizeOf(network, total)),
    defenses: [],
    health: HEALTH,
    kind: KINDS[0],
    selected: null,
    cursor: startCell(pathOf(layout, flipped), []),
    battle: null,
    report: null
  } satisfies Partial<State>;
};

const createState = (questions: GuardQuestion[]): State => {
  const first = Math.floor(Math.random() * LAYOUT_COUNT);

  return {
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
    strong: false,
    repaired: 0,
    first,
    ...startNetwork(0, questions.length, first),
    networks: [],
    stopped: 0,
    intruders: 0,
    clean: 0,
    strongs: 0,
    focus: null,
    notice: ''
  };
};

const summaryOf = (questions: GuardQuestion[], state: State): GuardSummary => {
  const safe = state.networks.filter((network) => network.safe).length;
  const networks = networksFor(questions.length);

  return {
    score: state.score,
    total: questions.length,
    firstTry: state.firstTry,
    attempts: state.attempts,
    stopped: state.stopped,
    intruders: state.intruders,
    safe,
    networks,
    clean: state.clean,
    strong: state.strongs,
    rank: rankOf(state.firstTry, questions.length, safe, networks)
  };
};

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: GuardQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que pase la última oleada, para no taparla con un modal.
   */
  onResult?: (result: GuardResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al informe, con las cifras de la partida. */
  onFinish?: (summary: GuardSummary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof NetInit;
};

/**
 * Guardianes de la red: cada acierto entrega una defensa que se instala junto al camino de los intrusos.
 *
 * - Acertar a la primera da una defensa reforzada; si no, una normal.
 * - Antes de cada oleada se ve quién viene; cada defensa es fuerte contra un tipo de intruso.
 * - Las defensas se quedan hasta que termina la red (cinco oleadas) y disparan solas.
 * - La red queda protegida si el servidor termina con siete de diez puntos o más.
 */
const GameGuardianes: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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
  const skipRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  const pickedAt = useRef(0);
  /** El último acierto de la partida, a la espera de que pase la última oleada. */
  const held = useRef<(() => void) | null>(null);

  const question = questions[state.at];
  const path = pathOf(state.layout, state.flipped);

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

  const incomingText = (wave: Enemy[]) =>
    `${t.desk.coming}: ${countOf(wave)
      .map(({ enemy, count }) => t.enemies[enemy].count(count))
      .join(', ')}`;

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
    const reward = isStreak(streak);
    const bonus = reward ? SCORE.streak : 0;
    const health = reward ? Math.min(HEALTH, now.health + REPAIR) : now.health;
    const repaired = health - now.health;
    const result: GuardResult = {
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

    const size = first ? 'strong' : 'plain';

    apply({
      ...counters,
      phase: 'right',
      strong: first,
      health,
      repaired,
      last: { text: chosen.text, points, bonus },
      score: now.score + points + bonus,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('next'),
      notice: speak([
        t.correct,
        bonus ? t.streak(bonus) : '',
        repaired ? t.repaired(repaired) : '',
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

  /** Pasa a la red, a la pregunta siguiente o al informe. */
  const advance = () => {
    const now = stateRef.current;

    if ((now.phase !== 'right' && now.phase !== 'report') || !ready()) return;

    flush();

    if (now.phase === 'right') {
      apply({
        phase: 'place',
        kind: KINDS[0],
        selected: null,
        cursor: startCell(pathOf(now.layout, now.flipped), now.defenses),
        turn: now.turn + 1,
        focus: focusOn('map'),
        notice: speak([t.place.title, incomingText(now.waves[now.wave]), t.place.boost, t.place.keys])
      });
      return;
    }

    if (now.at === total - 1) {
      const summary = summaryOf(questions, now);

      release();
      apply({
        phase: 'done',
        turn: now.turn + 1,
        focus: focusOn('summary'),
        notice: speak([t.summary.ranks[summary.rank], t.summary.text(summary.stopped, summary.intruders)])
      });
      onFinish?.(summary);
      return;
    }

    const at = now.at + 1;
    // Si fue la última oleada de la red, la siguiente pregunta ya es en una red nueva
    const ground = now.report?.network ? startNetwork(now.network + 1, total, now.first) : null;
    const wave = ground ? ground.waves[0] : now.waves[now.wave + 1];

    apply({
      ...startTurn(questions[at]),
      ...(ground ?? { wave: now.wave + 1, report: null }),
      phase: 'ask',
      at,
      repaired: 0,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: speak([
        ground ? t.desk.network(ground.network + 1, networksFor(total)) : '',
        questionNotice(at),
        incomingText(wave)
      ])
    });
  };

  /** Instala la defensa en la casilla que se está estudiando y empieza la oleada. */
  const install = () => {
    const now = stateRef.current;

    if (now.phase !== 'place' || !ready()) return;

    const cell = now.selected;
    const track = pathOf(now.layout, now.flipped);

    if (cell === null) {
      apply({ notice: t.desk.pick });
      return;
    }

    if (track.includes(cell) || now.defenses.some((defense) => defense.cell === cell)) return;
    if (performance.now() - pickedAt.current < GUARD_MS) return;

    flush();

    const defenses = [...now.defenses, { cell, kind: now.kind, strong: now.strong }];
    const battle = fight(track, defenses, now.waves[now.wave]);
    const { frames: _frames, ...outcome } = battle;
    const health = Math.max(0, now.health - outcome.damage);
    const clean = outcome.passed.length === 0;
    const network =
      now.wave === now.waves.length - 1
        ? { layout: now.layout, flipped: now.flipped, defenses, health, safe: health >= SAFE }
        : null;
    const points = outcome.stopped * SCORE.block + (clean ? SCORE.clean : 0) + (network?.safe ? SCORE.safe : 0);

    apply({
      phase: 'wave',
      defenses,
      cursor: cell,
      selected: null,
      battle,
      report: { ...outcome, clean, repaired: now.repaired, points, network },
      turn: now.turn + 1,
      focus: focusOn('skip'),
      notice: speak([t.wave.title, t.wave.text])
    });
  };

  /** Tocar una casilla: la primera vez se estudia; la segunda, se instala ahí. */
  const press = (cell: number) => {
    const now = stateRef.current;

    if (now.phase !== 'place' || !ready()) return;

    const track = pathOf(now.layout, now.flipped);
    const defense = now.defenses.find((item) => item.cell === cell);
    const reach = t.desk.covers(coverOf(track, cell).length);

    if (track.includes(cell)) {
      apply({ cursor: cell, selected: cell, notice: blockedText(t, track, cell) });
      return;
    }

    if (defense) {
      apply({ cursor: cell, selected: cell, notice: speak([t.desk.taken(t.kinds[defense.kind].name), reach]) });
      return;
    }

    if (now.selected === cell) {
      install();
      return;
    }

    pickedAt.current = performance.now();

    const { row, col } = pointOf(cell);

    apply({
      cursor: cell,
      selected: cell,
      notice: speak([t.desk.here(row + 1, col + 1), reach, t.kinds[now.kind].name])
    });
  };

  const choose = (kind: Kind) => {
    if (stateRef.current.phase === 'place') apply({ kind });
  };

  const moveCursor = (cursor: number) => {
    if (stateRef.current.phase === 'place') apply({ cursor });
  };

  /** La oleada terminó (o se saltó): se cuenta cómo salió. */
  const waveDone = () => {
    const now = stateRef.current;
    const report = now.report;

    if (now.phase !== 'wave' || !report) return;

    const { network } = report;
    const health = Math.max(0, now.health - report.damage);

    apply({
      phase: 'report',
      battle: null,
      health,
      score: now.score + report.points,
      stopped: now.stopped + report.stopped,
      intruders: now.intruders + report.intruders.length,
      clean: now.clean + (report.clean ? 1 : 0),
      strongs: now.strongs + (now.strong ? 1 : 0),
      networks: network ? [...now.networks, network] : now.networks,
      turn: now.turn + 1,
      focus: focusOn('next'),
      notice: speak([
        report.clean ? t.report.clean : t.report.passed(report.passed.length),
        t.report.stopped(report.stopped, report.intruders.length),
        damageText(t, report, health),
        network ? speak([network.safe ? t.report.safe : t.report.open, t.report.network(network.health)]) : '',
        `+${report.points}`
      ])
    });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  const skip = () => {
    if (ready()) waveDone();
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

  /** Los números (y las letras) responden; en la red, 1, 2 y 3 escogen la defensa. Las flechas las atiende cada casilla. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;

    const { phase, options } = stateRef.current;

    if (phase === 'place') {
      const kind = KINDS[Number(event.key) - 1];

      if (!kind) return;

      event.preventDefault();
      apply({ kind, notice: speak([t.kinds[kind].name, t.kinds[kind].vs]) });
      return;
    }

    if (phase !== 'ask') return;

    const letter = event.key.length === 1 ? LETTERS.indexOf(event.key.toLowerCase()) : -1;
    const choice = letter >= 0 ? letter : Number(event.key) - 1;

    if (!Number.isInteger(choice) || choice < 0 || choice >= options.length) return;

    event.preventDefault();
    answer(choice);
  };

  const done = state.phase === 'done';

  // Destello en el servidor tras una oleada perfecta, y fiesta cuando la red queda protegida
  const party = Boolean(state.report?.network?.safe);
  const blast = state.phase === 'report' && (state.report?.clean || party) ? `${state.at}` : null;

  useGSAP(
    () => {
      const fx = fxRef.current;
      const target = rootRef.current?.querySelector('[data-badge]');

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
      const desk = root?.querySelector('[data-desk]');

      if (to === 'summary') {
        focusSpan(summaryRef.current, summaryRef.current?.closest('section'), summaryRef.current?.closest('section'));
      } else if (to === 'map') {
        // Se ven la red y las defensas
        const cell = root?.querySelector<HTMLElement>(`[data-cell="${stateRef.current.cursor}"]`) ?? null;

        focusSpan(cell, scene, desk);
      } else if (to === 'skip') {
        focusSpan(skipRef.current, scene, desk);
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
    {
      id: 'server',
      label: done ? t.summary.networks : t.hud.server,
      icon: 'server' as const,
      value: done
        ? `${state.networks.filter(({ safe }) => safe).length}/${state.networks.length}`
        : `${state.health}/${HEALTH}`
    },
    { id: 'stopped', label: t.hud.stopped, icon: 'shield' as const, value: state.stopped }
  ];

  return (
    <div ref={rootRef} className={`${css.guardianes} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <NetIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <NetScene
          key={state.game}
          phase={state.phase}
          turn={state.turn}
          network={state.network}
          path={path}
          defenses={state.defenses}
          incoming={state.waves[state.wave]}
          kind={state.kind}
          strong={state.strong}
          selected={state.selected}
          cursor={state.cursor}
          health={state.health}
          battle={state.battle}
          report={state.report}
          onCell={press}
          onCursor={moveCursor}
          onDone={waveDone}
        />

        <NetDesk
          phase={state.phase}
          network={state.network}
          networks={networksFor(total)}
          wave={state.wave}
          waves={state.waves.length}
          path={path}
          defenses={state.defenses}
          health={state.health}
          kind={state.kind}
          selected={state.selected}
          skipRef={skipRef}
          onKind={choose}
          onInstall={install}
          onSkip={skip}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <NetReport
            questions={questions}
            summary={summaryOf(questions, state)}
            networks={state.networks}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <NetCard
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

GameGuardianes.Init = NetInit;

export { GameGuardianes };
