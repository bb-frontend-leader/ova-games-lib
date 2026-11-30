import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { AvesCard } from './aves-card';
import { AvesIcon } from './aves-icons';
import { AvesInit } from './aves-init';
import { AvesMat } from './aves-mat';
import { AvesScene } from './aves-scene';
import { AvesSummary } from './aves-summary';
import {
  BIRD_IDS,
  guideFor,
  hasGuide,
  lensFor,
  levelOf,
  offOf,
  plain,
  pointsFor,
  rankOf,
  SCORE,
  shotOf,
  spotsFor,
  stampOf,
  startTurn
} from './lib/birds';
import { FX_COLORS, i18n } from './lib/constant';

import type { AvesQuestion, AvesResult, AvesSummary as Summary, FocusTarget, State } from './types/types';

import css from './game-aves.module.css';

const CONFETTI = ['inset(25% 0)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en la selva. */
const RESULT_MS = { final: 1500, wrong: 1200 };
/** Pausa (ms) tras cambiar de paso: un doble toque no responde ni dispara sin haber mirado. */
const GUARD_MS = 400;

/** Cierra la frase para que el lector de pantalla haga la pausa. */
const sentence = (text: string) => (/[.!?…»”]$/.test(text) ? text : `${text}.`);

const speak = (parts: string[]) => parts.filter(Boolean).map(sentence).join(' ');

const createState = (questions: AvesQuestion[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startTurn(questions[0]),
  turn: 0,
  tries: {},
  run: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  photos: 0,
  sharp: 0,
  album: [],
  focus: null,
  notice
});

const summaryOf = (questions: AvesQuestion[], state: State): Summary => ({
  score: state.score,
  total: questions.length,
  firstTry: state.firstTry,
  attempts: state.attempts,
  photos: state.photos,
  sharp: state.sharp,
  album: state.album,
  rank: rankOf(state.firstTry, questions.length, state.album.length)
});

interface Props {
  /** Las preguntas con sus respuestas, en orden. Pásalas como constante. */
  questions: AvesQuestion[];
  /**
   * Se llama con cada respuesta. Los aciertos se entregan al instante; los errores, un momento después. El último
   * acierto de la partida espera a que se tome la foto, para no taparla con un modal.
   */
  onResult?: (result: AvesResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al pasar al resultado, con las cifras de la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof AvesInit;
};

/**
 * Avistamiento de aves: cada acierto da una foto.
 *
 * - En la selva se asoman cuatro cosas entre las hojas: tres aves y algo que engaña. Se elige a cuál apuntarle,
 *   comparando con el álbum.
 * - La cámara empieza desenfocada: se mueve el anillo y se dispara, sin límite de tiempo.
 * - Las aves nuevas suman más y completar el álbum, mucho más. Tres respuestas seguidas traen la ayuda de la guía.
 * - Un error espanta las aves: descarta la respuesta.
 */
const GameAves: React.FC<Props> & SubComponents = ({ questions, onResult, onReset, onFinish, addClass }) => {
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
  const spotRef = useRef<HTMLButtonElement>(null);
  const ringRef = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El último acierto de la partida, a la espera de la foto. */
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
    const result: AvesResult = {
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

    const spots = spotsFor(now.album);
    const guide = hasGuide(run) ? guideFor(spots, now.album) : null;

    apply({
      ...counters,
      phase: 'search',
      spots,
      guide,
      pick: null,
      lens: null,
      shot: null,
      last: { text: chosen.text, points },
      score: now.score + points,
      firstTry: now.firstTry + (first ? 1 : 0),
      focus: focusOn('spot'),
      notice: speak([
        t.correct,
        plain(current.explanation ?? ''),
        t.search.announce,
        guide === null ? '' : t.search.guide(guide + 1)
      ])
    });

    if (now.at === total - 1) held.current = deliver;
    else deliver();
  };

  /** Se le apunta a un escondite: sube la cámara. */
  const aim = (spot: number) => {
    const now = stateRef.current;

    if (now.phase !== 'search' || !now.spots[spot] || !ready()) return;

    flush();
    apply({ phase: 'focus', pick: spot, lens: lensFor(), focus: focusOn('ring'), notice: t.focus.announce });
  };

  const turnRing = (value: number, say?: boolean) => {
    const { phase, lens } = stateRef.current;

    if (phase !== 'focus' || !lens) return;

    const next = { ...lens, value: Math.min(100, Math.max(0, value)) };

    // Se cuenta lo que se ve sin decir cuánto falta
    apply(say ? { lens: next, notice: t.focus.levels[levelOf(offOf(next))] } : { lens: next });
  };

  const shoot = () => {
    const now = stateRef.current;
    const { pick, lens } = now;

    if (now.phase !== 'focus' || pick === null || !lens || !ready()) return;

    flush();

    const spot = now.spots[pick];
    const shot = shotOf(spot, offOf(lens), now.album);
    const stamp = stampOf(spot, shot);

    apply({
      phase: 'result',
      shot,
      photos: now.photos + 1,
      sharp: now.sharp + (spot.kind === 'bird' && shot.quality === 'sharp' ? 1 : 0),
      album: shot.fresh && spot.kind === 'bird' ? [...now.album, spot.id] : now.album,
      score: now.score + shot.points,
      focus: focusOn('next'),
      notice: speak([
        t.result[stamp],
        t.result.was(spot.kind === 'bird' ? t.birds[spot.id].name : t.decoys[spot.id].name),
        spot.kind === 'decoy' ? '' : shot.quality === 'blurry' ? t.result.lost : t.result[shot.quality],
        shot.fresh ? t.result.bonus(SCORE.fresh) : '',
        shot.complete ? t.result.album(SCORE.album) : '',
        `+${shot.points}`
      ])
    });

    if (held.current) later(release, true, RESULT_MS.final);
  };

  /** Tras espantar las aves: la misma pregunta, sin la respuesta descartada. */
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

  /** Pasa a la siguiente pregunta o al resultado. */
  const advance = () => {
    const now = stateRef.current;

    if (now.phase !== 'result' || !ready()) return;

    flush();

    if (now.at === total - 1) {
      const summary = summaryOf(questions, now);

      release();
      apply({ phase: 'done', focus: focusOn('summary'), notice: t.summary.ranks[summary.rank] });
      onFinish?.(summary);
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

  /** Los números responden (también las letras) y eligen escondite, con el foco dentro del juego. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const { phase, options, spots } = stateRef.current;

    if (phase !== 'ask' && phase !== 'search') return;

    const number = Number(event.key) - 1;
    const letter = phase === 'ask' ? 'abcd'.indexOf(event.key.toLowerCase()) : -1;
    const slot = letter >= 0 ? letter : number;
    const count = phase === 'ask' ? options.length : spots.length;

    if (!Number.isInteger(slot) || slot < 0 || slot >= count) return;

    event.preventDefault();

    if (phase === 'ask') answer(slot);
    else aim(slot);
  };

  // Papelitos cuando un ave nueva entra al álbum
  useGSAP(
    () => {
      const fx = fxRef.current;
      const scene = rootRef.current?.querySelector('[data-scene]');
      const { shot, phase } = stateRef.current;

      if (phase !== 'result' || !shot?.fresh || !canAnimate || !fx || !scene) return;

      const at = centerIn(scene.getBoundingClientRect(), fx.getBoundingClientRect());

      burst(fx, at, {
        className: css.spark,
        colors: FX_COLORS,
        shapes: CONFETTI,
        count: shot.complete ? 48 : 22,
        reach: [60, shot.complete ? 240 : 170],
        gravity: 120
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
      } else if (to === 'spot' || to === 'ring') {
        // Se ven la selva y lo que hay debajo
        focusSpan((to === 'spot' ? spotRef : ringRef).current, scene, mat);
      } else {
        const target = (to === 'answer' ? answerRef : actionRef).current;

        // Tras la foto basta con ver lo que pasó; lo aprendido queda debajo
        focusSpan(target, scene, target?.closest('[data-verdict]') ?? target?.closest('section'));
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const aimed = state.pick === null ? null : state.spots[state.pick];
  const fresh = state.phase === 'result' && state.shot?.fresh && aimed?.kind === 'bird' ? aimed.id : null;
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'question', label: t.hud.question, icon: 'question' as const, value: `${state.at + 1}/${total}` },
    { id: 'birds', label: t.hud.birds, icon: 'bird' as const, value: `${state.album.length}/${BIRD_IDS.length}` },
    { id: 'sharp', label: t.hud.sharp, icon: 'focus' as const, value: state.sharp }
  ];

  return (
    <div ref={rootRef} className={`${css.aves} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <AvesIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <AvesScene
          key={state.game}
          phase={state.phase}
          turn={state.turn}
          spots={state.spots}
          guide={state.guide}
          pick={state.pick}
          lens={state.lens}
          shot={state.shot}
          spotRef={spotRef}
          onAim={aim}
        />

        <AvesMat
          phase={state.phase}
          lens={state.lens}
          album={state.album}
          fresh={fresh}
          ringRef={ringRef}
          onRing={turnRing}
          onShoot={shoot}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <AvesSummary
            questions={questions}
            summary={summaryOf(questions, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <AvesCard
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

GameAves.Init = AvesInit;

export { GameAves };
