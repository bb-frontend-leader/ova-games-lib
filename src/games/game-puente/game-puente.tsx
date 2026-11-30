import { useEffect, useReducer, useRef, useState } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import {
  capacityOf,
  materialFor,
  panelsFor,
  piecesFor,
  plain,
  pointsFor,
  rankOf,
  SCORE,
  settle,
  slotsFor,
  startTurn,
  targetsFor,
  VEHICLES,
  weakOf
} from './lib/bridge';
import { FX_COLORS, i18n } from './lib/constant';
import { PuenteCard } from './puente-card';
import { PuenteIcon } from './puente-icons';
import { PuenteInit } from './puente-init';
import { PuenteMat } from './puente-mat';
import { PuenteScene } from './puente-scene';
import { PuenteSummary } from './puente-summary';

import type {
  FocusTarget,
  Pieces,
  Placement,
  PuenteQuestion,
  PuenteResult,
  PuenteSummary as Summary,
  Slot,
  State
} from './types/types';

import css from './game-puente.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la obra. */
const RESULT_MS = { final: 1500, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni instala sin haber mirado. */
const GUARD_MS = 400;
/** Lo que tarda la viga en bajar de la grúa (s). */
const LANDING_S = 0.7;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

const createState = (questions: PuenteQuestion[], slots: Slot[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  pieces: piecesFor(slots, questions.length),
  turn: 0,
  tries: {},
  run: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  passed: 0,
  driving: false,
  failed: false,
  focus: null,
  notice
});

const countOf = (pieces: Pieces, material: 'steel' | 'wood') =>
  pieces.filter((piece) => piece?.material === material).length;

const summaryOf = (questions: PuenteQuestion[], slots: Slot[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  passed: state.passed,
  capacity: capacityOf(slots, state.pieces),
  steel: countOf(state.pieces, 'steel'),
  wood: countOf(state.pieces, 'wood'),
  approved: state.passed === VEHICLES.length,
  rank: rankOf(state.firstTry, questions.length, state.passed)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: PuenteQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que termine la prueba de carga, para no taparla con un modal.
   */
  onResult?: (result: PuenteResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al informe, con las cifras de la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof PuenteInit;
};

/**
 * El puente: cada acierto da una viga.
 *
 * - A la primera es de acero; si hubo que reintentar, de madera. Se elige en qué hueco de la cercha va.
 * - Cada sitio muestra su esfuerzo: la madera es débil donde se carga mucho, y el puente aguanta lo que su viga más
 *   débil. Tres respuestas seguidas a la primera traen a la cuadrilla, que cambia madera por acero.
 * - Un error deja caer la viga al río: descarta la respuesta.
 * - Al final, la prueba de carga: cinco vehículos cada vez más pesados.
 */
const GamePuente: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const total = questions.length;
  const [panels] = useState(() => panelsFor(total));
  const [slots] = useState(() => slotsFor(panels));

  const [state, patch] = useReducer(
    (prev: State, next: Partial<State>) => ({ ...prev, ...next }),
    questions,
    (list) => createState(list, slots)
  );
  const stateRef = useRef(state); // Los manejadores leen el estado de ahora, aunque lleguen dos toques seguidos
  stateRef.current = state;

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const slotRef = useRef<HTMLButtonElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El último acierto de la partida, a la espera de la prueba de carga. */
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

  const nameOf = (slot: number) => t.slots[slots[slot].kind](slots[slot].n);

  /** Lo que pasó con la viga, para el lector de pantalla. */
  const placedNotice = (placed: Placement, pieces: Pieces) => [
    placed.slot === null
      ? t.result.stored
      : t.result.done(t.beam[placed.material], nameOf(placed.slot), t.effort(t.efforts[slots[placed.slot].effort])),
    placed.reinforced !== null ? t.result.reinforced(nameOf(placed.reinforced)) : '',
    placed.bonus ? t.result.crew(placed.bonus) : '',
    t.result.capacity(capacityOf(slots, pieces).toLocaleString(t.locale))
  ];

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
    const run = first ? now.run + 1 : 0;
    const result: PuenteResult = {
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
        crossed: [...now.crossed, option],
        focus: focusOn('continue'),
        notice: speak([t.wrong.title, t.wrong.back])
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    const material = materialFor(first);
    const won = {
      ...counters,
      last: { text: chosen.text, points },
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0)
    };
    const praise = [t.correct, plain(current.explanation ?? '')];

    if (targetsFor(now.pieces, material).length) {
      apply({
        ...won,
        phase: 'place',
        hand: material,
        placed: null,
        focus: focusOn('slot'),
        notice: speak([...praise, t.place.announce(t.materials[material])])
      });
    } else {
      // No hay dónde ponerla: queda de repuesto
      const { pieces, placed } = settle(slots, now.pieces, null, material, run);

      apply({
        ...won,
        phase: 'result',
        pieces,
        placed,
        score: won.score + placed.points,
        focus: focusOn('next'),
        notice: speak([...praise, ...placedNotice(placed, pieces)])
      });
    }

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** La viga baja de la grúa al hueco elegido. */
  const place = (slot: number) => {
    const now = stateRef.current;
    const { hand } = now;

    if (now.phase !== 'place' || !hand || !targetsFor(now.pieces, hand).includes(slot) || !ready()) return;

    flush();

    const { pieces, placed } = settle(slots, now.pieces, slot, hand, now.run);

    apply({
      phase: 'result',
      hand: null,
      pieces,
      placed,
      score: now.score + placed.points,
      focus: focusOn('next'),
      notice: speak(placedNotice(placed, pieces))
    });
  };

  /** Tras el chapuzón: la misma pregunta, sin la respuesta descartada. */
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

  /** Pasa a la siguiente pregunta, a la prueba de carga o al informe. */
  const advance = () => {
    const now = stateRef.current;
    const tested = now.phase === 'test' && (now.failed || now.passed === VEHICLES.length);

    if ((now.phase !== 'result' && !tested) || !ready()) return;

    flush();

    if (tested) {
      const summary = summaryOf(questions, slots, now);

      release();
      apply({ phase: 'done', focus: focusOn('summary'), notice: t.summary.ranks[summary.rank] });
      onFinish?.(summary);
      return;
    }

    if (now.at === total - 1) {
      apply({ phase: 'test', placed: null, turn: now.turn + 1, focus: focusOn('send'), notice: t.test.announce });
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

  /** El vehículo llegó a la otra orilla, o tuvo que devolverse. */
  const arrive = () => {
    const now = stateRef.current;
    const vehicle = VEHICLES[now.passed];

    if (now.phase !== 'test' || now.failed || !vehicle) return;

    const capacity = capacityOf(slots, now.pieces);
    const ok = capacity >= vehicle.weight;
    const passed = now.passed + (ok ? 1 : 0);
    const approved = passed === VEHICLES.length;
    const finished = !ok || approved;
    const points = (ok ? vehicle.points : 0) + (approved ? SCORE.approved : 0);
    const name = t.vehicles[vehicle.id].the;

    apply({
      driving: false,
      passed,
      failed: !ok,
      score: now.score + points,
      turn: now.turn + 1,
      ...(finished && { focus: focusOn('next') }),
      notice: speak(
        ok
          ? [t.test.crossed(name, vehicle.points), approved ? t.test.approvedText(SCORE.approved) : '']
          : [
              t.test.stopped(name),
              t.test.broke(
                weakOf(slots, now.pieces, vehicle.weight).map(nameOf).join(t.test.and),
                capacity.toLocaleString(t.locale)
              )
            ]
      )
    });

    if (finished && held.current) later(release, true, RESULT_MS.final);
  };

  const send = () => {
    const now = stateRef.current;
    const vehicle = VEHICLES[now.passed];

    if (now.phase !== 'test' || now.driving || now.failed || !vehicle || !ready()) return;

    flush();

    // Sin movimiento se salta al final del recorrido
    if (!canAnimate) arrive();
    else apply({ driving: true, notice: t.test.driving(t.vehicles[vehicle.id].the) });
  };

  const restart = () => {
    flush();
    held.current = null;
    onReset?.();

    const now = stateRef.current;

    apply({
      ...createState(questions, slots),
      game: now.game + 1,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: `${t.live.restart} ${questionNotice(0)}`
    });
  };

  /** Los números (y las letras) responden con el foco dentro del juego. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const { phase, options } = stateRef.current;

    if (phase !== 'ask') return;

    const letter = 'abcd'.indexOf(event.key.toLowerCase());
    const choice = letter >= 0 ? letter : Number(event.key) - 1;

    if (!Number.isInteger(choice) || choice < 0 || choice >= options.length) return;

    event.preventDefault();
    answer(choice);
  };

  // Chispas donde la viga queda atornillada (y donde la cuadrilla suelda)
  useGSAP(
    () => {
      const fx = fxRef.current;
      const root = rootRef.current;
      const { placed, phase } = stateRef.current;

      if (phase !== 'result' || !placed || !canAnimate || !fx || !root) return;

      [placed.slot, placed.reinforced].forEach((slot) => {
        if (slot === null) return;

        gsap.delayedCall(LANDING_S, () => {
          const member = root.querySelector(`[data-member="${slot}"]`);

          if (!member) return;

          burst(fx, centerIn(member.getBoundingClientRect(), fx.getBoundingClientRect()), {
            className: css.spark,
            colors: FX_COLORS,
            count: 14,
            reach: [25, 70],
            size: [4, 8],
            gravity: 50
          });
        });
      });
    },
    { scope: rootRef, dependencies: [state.phase, canAnimate], revertOnUpdate: true }
  );

  // Fiesta cuando cruzan todos
  useGSAP(
    () => {
      const fx = fxRef.current;
      const scene = rootRef.current?.querySelector('[data-scene]');

      if (stateRef.current.passed !== VEHICLES.length || !canAnimate || !fx || !scene) return;

      burst(fx, centerIn(scene.getBoundingClientRect(), fx.getBoundingClientRect()), {
        className: css.spark,
        colors: FX_COLORS,
        shapes: CONFETTI,
        count: 48,
        reach: [60, 240],
        gravity: 120
      });
    },
    { scope: rootRef, dependencies: [state.passed === VEHICLES.length, canAnimate] }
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
      } else if (to === 'slot' || to === 'send') {
        // Se ven la obra y lo que hay debajo
        focusSpan((to === 'slot' ? slotRef : sendRef).current, scene, mat);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const capacity = capacityOf(slots, state.pieces);
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    {
      id: 'pieces',
      label: t.hud.pieces,
      icon: 'beam' as const,
      value: `${state.pieces.filter(Boolean).length}/${slots.length}`
    },
    {
      id: 'capacity',
      label: t.hud.capacity,
      icon: 'weight' as const,
      value: t.test.weight(capacity.toLocaleString(t.locale))
    }
  ];

  return (
    <div ref={rootRef} className={`${css.puente} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <PuenteIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <PuenteScene
          key={state.game}
          phase={state.phase}
          turn={state.turn}
          panels={panels}
          slots={slots}
          pieces={state.pieces}
          hand={state.hand}
          placed={state.placed}
          falling={materialFor((state.tries[question.id] ?? 0) <= 1)}
          passed={state.passed}
          driving={state.driving}
          failed={state.failed}
          slotRef={slotRef}
          onPlace={place}
          onDriven={arrive}
        />

        <PuenteMat
          phase={state.phase}
          hand={state.hand}
          passed={state.passed}
          driving={state.driving}
          failed={state.failed}
          sendRef={sendRef}
          onSend={send}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <PuenteSummary
            questions={questions}
            summary={summaryOf(questions, slots, state)}
            panels={panels}
            slots={slots}
            pieces={state.pieces}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <PuenteCard
            question={question}
            state={state}
            slots={slots}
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

GamePuente.Init = PuenteInit;

export { GamePuente };
