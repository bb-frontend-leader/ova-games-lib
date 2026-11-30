import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { FX_COLORS, i18n } from './lib/constant';
import { THROW_MS } from './lib/geometry';
import { ANSWER_TO, hasTip, MOVES, pitchFor, plain, pointsFor, rankOf, resolve, startTurn } from './lib/match';
import { YermisCard } from './yermis-card';
import { YermisIcon } from './yermis-icons';
import { YermisInit } from './yermis-init';
import { YermisMat } from './yermis-mat';
import { YermisScene } from './yermis-scene';
import { YermisSummary } from './yermis-summary';

import type { FocusTarget, Move, State, YermisQuestion, YermisResult, YermisSummary as Summary } from './types/types';

import css from './game-yermis.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la calle. */
const RESULT_MS = { final: 1600, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni se mueve sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…»”]$/.test(text) ? text : `${text}.`);

const createState = (questions: YermisQuestion[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  stacked: 0,
  pending: 0,
  turn: 0,
  tries: {},
  run: 0,
  streak: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  throws: 0,
  dodges: 0,
  catches: 0,
  bestStreak: 0,
  focus: null,
  notice
});

const summaryOf = (questions: YermisQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  throws: state.throws,
  dodges: state.dodges,
  catches: state.catches,
  bestStreak: state.bestStreak,
  rank: rankOf(state.firstTry, questions.length, state.dodges, state.throws)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: YermisQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que la torre quede completa, para no taparla con un modal.
   */
  onResult?: (result: YermisResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al resultado, con las cifras de la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof YermisInit;
};

/**
 * Yermis: cada acierto da una tapa para la torre.
 *
 * - Antes de ponerla hay que librarse del pelotazo: agacharse, atajar o saltar.
 * - La pelota va hacia donde el ponchador mira; el brazo a veces amaga.
 * - Si lo ponchan, la tapa queda en el suelo y sube al librarse de otro pelotazo.
 * - Librarse seguido suma puntos; tres respuestas seguidas traen el aviso de un compañero.
 * - Un error descarta la respuesta.
 */
const GameYermis: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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
  const moveRef = useRef<HTMLButtonElement>(null);
  const flyRef = useRef<HTMLParagraphElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** La espera en curso: la pelota en el aire. */
  const timer = useRef<number>();
  /** El último acierto de la partida, a la espera de que la torre quede completa. */
  const held = useRef<(() => void) | null>(null);

  const question = questions[state.at];

  // Si el juego se desmonta antes de entregar el último acierto, se entrega igual
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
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
    const result: YermisResult = {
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
        shot: null,
        crossed: [...now.crossed, option],
        focus: focusOn('continue'),
        notice: [t.wrong.title, t.wrong.back].map(sentence).join(' ')
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    const pitch = pitchFor(now.throws, total);
    const tip = hasTip(run);

    apply({
      ...counters,
      phase: 'dodge',
      pitch,
      shot: null,
      tip,
      last: { text: chosen.text, points },
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('move'),
      notice: [
        t.correct,
        plain(current.explanation ?? ''),
        t.dodge.title,
        t.dodge.reading(t.arm[pitch.arm], t.look[pitch.look]),
        tip ? t.dodge.tip(t.shouts[ANSWER_TO[pitch.look]]) : ''
      ]
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** La pelota llegó: ahora se sabe si lo poncharon. */
  const landed = () => {
    const now = stateRef.current;
    const { shot } = now;

    if (now.phase !== 'throw' || !shot) return;

    window.clearTimeout(timer.current);

    const final = now.at === total - 1;
    const streak = shot.safe ? now.streak + 1 : 0;

    apply({
      phase: 'result',
      tip: false,
      streak,
      score: now.score + shot.points,
      stacked: now.stacked + shot.caps,
      pending: shot.safe ? 0 : now.pending + 1,
      throws: now.throws + 1,
      dodges: now.dodges + (shot.safe ? 1 : 0),
      catches: now.catches + (shot.safe && shot.move === 'catch' ? 1 : 0),
      bestStreak: Math.max(now.bestStreak, streak),
      focus: focusOn('next'),
      notice: (shot.safe
        ? [
            shot.move === 'catch' ? t.result.caught : t.result.safe,
            t.result.stacked(shot.caps),
            `+${shot.points}`,
            shot.bonus ? t.result.bonus(shot.bonus) : ''
          ]
        : [
            t.result.hit,
            t.result.was(t.look[shot.look], t.result.verbs[ANSWER_TO[shot.look]]),
            final ? t.result.lastLeft : t.result.left
          ]
      )
        .filter(Boolean)
        .map(sentence)
        .join(' ')
    });
  };

  /** La movida: el ponchador lanza. */
  const move = (choice: Move) => {
    const now = stateRef.current;

    if (now.phase !== 'dodge' || !now.pitch || !ready()) return;

    flush();
    apply({ phase: 'throw', shot: resolve(now, choice), focus: focusOn('flight'), notice: t.flight });

    // El temporizador se queda con este `landed`, que lee todo de `stateRef`
    if (canAnimate) timer.current = window.setTimeout(landed, THROW_MS);
    else landed();
  };

  // Si se detienen las animaciones con la pelota en el aire, el pelotazo se resuelve ya
  useEffect(() => {
    if (!canAnimate) landed();
    // `landed` lee todo de `stateRef`: solo importa cuándo cambia el movimiento
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canAnimate]);

  /** Tras caérsele la tapa: la misma pregunta, sin la respuesta descartada. */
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

  /** Pasa a la siguiente pregunta, al grito de «Yermis» o al resultado. */
  const advance = () => {
    const now = stateRef.current;

    if ((now.phase !== 'result' && now.phase !== 'yermis') || !ready()) return;

    flush();

    if (now.phase === 'yermis') {
      const summary = summaryOf(questions, now);

      release();
      apply({ phase: 'done', focus: focusOn('summary'), notice: t.summary.ranks[summary.rank] });
      onFinish?.(summary);
      return;
    }

    if (now.at === total - 1) {
      // El equipo sube las tapas que hayan quedado en el suelo
      apply({
        phase: 'yermis',
        stacked: total,
        pending: 0,
        focus: focusOn('next'),
        notice: [t.yermis.title, total === 1 ? t.yermis.one : t.yermis.text(total)].map(sentence).join(' ')
      });
      if (held.current) later(release, true, RESULT_MS.final);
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
    window.clearTimeout(timer.current);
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

  /** Los números (o las letras) responden y eligen la movida, con el foco dentro del juego. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = stateRef.current;
    const number = Number(event.key) - 1;

    if (now.phase === 'dodge') {
      const choice = MOVES[number];

      if (!choice) return;

      event.preventDefault();
      move(choice);
      return;
    }

    if (now.phase !== 'ask') return;

    const letter = 'abcd'.indexOf(event.key.toLowerCase());
    const slot = letter >= 0 ? letter : number;

    if (!Number.isInteger(slot) || slot < 0 || slot >= now.options.length) return;

    event.preventDefault();
    answer(slot);
  };

  // Papelitos al librarse y, muchos más, cuando la torre queda completa
  useGSAP(
    () => {
      const fx = fxRef.current;
      const scene = rootRef.current?.querySelector('[data-scene]');
      const { shot, phase } = stateRef.current;
      const complete = phase === 'yermis';

      if (!(complete || (phase === 'result' && shot?.safe)) || !canAnimate || !fx || !scene) return;

      (complete ? [0, 0.35, 0.7] : [0]).forEach((delay) => {
        gsap.delayedCall(delay, () => {
          const at = centerIn(scene.getBoundingClientRect(), fx.getBoundingClientRect());
          const spread = complete ? gsap.utils.random(-140, 140) : 0;

          burst(
            fx,
            { x: at.x + spread, y: at.y - 40 },
            {
              className: css.spark,
              colors: FX_COLORS,
              shapes: CONFETTI,
              count: complete ? 30 : 18,
              reach: [40, 170],
              gravity: 120
            }
          );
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
      } else if (to === 'move' || to === 'flight') {
        // Se ven la calle y las movidas
        focusSpan((to === 'move' ? moveRef : flyRef).current, scene, mat);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        // Tras el pelotazo basta con ver lo que pasó; lo aprendido queda debajo
        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'tower', label: t.hud.tower, icon: 'tower' as const, value: `${state.stacked}/${total}` },
    { id: 'streak', label: t.hud.streak, icon: 'run' as const, value: state.streak }
  ];

  return (
    <div ref={rootRef} className={`${css.yermis} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <YermisIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <YermisScene
          key={state.game}
          phase={state.phase}
          pitch={state.pitch}
          shot={state.shot}
          stacked={state.stacked}
          pending={state.pending}
          total={total}
        />

        <YermisMat
          phase={state.phase}
          pitch={state.pitch}
          tip={state.tip}
          stacked={state.stacked}
          pending={state.pending}
          total={total}
          streak={state.streak}
          moveRef={moveRef}
          flyRef={flyRef}
          onMove={move}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <YermisSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <YermisCard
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

GameYermis.Init = YermisInit;

export { GameYermis };
