import { useEffect, useMemo, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { focusSpan } from '@/games/lib/focus-span';
import { burst, centerIn, focusInView } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { GolosaCard } from './golosa-card';
import { GolosaCourt } from './golosa-court';
import { GolosaIcon } from './golosa-icons';
import { GolosaInit } from './golosa-init';
import { GolosaSummary } from './golosa-summary';
import { FX_COLORS, i18n, rankOf, SCORE } from './lib/constant';
import { buildGolosas, chipsFor, hasLetters, plain, pointsFor, squareKey, startGolosa, stoneFor } from './lib/court';

import type { FocusTarget, Golosa, GolosaQuestion, GolosaResult, GolosaSummary as Summary, State } from './types/types';

import css from './game-golosa.module.css';

const FLECKS = ['circle(50%)', 'polygon(20% 0, 100% 30%, 70% 100%, 0 70%)', 'inset(20% 0)'];
/** Lo que se espera antes de entregar un error o el último acierto, para que se vea lo que pasa en el juego. */
const RESULT_MS = { final: 1500, wrong: 900 };
/** Pausa (ms) tras cambiar de paso: un doble toque no salta sin haber leído. */
const GUARD_MS = 400;

const createState = (golosas: Golosa[], notice = ''): State => ({
  phase: 'ask',
  game: 0,
  at: 0,
  ...startGolosa(golosas[0]),
  turn: 0,
  run: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  remembered: 0,
  bestRun: 0,
  clean: 0,
  focus: null,
  notice
});

const summaryOf = (golosas: Golosa[], state: State, memory: boolean): Summary => {
  const total = golosas.reduce((sum, { questions }) => sum + questions.length, 0);

  return {
    score: state.score,
    total,
    firstTry: state.firstTry,
    attempts: state.attempts,
    remembered: state.remembered,
    recallable: memory ? total : 0,
    bestRun: state.bestRun,
    clean: state.clean,
    rank: rankOf(state.firstTry, total)
  };
};

interface Props {
  /**
   * Las preguntas con sus respuestas, en orden. El juego las reparte en golosas de hasta cinco. Pásalas como
   * constante: no cambian mientras se juega.
   */
  questions: GolosaQuestion[];
  /** Con `false` no hay bajada de memoria. */
  memory?: boolean;
  /**
   * Se llama con cada salto. Los aciertos se entregan al instante; los errores, un momento después. El último acierto
   * de la partida espera a que se termine de bajar, para no tapar el juego con un modal.
   */
  onResult?: (result: GolosaResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof GolosaInit;
};

/**
 * La golosa: cada pregunta es un nivel y se sube saltando solo sobre la respuesta correcta.
 *
 * - Las respuestas cortas van escritas en las casillas; si son largas o son cuatro, las casillas llevan letras.
 * - Una casilla equivocada queda tachada y hay que volver a saltar.
 * - En el cielo la lluvia borra la tiza: se baja recordando qué se pisó, por puntos extra.
 * - Una vez por golosa, la piedrita tacha una casilla falsa (cuando hay tres).
 */
const GameGolosa: React.FC<Props> & SubComponents = ({
  questions,
  memory = true,
  onResult,
  onReset,
  onFinish,
  addClass
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const golosas = useMemo(() => buildGolosas(questions), [questions]);

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const [state, patch] = useReducer(
    (prev: State, next: Partial<State>) => ({ ...prev, ...next }),
    golosas,
    (list) => createState(list)
  );
  const stateRef = useRef(state); // Los manejadores leen el estado de ahora, aunque lleguen dos toques seguidos
  stateRef.current = state;

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const squareRef = useRef<HTMLButtonElement>(null);
  const answerRef = useRef<HTMLButtonElement>(null);
  const chipRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  /** El último acierto de la partida, a la espera de que se termine de bajar. */
  const held = useRef<(() => void) | null>(null);

  const golosa = golosas[state.at];
  const arrived = state.phase === 'sky' || state.phase === 'home';
  /** La primera casilla sin tachar del nivel. */
  const focusSquare = state.layout[state.level]?.findIndex(
    (_, i) => !state.crossed.includes(squareKey(state.level, i))
  );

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

  const questionNotice = (current: Golosa, level: number) =>
    t.live.question(level + 1, plain(current.questions[level].question));

  /** Salta a una casilla del nivel en juego. */
  const jump = (square: number) => {
    const now = stateRef.current;
    const current = golosas[now.at];
    const question = current.questions[now.level];
    const target = now.layout[now.level]?.[square];
    const key = squareKey(now.level, square);

    if (now.phase !== 'ask' || !question || !target || now.crossed.includes(key) || !ready()) return;

    flush(); // Un resultado en espera se entrega antes del siguiente salto

    const ok = target.ok;
    const previous = now.tries[question.id] ?? 0;
    const first = ok && previous === 0;
    const points = ok ? pointsFor(first) : 0;
    const run = ok ? now.run + 1 : 0;
    const result: GolosaResult = {
      result: ok,
      question: question.id,
      option: target.text,
      attempts: previous + 1,
      points
    };
    const counters = {
      tries: { ...now.tries, [question.id]: previous + 1 },
      run,
      attempts: now.attempts + 1,
      bestRun: Math.max(now.bestRun, run),
      turn: now.turn + 1,
      echo: null
    };
    const deliver = () => onResult?.(result);

    if (!ok) {
      apply({
        ...counters,
        phase: 'wrong',
        slip: square,
        crossed: [...now.crossed, key],
        misses: now.misses + 1,
        focus: focusOn('continue'),
        notice: `${t.wrong.title}. ${t.wrong.back}`
      });
      later(deliver, false, RESULT_MS.wrong);
      return;
    }

    const level = now.level + 1;
    const top = level === current.questions.length;
    const skyBonus = top && !now.misses ? SCORE.clean : 0;
    const praise = [t.correct, plain(target.text), plain(question.explanation ?? '')].filter(Boolean).join(' ');

    apply({
      ...counters,
      phase: top ? 'sky' : 'ask',
      level,
      path: [...now.path, square],
      last: { id: question.id, points },
      skyBonus,
      score: now.score + points + skyBonus,
      firstTry: now.firstTry + (first ? 1 : 0),
      clean: now.clean + (skyBonus ? 1 : 0),
      focus: focusOn(top ? 'sky' : 'square'),
      notice: top
        ? [praise, t.sky_.title, skyBonus ? t.sky_.clean(skyBonus) : '', memory ? t.sky_.rain : '']
            .filter(Boolean)
            .join(' ')
        : `${praise} ${questionNotice(current, level)}`
    });

    if (!top || now.at < golosas.length - 1) {
      deliver();
      return;
    }

    held.current = deliver;
    // Sin bajada, el juego termina aquí
    if (!memory) later(release, true, RESULT_MS.final);
  };

  /** La piedrita tacha una casilla falsa. */
  const toss = () => {
    const now = stateRef.current;

    if (now.phase !== 'ask' || now.helpUsed || !ready()) return;

    const out = stoneFor(now.layout[now.level], now.level, now.crossed);

    if (out === undefined) return;

    const key = squareKey(now.level, out);

    apply({
      helpUsed: true,
      stone: key,
      crossed: [...now.crossed, key],
      focus: focusOn('square'),
      notice: t.stoned(plain(now.layout[now.level][out].text))
    });
  };

  /** Tras un error: de vuelta a la casilla anterior para intentarlo otra vez. */
  const proceed = () => {
    if (stateRef.current.phase !== 'wrong' || !ready()) return;

    flush();
    onReset?.();

    const now = stateRef.current;

    apply({
      phase: 'ask',
      slip: null,
      last: null,
      turn: now.turn + 1,
      focus: focusOn('square'),
      notice: questionNotice(golosas[now.at], now.level)
    });
  };

  /** Desde el cielo se empieza a bajar. */
  const down = () => {
    const now = stateRef.current;

    if (now.phase !== 'sky' || !memory || !ready()) return;

    flush();

    const current = golosas[now.at];
    const recallAt = current.questions.length - 1;

    apply({
      phase: 'recall',
      recallAt,
      chips: chipsFor(now.layout[recallAt]),
      last: null,
      turn: now.turn + 1,
      focus: focusOn('chip'),
      notice: `${t.recall.question(recallAt + 1)} ${plain(current.questions[recallAt].question)}`
    });
  };

  const recall = (chip: number) => {
    const now = stateRef.current;
    const current = golosas[now.at];
    const choice = now.chips[chip];

    if (now.phase !== 'recall' || choice === undefined || !ready()) return;

    const stepped = now.layout[now.recallAt][now.path[now.recallAt]].text;
    const ok = choice === stepped;
    const recallAt = now.recallAt - 1;
    const recalled = now.recalled.map((value, i) => (i === now.recallAt ? ok : value));
    const home = recallAt < 0;
    const echo = (ok ? t.recall.right : t.recall.wrong)(now.recallAt + 1, plain(stepped));
    const total = recalled.filter(Boolean).length;

    apply({
      phase: home ? 'home' : 'recall',
      recallAt,
      recalled,
      chips: home ? [] : chipsFor(now.layout[recallAt]),
      echo: { ok, level: now.recallAt },
      score: now.score + (ok ? SCORE.memory : 0),
      remembered: now.remembered + (ok ? 1 : 0),
      turn: now.turn + 1,
      focus: focusOn(home ? 'next' : 'chip'),
      notice: home
        ? `${echo} ${t.home.title} ${t.home.score(total, current.questions.length, total * SCORE.memory)}`
        : `${echo} ${t.recall.question(recallAt + 1)} ${plain(current.questions[recallAt].question)}`
    });

    if (home && held.current) later(release, true, RESULT_MS.final);
  };

  /** Pasa a la siguiente golosa, o a los resultados. */
  const advance = () => {
    const now = stateRef.current;
    const finished = now.phase === 'home' || (now.phase === 'sky' && !memory);

    if (!finished || !ready()) return;

    flush();

    if (now.at === golosas.length - 1) {
      apply({ phase: 'done', focus: focusOn('summary'), notice: t.summary.kicker });
      onFinish?.(summaryOf(golosas, stateRef.current, memory));
      return;
    }

    const next = golosas[now.at + 1];

    apply({
      ...startGolosa(next),
      phase: 'ask',
      at: now.at + 1,
      turn: now.turn + 1,
      focus: focusOn('square'),
      notice: `${t.live.next(now.at + 2, golosas.length)} ${questionNotice(next, 0)}`
    });
  };

  const restart = () => {
    flush();
    held.current = null;
    onReset?.();

    const now = stateRef.current;

    apply({
      ...createState(golosas),
      game: now.game + 1,
      turn: now.turn + 1,
      focus: focusOn('square'),
      notice: `${t.live.restart} ${questionNotice(golosas[0], 0)}`
    });
  };

  /** Los números (o las letras, cuando las casillas las llevan) eligen una respuesta, con el foco dentro del juego. */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = stateRef.current;
    const question = golosas[now.at].questions[now.level];
    const letter = now.phase === 'ask' && hasLetters(question) ? 'abcd'.indexOf(event.key.toLowerCase()) : -1;
    const slot = letter >= 0 ? letter : Number(event.key) - 1;
    const total = now.phase === 'ask' ? now.layout[now.level].length : now.phase === 'recall' ? now.chips.length : 0;

    if (!Number.isInteger(slot) || slot < 0 || slot >= total) return;

    event.preventDefault();
    (now.phase === 'ask' ? jump : recall)(slot);
  };

  // Polvo de tiza al llegar al cielo y al volver a la salida
  useGSAP(
    () => {
      const fx = fxRef.current;

      if (!arrived || !canAnimate || !fx) return;

      gsap.delayedCall(0.55, () => {
        const kid = rootRef.current?.querySelector('[data-pose]');

        if (!kid) return;

        burst(fx, centerIn(kid.getBoundingClientRect(), fx.getBoundingClientRect()), {
          className: css.spark,
          colors: FX_COLORS,
          shapes: FLECKS,
          count: 34,
          reach: [30, 150],
          gravity: 110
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
      // Al saltar se ven juntas la golosa (arriba) y la pregunta (abajo)
      if (to === 'square') {
        const root = rootRef.current;
        const answer = answerRef.current;

        if (answer) {
          focusSpan(answer, root?.querySelector('[data-level][data-state="current"]'), answer.closest('section'));
        } else {
          focusSpan(squareRef.current, squareRef.current, root?.querySelector('[data-prompt]'));
        }
        return;
      }

      const target = {
        continue: actionRef,
        sky: actionRef,
        chip: chipRef,
        next: actionRef,
        summary: summaryRef
      }[to].current;

      focusInView(target);
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'level', label: t.hud.level, icon: 'stairs' as const, value: `${state.level}/${golosa.questions.length}` },
    {
      id: 'memory',
      label: t.hud.memory,
      icon: 'memory' as const,
      value: memory ? `${state.recalled.filter(Boolean).length}/${golosa.questions.length}` : '—'
    },
    { id: 'run', label: t.hud.run, icon: 'flame' as const, value: state.run }
  ];

  return (
    <div ref={rootRef} className={`${css.golosa} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <GolosaIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <div className={css.stage} data-scene="">
          <GolosaCourt
            key={`${state.game}-${golosa.id}`}
            phase={state.phase}
            layout={state.layout}
            letters={golosa.questions.map(hasLetters)}
            level={state.level}
            path={state.path}
            slip={state.slip}
            crossed={state.crossed}
            stone={state.stone}
            recallAt={state.recallAt}
            recalled={state.recalled}
            onSquare={jump}
            focusRef={squareRef}
            focusSquare={focusSquare ?? -1}
          />
        </div>
      </div>

      <div className={css.console}>
        {done ? (
          <GolosaSummary
            golosas={golosas}
            summary={summaryOf(golosas, state, memory)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <GolosaCard
            key={golosa.id}
            golosa={golosa}
            state={state}
            total={golosas.length}
            memory={memory}
            answerRef={answerRef}
            chipRef={chipRef}
            actionRef={actionRef}
            onAnswer={jump}
            onStone={toss}
            onContinue={proceed}
            onDown={down}
            onRecall={recall}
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

GameGolosa.Init = GolosaInit;

export { GameGolosa };
