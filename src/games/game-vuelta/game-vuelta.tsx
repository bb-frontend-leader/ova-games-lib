import { useEffect, useMemo, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { FX_COLORS, i18n } from './lib/constant';
import {
  costOf,
  FUEL,
  MAX_ENERGY,
  MOVE_IDS,
  placeOf,
  plain,
  planAll,
  pointsFor,
  ride,
  RIVALS,
  stageFor,
  startRace,
  startTurn
} from './lib/race';
import { VueltaCard } from './vuelta-card';
import { VueltaIcon } from './vuelta-icons';
import { VueltaInit } from './vuelta-init';
import { VueltaMat } from './vuelta-mat';
import { VueltaRoad } from './vuelta-road';
import { VueltaSummary } from './vuelta-summary';

import type {
  FocusTarget,
  MoveId,
  Segment,
  State,
  VueltaQuestion,
  VueltaResult,
  VueltaSummary as Summary
} from './types/types';

import css from './game-vuelta.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la carretera. */
const RESULT_MS = { final: 1600, wrong: 1200 };
/** Lo que se tarda en recorrer un tramo. */
const RIDE_MS = 1700;
/** Pausa (ms) tras cambiar de paso: un doble toque no responde sin haber leído. */
const GUARD_MS = 400;
/** Aciertos seguidos que dan energía extra. */
const PANELA_RUN = 3;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…]$/.test(text) ? text : `${text}.`);

const createState = (questions: VueltaQuestion[], stage: Segment[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  ...startRace(stage),
  turn: 0,
  tries: {},
  run: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  mountains: 0,
  bestRun: 0,
  focus: null,
  notice
});

const summaryOf = (questions: VueltaQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  place: placeOf(state.distance, state.moves) as Summary['place'],
  mountains: state.mountains,
  bestRun: state.bestRun
});

interface Props {
  /** Las preguntas con sus respuestas, en orden: cada una es un tramo. Pásalas como constante. */
  questions: VueltaQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que se cruce la meta, para no tapar la llegada con un modal.
   */
  onResult?: (result: VueltaResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof VueltaInit;
};

/**
 * La vuelta en bicicleta: cada pregunta es un tramo de la etapa.
 *
 * - Acertar da energía; con ella se va a rueda (gratis), se da el relevo o se ataca.
 * - Antes de elegir se sabe qué rival va a atacar.
 * - Los premios de montaña y la meta dan puntos según quién vaya adelante.
 * - Un error es un pinchazo: descarta la respuesta y esa pregunta da menos energía.
 */
const GameVuelta: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const total = questions.length;
  const stage = useMemo(() => stageFor(total), [total]);

  const [state, patch] = useReducer(
    (prev: State, next: Partial<State>) => ({ ...prev, ...next }),
    questions,
    (list) => createState(list, stageFor(list.length))
  );
  const stateRef = useRef(state); // Los manejadores leen el estado de ahora, aunque lleguen dos toques seguidos
  stateRef.current = state;

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const moveRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El tramo que se está recorriendo. */
  const riding = useRef<number>();
  /** El último acierto de la partida, a la espera de la meta. */
  const held = useRef<(() => void) | null>(null);

  const question = questions[state.at];

  // Si el juego se desmonta antes de entregar el último acierto, se entrega igual
  useEffect(
    () => () => {
      window.clearTimeout(riding.current);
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

  const what = (at: number) => {
    const { terrain, prize } = stage[at];

    return t.stretch(t.terrain[terrain], prize ? t.prize[prize] : undefined);
  };

  const questionNotice = (at: number) => t.live.question(at + 1, what(at), plain(questions[at].question));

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
    const result: VueltaResult = {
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
      bestRun: Math.max(now.bestRun, run),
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
        notice: [t.wrong.title, t.wrong.back].map(sentence).join(' ')
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    const panela = run % PANELA_RUN === 0;
    const fuel = (first ? FUEL.first : FUEL.retry) + (panela ? FUEL.panela : 0);
    const tank = Math.min(MAX_ENERGY, now.energy.me + fuel);
    const gained = tank - now.energy.me;
    const attackers = RIVALS.filter((rival) => now.plans[rival] === 'attack').map((rival) => t.riders[rival]);

    apply({
      ...counters,
      phase: 'move',
      energy: { ...now.energy, me: tank },
      gained,
      panela: panela && gained > 0,
      last: { text: chosen.text, points },
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('move'),
      notice: [
        t.correct,
        plain(current.explanation ?? ''),
        gained ? t.move.energy(gained, tank) : t.move.full,
        attackers.length ? t.move.attacking(attackers) : t.move.calm,
        t.move.title
      ]
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** Termina el tramo: se reparten los puntos del premio. */
  const land = () => {
    const now = stateRef.current;
    const { leg } = now;

    if (now.phase !== 'ride' || !leg) return;

    const attackers = RIVALS.filter((rival) => now.moves[rival] === 'attack').map((rival) => t.riders[rival]);
    const title = leg.prize
      ? leg.place === 1
        ? t.result.won[leg.prize]
        : t.result.passed[leg.prize](t.ordinal(leg.place))
      : leg.place < leg.from
        ? t.result.up
        : leg.place > leg.from
          ? t.result.down
          : leg.place === 1
            ? t.result.lead
            : t.result.same;

    apply({
      phase: 'result',
      score: now.score + leg.points,
      mountains: now.mountains + (leg.prize === 'mountain' && leg.place === 1 ? 1 : 0),
      focus: focusOn('next'),
      notice: [title, t.result.place(t.ordinal(leg.place)), attackers.length ? t.result.attacked(attackers) : '']
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  const move = (choice: MoveId) => {
    const now = stateRef.current;

    if (now.phase !== 'move' || costOf(choice, stage[now.at].terrain) > now.energy.me || !ready()) return;

    flush();

    apply({ ...ride(now, stage, choice), phase: 'ride', focus: focusOn('ride'), notice: t.move.riding });

    // El temporizador se queda con este `land`, que lee todo de `stateRef`
    if (canAnimate) riding.current = window.setTimeout(land, RIDE_MS);
    else land();
  };

  /** Tras un pinchazo: la misma pregunta, sin la respuesta descartada. */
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

  /** Pasa al siguiente tramo o al podio. */
  const advance = () => {
    const now = stateRef.current;

    if (now.phase !== 'result' || !ready()) return;

    flush();

    if (now.at === total - 1) {
      apply({ phase: 'done', leg: null, focus: focusOn('summary'), notice: t.summary.kicker });
      onFinish?.(summaryOf(questions, stateRef.current));
      return;
    }

    const at = now.at + 1;

    apply({
      ...startTurn(questions[at]),
      ...planAll(stage, at, now.energy),
      phase: 'ask',
      at,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(at)
    });
  };

  const restart = () => {
    window.clearTimeout(riding.current);
    flush();
    held.current = null;
    onReset?.();

    const now = stateRef.current;

    apply({
      ...createState(questions, stage),
      game: now.game + 1,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: `${t.live.restart} ${questionNotice(0)}`
    });
  };

  /** Los números (o las letras) responden y eligen la jugada, con el foco dentro del juego. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = stateRef.current;
    const letter = now.phase === 'ask' ? 'abcd'.indexOf(event.key.toLowerCase()) : -1;
    const slot = letter >= 0 ? letter : Number(event.key) - 1;
    const options = now.phase === 'ask' ? now.options.length : now.phase === 'move' ? MOVE_IDS.length : 0;

    if (!Number.isInteger(slot) || slot < 0 || slot >= options) return;

    event.preventDefault();

    if (now.phase === 'ask') answer(slot);
    else move(MOVE_IDS[slot]);
  };

  // Confeti al ganar un premio y en el podio
  useGSAP(
    () => {
      const fx = fxRef.current;
      const me = rootRef.current?.querySelector('[data-rider="me"]');
      const { leg } = stateRef.current;
      const podium = state.phase === 'done';
      const prize = state.phase === 'result' && !!leg?.prize && leg.place === 1;

      if (!(podium || prize) || !canAnimate || !fx || !me) return;

      gsap.delayedCall(0.05, () => {
        burst(fx, centerIn(me.getBoundingClientRect(), fx.getBoundingClientRect()), {
          className: css.spark,
          colors: FX_COLORS,
          shapes: CONFETTI,
          count: podium ? 46 : 30,
          reach: [30, podium ? 190 : 140],
          gravity: 120
        });
      });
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
      } else if (to === 'move') {
        // Se ven la carretera y las jugadas
        focusSpan(moveRef.current, scene, mat);
      } else if (to === 'ride') {
        // El tramo se tiene que ver completo (el foco se queda en la jugada)
        focusSpan(document.activeElement as HTMLElement, scene, scene);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        // Tras el tramo basta con ver cómo quedó; lo aprendido queda debajo
        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const place = placeOf(state.distance, state.moves);
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'place', label: t.hud.place, icon: 'place' as const, value: t.ordinal(place) },
    { id: 'energy', label: t.hud.energy, icon: 'energy' as const, value: `${state.energy.me}/${MAX_ENERGY}` },
    { id: 'stretch', label: t.hud.stretch, icon: 'road' as const, value: `${state.at + 1}/${total}` }
  ];

  return (
    <div ref={rootRef} className={`${css.vuelta} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <VueltaIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <VueltaRoad
          key={state.game}
          phase={state.phase}
          segment={stage[state.at]}
          distance={state.distance}
          moves={state.moves}
          leg={state.leg}
        />

        <VueltaMat
          phase={state.phase}
          stage={stage}
          at={state.at}
          distance={state.distance}
          moves={state.moves}
          energy={state.energy.me}
          chosen={state.leg?.move}
          firstRef={moveRef}
          onMove={move}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <VueltaSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <VueltaCard
            question={question}
            state={state}
            stage={stage}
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

GameVuelta.Init = VueltaInit;

export { GameVuelta };
