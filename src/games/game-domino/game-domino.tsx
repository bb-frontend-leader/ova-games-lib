import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { burst, centerIn, focusInView, ring } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { DominoCard } from './domino-card';
import { DominoIcon } from './domino-icons';
import { DominoInit } from './domino-init';
import { DominoSummary } from './domino-summary';
import { DominoTable } from './domino-table';
import { deal, isOpen, needOf, pointsFor, tileOf, totalPairs, whisperTargets } from './lib/chain';
import {
  FLIGHT_MS,
  FX_COLORS,
  i18n,
  MAX_WHISPERS,
  rankOf,
  SCORE,
  START_WHISPERS,
  STREAK_WHISPER
} from './lib/constant';

import type { DominoResult, DominoRound, DominoSummary as Summary, End, FocusTarget, State } from './types/types';

import css from './game-domino.module.css';

const CONFETTI_SHAPES = ['polygon(0 0, 100% 0, 100% 100%, 0 100%)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se deja ver el error (o la última unión) antes de entregar el resultado. */
const RESULT_MS = { final: 1800, wrong: 700 };
/** Desplazamiento (px) a partir del cual un clic sobre una ficha cuenta como arrastre. */
const DRAG_MIN = 8;
/**
 * Pausa (ms) tras cada jugada en la que no se admite otra: sin animaciones es instantánea y un doble clic jugaría
 * también la ficha que ocupe su lugar.
 */
const REPEAT_GUARD_MS = 400;

const createState = (rounds: DominoRound[], notice = ''): State => ({
  phase: 'pick',
  at: 0,
  ...deal(rounds[0]),
  excluded: {},
  tries: {},
  chosen: null,
  last: null,
  roundMistakes: 0,
  roundBonus: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  firstTry: 0,
  attempts: 0,
  whispers: START_WHISPERS,
  whispersUsed: 0,
  focus: null,
  notice
});

const summaryOf = (rounds: DominoRound[], state: State): Summary => ({
  score: state.score,
  total: totalPairs(rounds),
  firstTry: state.firstTry,
  bestStreak: state.bestStreak,
  attempts: state.attempts,
  hintsUsed: state.whispersUsed,
  rank: rankOf(state.firstTry, totalPairs(rounds))
});

/** El extremo que está bajo el puntero. */
const endAt = (root: Element, x: number, y: number) =>
  [...root.querySelectorAll<HTMLElement>('button[data-end]')].find((el) => {
    const box = el.getBoundingClientRect();

    return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
  });

interface Props {
  /** Las mesas, en orden. Pásalas como constante: no cambian mientras se juega. */
  rounds: DominoRound[];
  /**
   * Se llama con cada jugada. Los aciertos se entregan al instante (el juego ya da su propia retroalimentación); los
   * errores y la última unión, un instante después, para que se vea la animación antes de un modal de la página.
   */
  onResult?: (result: DominoResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof DominoInit;
};

/**
 * Dominó de conceptos.
 *
 * - Cada ficha lleva una definición y un concepto; en la cadena, cada vecindad une un concepto con su definición.
 * - La cadena tiene dos extremos abiertos: se elige uno y se toca la ficha que encaja (o se arrastra hasta él).
 * - Si no encaja, la ficha vuelve a la mano. El soplo deja solo dos candidatas; se gana otro cada 3 aciertos seguidos.
 * - Al cerrar los dos extremos hay ¡Dominó! y las fichas caen una tras otra.
 */
const GameDomino: React.FC<Props> & SubComponents = ({ rounds, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const [state, patch] = useReducer((prev: State, next: Partial<State>) => ({ ...prev, ...next }), rounds, createState);
  const stateRef = useRef(state); // Los callbacks leen el estado de ahora, no el de cuando se programaron
  stateRef.current = state;

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const landing = useRef<ReturnType<typeof setTimeout>>();
  /** Desde dónde sale la ficha que va en el aire. */
  const origin = useRef<{ el: HTMLElement; rect: DOMRect } | null>(null);
  const drag = useRef<(() => void) | null>(null);
  /** Hubo arrastre: el clic que le sigue no cuenta. */
  const dragged = useRef(false);
  const landedAt = useRef(-REPEAT_GUARD_MS);

  const round = rounds[state.at];

  useEffect(
    () => () => {
      clearTimeout(landing.current);
      drag.current?.();
    },
    []
  );

  const focusOn = (to: FocusTarget, at?: number) => ({ to, at, n: (stateRef.current.focus?.n ?? 0) + 1 });

  const noticeFor = (table: State, end: End) => {
    const need = needOf(table, end);

    return need ? t.live.end(t.end[end], t.need[end], need.text) : '';
  };

  const play = (tile: string, end?: End, from?: DOMRect) => {
    const now = stateRef.current;
    const side = end ?? now.end;
    const need = needOf(now, side);

    if (now.phase !== 'pick' || !need || !now.hand.includes(tile) || now.excluded[need.pair.id]?.[tile]) return;
    if (performance.now() - landedAt.current < REPEAT_GUARD_MS) return;

    flush(); // Un resultado en espera se entrega antes de empezar otra jugada

    const el = rootRef.current?.querySelector<HTMLElement>(`[data-tile="${tile}"]`);

    origin.current = el ? { el, rect: from ?? el.getBoundingClientRect() } : null;
    patch({ phase: 'flying', chosen: tile, end: side });

    clearTimeout(landing.current);
    landing.current = setTimeout(() => landRef.current(), canAnimate ? FLIGHT_MS : 30);
  };

  const playClick = (tile: string) => {
    if (!dragged.current) play(tile);

    dragged.current = false;
  };

  /** La ficha llega a la cadena: se revisa, se puntúa y se entrega el resultado. */
  const land = () => {
    const now = stateRef.current;
    const current = rounds[now.at];
    const need = needOf(now, now.end);
    const tile = tileOf(now, now.chosen);

    if (now.phase !== 'flying' || !need || !tile) return;

    landedAt.current = performance.now();

    const ok = tile.index === need.index;
    const key = need.pair.id;
    const tries = (now.tries[key] ?? 0) + 1;
    const first = ok && tries === 1;
    const streak = first ? now.streak + 1 : 0;
    const points = ok ? pointsFor(first, streak) : 0;
    const earned = first && streak % STREAK_WHISPER === 0 && now.whispers < MAX_WHISPERS;
    const lo = ok && now.end === 'left' ? tile.index! : now.lo;
    const hi = ok && now.end === 'right' ? tile.index! : now.hi;
    const complete = ok && lo === 0 && hi === now.chain.length;
    const bonus = complete && now.roundMistakes === 0 ? SCORE.bonus : 0;
    const hand = ok ? now.hand.filter((id) => id !== tile.id) : now.hand;
    // Si el extremo en juego se cerró, se pasa al otro
    const end: End = isOpen({ ...now, lo, hi }, now.end) ? now.end : now.end === 'left' ? 'right' : 'left';
    const result: DominoResult = {
      result: ok,
      question: key,
      round: current.id,
      end: now.end,
      attempts: tries,
      streak,
      points
    };

    patch({
      phase: complete ? 'round' : ok ? 'pick' : 'wrong',
      lo,
      hi,
      hand,
      end,
      excluded: ok ? now.excluded : { ...now.excluded, [key]: { ...now.excluded[key], [tile.id]: 'wrong' } },
      tries: { ...now.tries, [key]: tries },
      chosen: ok ? null : tile.id,
      last: { ok, pair: key, tile: tile.id, end: now.end, points, earned },
      roundMistakes: now.roundMistakes + (ok ? 0 : 1),
      roundBonus: bonus,
      score: now.score + points + bonus,
      streak,
      bestStreak: Math.max(now.bestStreak, streak),
      firstTry: now.firstTry + (first ? 1 : 0),
      attempts: now.attempts + 1,
      whispers: now.whispers + (earned ? 1 : 0),
      // La ficha jugada desaparece de la mano: el foco pasa a la que ocupa su lugar
      focus: complete ? focusOn('next') : ok ? focusOn('hand', now.hand.indexOf(tile.id)) : focusOn('continue'),
      notice: !ok
        ? t.wrong.text
        : [
            t.joined(need.pair.term),
            earned ? t.earned : '',
            complete ? t.done.title : noticeFor({ ...now, lo, hi }, end)
          ]
            .filter(Boolean)
            .join(' ')
    });

    const deliver = () => onResult?.(result);
    const final = complete && now.at === rounds.length - 1;

    if (ok && !final) {
      deliver();
      return;
    }

    // Sin movimiento no hay espera, pero se deja un instante para que el foco llegue al botón antes del modal
    defer(() => (canAnimate ? deliver() : void setTimeout(deliver, 60)), ok, ok ? RESULT_MS.final : RESULT_MS.wrong);
  };

  const landRef = useRef(land);
  landRef.current = land;

  const chooseEnd = (end: End) => {
    const now = stateRef.current;

    if (now.phase !== 'pick' || !isOpen(now, end) || now.end === end) return;

    patch({ end, notice: noticeFor(now, end) });
  };

  /** Tras un error: la ficha sigue en la mano, descartada para esa unión. */
  const proceed = () => {
    flush();

    const now = stateRef.current;

    if (now.phase !== 'wrong') return;

    onReset?.();
    patch({
      phase: 'pick',
      chosen: null,
      last: null,
      focus: focusOn('hand', now.chosen ? now.hand.indexOf(now.chosen) : 0),
      notice: noticeFor(now, now.end)
    });
  };

  const advance = () => {
    flush();

    const now = stateRef.current;

    if (now.phase !== 'round') return;

    if (now.at === rounds.length - 1) {
      patch({ phase: 'done', focus: focusOn('summary'), notice: t.summary.kicker });
      onFinish?.(summaryOf(rounds, now));
      return;
    }

    const next = rounds[now.at + 1];
    const table = deal(next);

    patch({
      phase: 'pick',
      at: now.at + 1,
      ...table,
      excluded: {},
      tries: {},
      chosen: null,
      last: null,
      roundMistakes: 0,
      roundBonus: 0,
      focus: focusOn('hand', 0),
      notice: `${t.live.round(next.title)} ${noticeFor({ ...now, ...table }, table.end)}`
    });
  };

  const whisper = () => {
    const now = stateRef.current;
    const need = needOf(now, now.end);
    const targets = now.phase === 'pick' && now.whispers > 0 ? whisperTargets(now) : [];

    if (!need || !targets.length) return;

    const key = need.pair.id;
    const out = Object.fromEntries(targets.map((id) => [id, 'whisper' as const]));

    patch({
      excluded: { ...now.excluded, [key]: { ...now.excluded[key], ...out } },
      whispers: now.whispers - 1,
      whispersUsed: now.whispersUsed + 1,
      notice: t.live.whisper
    });
  };

  const restart = () => {
    flush();
    onReset?.();
    patch({ ...createState(rounds, t.live.restart), focus: focusOn('hand', 0) });
  };

  // Arrastrar una ficha hasta un extremo (solo con ratón: en pantallas táctiles el gesto desplaza la página)
  const startDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    const tile = event.currentTarget;
    const root = rootRef.current;
    const id = tile.dataset.tile;

    dragged.current = false;

    if (event.pointerType !== 'mouse' || event.button !== 0 || !root || !id) return;

    drag.current?.();

    const start = { x: event.clientX, y: event.clientY };
    let moved = false;
    let over: HTMLElement | undefined;

    const mark = (el?: HTMLElement) => {
      if (el === over) return;

      over?.removeAttribute('data-over');
      over = el?.getAttribute('aria-disabled') ? undefined : el;
      over?.setAttribute('data-over', '');
    };

    const move = (e: PointerEvent) => {
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;

      if (!moved && Math.hypot(dx, dy) < DRAG_MIN) return;

      moved = true;
      dragged.current = true;
      tile.setAttribute('data-dragging', '');
      gsap.set(tile, { x: dx, y: dy });
      mark(endAt(root, e.clientX, e.clientY));
    };

    const end = (e: PointerEvent) => {
      const target = moved && e.type === 'pointerup' ? (over?.dataset.end as End | undefined) : undefined;
      const from = tile.getBoundingClientRect();

      stop();

      if (target) {
        gsap.set(tile, { clearProps: 'transform' });
        play(id, target, from);
        return;
      }

      if (moved) gsap.to(tile, { x: 0, y: 0, duration: canAnimate ? 0.3 : 0, clearProps: 'transform' });
    };

    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      tile.removeAttribute('data-dragging');
      mark(undefined);
      drag.current = null;
    };

    drag.current = stop;
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  // La ficha viaja de la mano a su hueco de la cadena
  useGSAP(
    () => {
      const fx = fxRef.current;
      const root = rootRef.current;
      const from = origin.current;

      if (state.phase !== 'flying' || !canAnimate || !fx || !root || !from) return;

      const index = state.end === 'left' ? state.lo - 1 : state.hi + 1;
      const slot = root.querySelector(`[data-slot="${index}"]`);

      if (!slot) return;

      const layer = fx.getBoundingClientRect();
      const start = centerIn(from.rect, layer);
      const box = slot.getBoundingClientRect();
      const end = centerIn(box, layer);
      const flyer = from.el.cloneNode(true) as HTMLElement;
      const seconds = FLIGHT_MS / 1000;

      flyer.removeAttribute('data-tile');
      flyer.removeAttribute('data-flying');
      flyer.setAttribute('tabindex', '-1');
      flyer.classList.add(css.flyer);
      flyer.style.width = `${from.rect.width}px`;
      flyer.style.height = `${from.rect.height}px`;
      fx.appendChild(flyer);
      gsap.set(flyer, { x: start.x, y: start.y, xPercent: -50, yPercent: -50 });
      gsap
        .timeline()
        .to(flyer, { x: end.x, y: end.y, duration: seconds, ease: 'power2.in' }, 0)
        .to(flyer, { scale: box.width / from.rect.width, rotation: -6, duration: seconds, ease: 'power1.in' }, 0);

      return () => fx.replaceChildren();
    },
    { scope: rootRef, dependencies: [state.phase, canAnimate], revertOnUpdate: true }
  );

  const { contextSafe } = useGSAP({ scope: rootRef });

  // Llegada: la ficha golpea la mesa (¡tac!) o el hueco la rechaza
  const react = contextSafe((ok: boolean, index: number) => {
    const fx = fxRef.current;
    const slot = rootRef.current?.querySelector<HTMLElement>(`[data-slot="${index}"]`);

    if (!fx || !slot) return;

    const at = centerIn(slot.getBoundingClientRect(), fx.getBoundingClientRect());

    if (ok) {
      gsap.fromTo(
        slot.firstElementChild,
        { scale: 1.7, rotation: -10 },
        { scale: 1, rotation: 0, duration: 0.28, ease: 'power3.in' }
      );
      gsap.fromTo(
        '[data-felt]',
        { y: 6 },
        { y: 0, duration: 0.45, delay: 0.28, ease: 'elastic.out(1.8, 0.3)', clearProps: 'transform' }
      );
      gsap.delayedCall(0.28, () => {
        ring(fx, at, css.ring, '#ffd166');
        burst(fx, at, { className: css.spark, colors: FX_COLORS, shapes: CONFETTI_SHAPES, count: 12, reach: [35, 90] });
      });
      return;
    }

    gsap.fromTo(slot, { x: -12 }, { x: 0, duration: 0.7, ease: 'elastic.out(1.6, 0.2)', clearProps: 'transform' });
    ring(fx, at, css.ring, '#ef476f');
  });

  useEffect(() => {
    const { last, lo, hi } = stateRef.current;

    if (!last || !canAnimate) return;

    const index = last.end === 'left' ? (last.ok ? lo : lo - 1) : last.ok ? hi : hi + 1;

    react(last.ok, index);
    // Solo al llegar una ficha
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.attempts]);

  // Mesa nueva: las fichas se reparten
  useGSAP(
    () => {
      if (!canAnimate) return;

      gsap.fromTo(
        '[data-tile]',
        { y: 30, rotation: 8, opacity: 0 },
        { y: 0, rotation: 0, opacity: 1, duration: 0.4, stagger: 0.07, ease: 'back.out(1.7)', clearProps: 'all' }
      );
    },
    { scope: rootRef, dependencies: [state.chain, canAnimate] }
  );

  // ¡Dominó!: las fichas caen una tras otra, se levantan y hay confeti
  useGSAP(
    () => {
      const fx = fxRef.current;
      const root = rootRef.current;

      if (state.phase !== 'round' || !canAnimate || !fx || !root) return;

      const bones = gsap.utils.toArray<HTMLElement>('[data-slot] > *');

      gsap
        .timeline({ delay: 0.65 })
        .to(bones, {
          rotation: 62,
          transformOrigin: '85% 100%',
          duration: 0.22,
          stagger: 0.09,
          ease: 'power2.in'
        })
        .to(bones, { rotation: 0, duration: 0.5, stagger: 0.05, ease: 'back.out(2)', clearProps: 'transform' }, '+=0.2')
        .call(() => {
          const layer = fx.getBoundingClientRect();

          bones.forEach((bone) =>
            burst(fx, centerIn(bone.getBoundingClientRect(), layer), {
              className: css.spark,
              colors: FX_COLORS,
              shapes: CONFETTI_SHAPES,
              count: 10,
              reach: [40, 130],
              gravity: 80
            })
          );
        });
    },
    { scope: rootRef, dependencies: [state.phase, canAnimate] }
  );

  // El foco acompaña a cada paso (no al montar)
  useEffect(() => {
    const focus = state.focus;

    if (!focus) return;

    const frame = requestAnimationFrame(() => {
      if (focus.to === 'hand') {
        const tiles = [...(rootRef.current?.querySelectorAll<HTMLElement>('[data-tile]') ?? [])];
        const from = Math.min(focus.at ?? 0, tiles.length - 1);
        const order = [...tiles.slice(from), ...tiles.slice(0, from)];

        focusInView(order.find((tile) => !tile.hasAttribute('data-excluded')) ?? order[0]);
      } else focusInView(focus.to === 'summary' ? summaryRef.current : actionRef.current);
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const links = state.chain.length;
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'streak', label: t.hud.streak, icon: 'flame' as const, value: state.streak },
    { id: 'whispers', label: t.hud.whispers, icon: 'whisper' as const, value: state.whispers },
    { id: 'left', label: t.hud.left, icon: 'link' as const, value: `${state.hi - state.lo}/${links}` }
  ];

  return (
    <div ref={rootRef} className={`${css.domino} ${addClass ?? ''}`} data-phase={state.phase}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <DominoIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <DominoTable key={round.id} state={state} onEnd={chooseEnd} />
      </div>

      <div className={css.console}>
        {done ? (
          <DominoSummary
            rounds={rounds}
            summary={summaryOf(rounds, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <DominoCard
            key={round.id}
            round={round}
            state={state}
            roundsTotal={rounds.length}
            actionRef={actionRef}
            onPlay={playClick}
            onDragStart={startDrag}
            onWhisper={whisper}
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

GameDomino.Init = DominoInit;

export { GameDomino };
