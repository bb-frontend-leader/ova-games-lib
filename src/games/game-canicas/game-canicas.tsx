import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { CanicasBoard } from './canicas-board';
import { CanicasCard } from './canicas-card';
import { CanicasIcon } from './canicas-icons';
import { CanicasInit } from './canicas-init';
import { CanicasSummary } from './canicas-summary';
import { COLORS, FX_COLORS, i18n, rankOf } from './lib/constant';
import { buildRack, haulOf, plain, pointsFor, startTurn } from './lib/match';
import { clampAngle, simulate } from './lib/physics';

import type { CanicasQuestion, CanicasResult, CanicasSummary as Summary, FocusTarget, State } from './types/types';

import css from './game-canicas.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en el patio. */
const RESULT_MS = { final: 1600, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde sin haber leído. */
const GUARD_MS = 400;
/** Aciertos seguidos que dan el bolón. */
const BIG_RUN = 3;
/** Canicas de la bolsa que se alcanzan a mostrar. */
const BAG_SHOWN = 12;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…]$/.test(text) ? text : `${text}.`);

const createState = (questions: CanicasQuestion[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  marbles: buildRack(1),
  rack: 1,
  shots: 0,
  angle: -28,
  power: 55,
  turn: 0,
  tries: {},
  run: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  bag: [],
  bestShot: 0,
  bestRun: 0,
  focus: null,
  notice
});

const summaryOf = (questions: CanicasQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  marbles: state.bag.length,
  bestShot: state.bestShot,
  bestRun: state.bestRun,
  rank: rankOf(state.firstTry, questions.length)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante: no cambian mientras se juega. */
  questions: CanicasQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a su tiro, para no tapar la jugada con un modal.
   */
  onResult?: (result: CanicasResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof CanicasInit;
};

/**
 * Las canicas: cada acierto da un tiro para sacar canicas del ruedo.
 *
 * - Se apunta (tocando el patio o con un control) y se gradúa la fuerza; los choques deciden cuántas salen.
 * - Las canicas se quedan donde paran. Vaciar el ruedo da un premio y se vuelve a llenar.
 * - Un error hace resbalar la tiradora y la respuesta queda descartada.
 * - Tres aciertos seguidos dan el bolón, que empuja mucho más.
 */
const GameCanicas: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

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
  const aimRef = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** La rodada en curso. */
  const rolling = useRef<number>();
  /** El último acierto de la partida, a la espera de su tiro. */
  const held = useRef<(() => void) | null>(null);

  const total = questions.length;
  const question = questions[state.at];

  // Si el juego se desmonta antes de entregar el último acierto, se entrega igual
  useEffect(
    () => () => {
      window.clearTimeout(rolling.current);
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
    const result: CanicasResult = {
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
        notice: `${t.wrong.title}. ${t.wrong.back}`
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    const big = run % BIG_RUN === 0;

    apply({
      ...counters,
      phase: 'aim',
      big,
      last: { text: chosen.text, points },
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('aim'),
      notice: [t.correct, plain(current.explanation ?? ''), `${t.aim.title}.`, big ? t.aim.big : '']
        .filter(Boolean)
        .join(' ')
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  const aim = (change: { angle?: number; power?: number }) => {
    const now = stateRef.current;

    if (now.phase !== 'aim') return;

    apply({ angle: clampAngle(change.angle ?? now.angle), power: change.power ?? now.power });
  };

  /** Las canicas se detienen: se cuentan las que salieron. */
  const settle = () => {
    const now = stateRef.current;
    const { shot } = now;

    if (now.phase !== 'roll' || !shot) return;

    const haul = haulOf(shot.marbles);
    const won = shot.marbles.filter((marble) => marble.out).map((marble) => marble.color);

    apply({
      phase: 'result',
      marbles: shot.marbles,
      haul,
      bag: [...now.bag, ...won],
      bestShot: Math.max(now.bestShot, haul.count),
      score: now.score + haul.points,
      focus: focusOn('next'),
      notice: [
        t.result.title(haul.count),
        won.length ? won.map((color) => t.colors[color]).join(', ') : t.result.none,
        haul.cleared ? t.result.cleared(haul.cleared) : ''
      ]
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  const shoot = () => {
    const now = stateRef.current;

    if (now.phase !== 'aim' || !ready()) return;

    flush();

    const id = now.shots + 1;
    const shot = simulate(id, now.marbles, now.angle, now.power, now.big);

    apply({ phase: 'roll', shot, shots: id, focus: focusOn('roll'), notice: t.aim.rolling });

    // El temporizador se queda con este `settle`, que lee todo de `stateRef`
    if (canAnimate) rolling.current = window.setTimeout(settle, shot.ms + 200);
    else settle();
  };

  /** Tras un error: la misma pregunta, sin la respuesta descartada. */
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

  /** Pasa a la siguiente pregunta o a los resultados. */
  const advance = () => {
    const now = stateRef.current;

    if (now.phase !== 'result' || !ready()) return;

    flush();

    // Las que salieron ya no están; si no queda ninguna, se vuelve a llenar el ruedo
    const left = now.marbles.filter((marble) => !marble.out);
    const rack = left.length ? now.rack : now.rack + 1;
    const marbles = left.length ? left : buildRack(rack);

    if (now.at === total - 1) {
      apply({ phase: 'done', marbles, rack, shot: null, focus: focusOn('summary'), notice: t.summary.kicker });
      onFinish?.(summaryOf(questions, stateRef.current));
      return;
    }

    const at = now.at + 1;

    apply({
      ...startTurn(questions[at]),
      phase: 'ask',
      at,
      marbles,
      rack,
      turn: now.turn + 1,
      focus: focusOn('answer'),
      notice: questionNotice(at)
    });
  };

  const restart = () => {
    window.clearTimeout(rolling.current);
    flush();
    held.current = null;
    onReset?.();

    const now = stateRef.current;

    apply({
      ...createState(questions),
      game: now.game + 1,
      turn: now.turn + 1,
      shots: now.shots,
      focus: focusOn('answer'),
      notice: `${t.live.restart} ${questionNotice(0)}`
    });
  };

  /** Los números (o las letras) responden, con el foco dentro del juego. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = stateRef.current;

    if (now.phase !== 'ask') return;

    const letter = 'abcd'.indexOf(event.key.toLowerCase());
    const slot = letter >= 0 ? letter : Number(event.key) - 1;

    if (!Number.isInteger(slot) || slot < 0 || slot >= now.options.length) return;

    event.preventDefault();
    answer(slot);
  };

  // Confeti cuando salen varias o la dorada
  useGSAP(
    () => {
      const fx = fxRef.current;
      const out = rootRef.current?.querySelector('[data-out]');
      const { haul } = stateRef.current;

      if (state.phase !== 'result' || !haul || !(haul.count >= 2 || haul.gold) || !canAnimate || !fx || !out) return;

      gsap.delayedCall(0.05, () => {
        burst(fx, centerIn(out.getBoundingClientRect(), fx.getBoundingClientRect()), {
          className: css.spark,
          colors: FX_COLORS,
          shapes: CONFETTI,
          count: 30,
          reach: [30, 130],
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
      const stage = root?.querySelector('[data-scene]');

      if (to === 'summary') {
        focusSpan(summaryRef.current, summaryRef.current?.closest('section'), summaryRef.current?.closest('section'));
      } else if (to === 'aim') {
        // Se ven el patio y los controles
        focusSpan(aimRef.current, stage, root?.querySelector('[data-controls]'));
      } else if (to === 'roll') {
        // La rodada se tiene que ver completa
        focusSpan(actionRef.current, stage, stage);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        // Tras un tiro basta con ver lo que dio; lo aprendido queda debajo
        focusSpan(target, stage, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'marbles', label: t.hud.marbles, icon: 'marble' as const, value: state.bag.length },
    { id: 'run', label: t.hud.run, icon: 'flame' as const, value: state.run }
  ];
  const hidden = Math.max(0, state.bag.length - BAG_SHOWN);

  return (
    <div ref={rootRef} className={`${css.canicas} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <CanicasIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <CanicasBoard
          key={state.game}
          phase={state.phase}
          marbles={state.marbles}
          shot={state.shot}
          haul={state.haul}
          big={state.big}
          angle={state.angle}
          power={state.power}
          onAim={(angle) => aim({ angle })}
        />

        <p className={css.bag}>
          <span aria-hidden="true">{state.bag.length ? t.bag : t.bagEmpty}</span>
          <span className="u-sr-only">{t.bagCount(state.bag.length)}</span>
          {state.bag.slice(-BAG_SHOWN).map((color, i) => (
            <span
              key={hidden + i}
              className={css.won}
              style={{ '--light': COLORS[color][0], '--dark': COLORS[color][1] } as React.CSSProperties}
              aria-hidden="true"
            />
          ))}
          {hidden > 0 && <span aria-hidden="true">+{hidden}</span>}
        </p>
      </div>

      <div className={css.console}>
        {done ? (
          <CanicasSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <CanicasCard
            question={question}
            state={state}
            total={total}
            answerRef={answerRef}
            actionRef={actionRef}
            aimRef={aimRef}
            onAnswer={answer}
            onContinue={proceed}
            onAim={aim}
            onShoot={shoot}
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

GameCanicas.Init = CanicasInit;

export { GameCanicas };
