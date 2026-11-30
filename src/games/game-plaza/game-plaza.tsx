import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { burst, centerIn, focusInView, ring } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import {
  FLIGHT_MS,
  FX_COLORS,
  i18n,
  MAX_NAPAS,
  rankOf,
  SCORE,
  STALL_COLORS,
  START_NAPAS,
  STREAK_NAPA
} from './lib/constant';
import { itemOf, napaTarget, pointsFor, stallName, startRound, totalItems } from './lib/market';
import { PlazaBackdrop } from './plaza-backdrop';
import { PlazaCard } from './plaza-card';
import { PlazaIcon } from './plaza-icons';
import { PlazaInit } from './plaza-init';
import { PlazaStallView } from './plaza-stall';
import { PlazaSummary } from './plaza-summary';

import type { FocusTarget, PlazaItem, PlazaResult, PlazaRound, PlazaSummary as Summary, State } from './types/types';

import css from './game-plaza.module.css';

const CONFETTI_SHAPES = ['polygon(0 0, 100% 0, 100% 100%, 0 100%)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se deja ver el error (o el último acierto) antes de entregar el resultado. */
const RESULT_MS = { final: 900, wrong: 700 };
/** Desplazamiento (px) a partir del cual un toque sobre el producto cuenta como arrastre. */
const DRAG_MIN = 6;
/**
 * Pausa (ms) tras cada llegada en la que no se admite otro envío: sin animaciones el vuelo es instantáneo y un doble
 * clic mandaría al mismo puesto el producto siguiente.
 */
const REPEAT_GUARD_MS = 400;

const createState = (rounds: PlazaRound[], notice = ''): State => ({
  phase: 'pick',
  at: 0,
  ...startRound(rounds[0]),
  score: 0,
  streak: 0,
  bestStreak: 0,
  firstTry: 0,
  attempts: 0,
  napas: START_NAPAS,
  napasUsed: 0,
  focus: null,
  notice
});

const summaryOf = (rounds: PlazaRound[], state: State): Summary => ({
  score: state.score,
  total: totalItems(rounds),
  firstTry: state.firstTry,
  bestStreak: state.bestStreak,
  attempts: state.attempts,
  napasUsed: state.napasUsed,
  rank: rankOf(state.firstTry, totalItems(rounds))
});

/** El puesto que está bajo el puntero. */
const stallAt = (root: Element, x: number, y: number) =>
  [...root.querySelectorAll<HTMLElement>('[data-stall]')].find((el) => {
    const box = el.getBoundingClientRect();

    return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
  });

interface Props {
  /** Los mercados, en orden. Pásalos como constante: no cambian mientras se juega. */
  rounds: PlazaRound[];
  /**
   * Se llama con cada envío. Los aciertos se entregan al instante (el juego ya da su propia retroalimentación); los
   * errores y el último acierto, un instante después, para que se vea la animación antes de un modal de la página.
   */
  onResult?: (result: PlazaResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof PlazaInit;
};

/**
 * Plaza de mercado: clasificar.
 *
 * - Cada puesto es una categoría. El producto en la mano se lleva a su puesto tocándolo o arrastrando el producto.
 * - Con un error el producto vuelve al canasto y ese puesto queda descartado para él.
 * - La ñapa descarta un puesto que no es; se gana otra cada 3 aciertos seguidos.
 */
const GamePlaza: React.FC<Props> & SubComponents = ({ rounds, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const [state, patch] = useReducer((prev: State, next: Partial<State>) => ({ ...prev, ...next }), rounds, createState);
  const stateRef = useRef(state); // Los callbacks leen el estado de ahora, no el de cuando se programaron
  stateRef.current = state;

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const tokenRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const landing = useRef<ReturnType<typeof setTimeout>>();
  /** Desde dónde sale el producto que va en el aire. */
  const origin = useRef<DOMRect | null>(null);
  const drag = useRef<(() => void) | null>(null);
  const landedAt = useRef(-REPEAT_GUARD_MS);

  const round = rounds[state.at];

  useEffect(
    () => () => {
      clearTimeout(landing.current);
      drag.current?.();
    },
    []
  );

  const focusOn = (to: FocusTarget) => ({ to, n: (stateRef.current.focus?.n ?? 0) + 1 });

  const send = (stall: string, from?: DOMRect) => {
    const now = stateRef.current;
    const id = now.queue[0];

    if (now.phase !== 'pick' || !id || now.excluded[id]?.[stall]) return;
    if (performance.now() - landedAt.current < REPEAT_GUARD_MS) return;

    flush(); // Un resultado en espera se entrega antes de empezar otro envío
    origin.current = from ?? tokenRef.current?.getBoundingClientRect() ?? null;
    patch({ phase: 'flying', chosen: stall });

    clearTimeout(landing.current);
    landing.current = setTimeout(() => landRef.current(), canAnimate ? FLIGHT_MS : 30);
  };

  /** El producto llega al puesto: se revisa, se puntúa y se entrega el resultado. */
  const land = () => {
    const now = stateRef.current;
    const current = rounds[now.at];
    const item = itemOf(current, now.queue[0]);
    const stall = now.chosen;

    if (now.phase !== 'flying' || !item || !stall) return;

    landedAt.current = performance.now();

    const ok = item.stall === stall;
    const tries = (now.tries[item.id] ?? 0) + 1;
    const first = ok && tries === 1;
    const streak = first ? now.streak + 1 : 0;
    const points = ok ? pointsFor(first, streak) : 0;
    const earned = first && streak % STREAK_NAPA === 0 && now.napas < MAX_NAPAS;
    const queue = ok ? now.queue.slice(1) : now.queue;
    const complete = ok && queue.length === 0;
    const bonus = complete && now.roundMistakes === 0 ? SCORE.bonus : 0;
    const next = itemOf(current, queue[0]);
    const result: PlazaResult = {
      result: ok,
      question: item.id,
      round: current.id,
      stall,
      attempts: tries,
      streak,
      points
    };
    const name = stallName(current, stall);

    patch({
      phase: complete ? 'round' : ok ? 'pick' : 'wrong',
      queue,
      placed: ok ? { ...now.placed, [stall]: [...(now.placed[stall] ?? []), item.id] } : now.placed,
      excluded: ok ? now.excluded : { ...now.excluded, [item.id]: { ...now.excluded[item.id], [stall]: 'wrong' } },
      tries: { ...now.tries, [item.id]: tries },
      chosen: ok ? null : stall,
      last: { ok, item: item.id, stall, points, earned },
      roundMistakes: now.roundMistakes + (ok ? 0 : 1),
      roundBonus: bonus,
      score: now.score + points + bonus,
      streak,
      bestStreak: Math.max(now.bestStreak, streak),
      firstTry: now.firstTry + (first ? 1 : 0),
      attempts: now.attempts + 1,
      napas: now.napas + (earned ? 1 : 0),
      focus: complete ? focusOn('next') : ok ? now.focus : focusOn('continue'),
      notice: !ok
        ? t.wrong.text(item.label, name)
        : [
            t.placed(item.label, name),
            earned ? t.earned : '',
            complete ? t.done.title : next ? t.live.next(next.label) : ''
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

  /** Tras un error: el producto va al final del canasto. */
  const proceed = () => {
    flush();

    const now = stateRef.current;

    if (now.phase !== 'wrong') return;

    const queue = [...now.queue.slice(1), now.queue[0]];
    const next = itemOf(rounds[now.at], queue[0]);

    onReset?.();
    patch({
      phase: 'pick',
      queue,
      chosen: null,
      last: null,
      focus: focusOn('stall'),
      notice: next ? t.live.next(next.label) : ''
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
    const fresh = startRound(next);

    patch({
      phase: 'pick',
      at: now.at + 1,
      ...fresh,
      focus: focusOn('stall'),
      notice: `${t.live.round(next.title)} ${t.live.next(itemOf(next, fresh.queue[0])?.label ?? '')}`
    });
  };

  const askNapa = () => {
    const now = stateRef.current;
    const current = rounds[now.at];
    const id = now.queue[0];
    const target = now.phase === 'pick' && now.napas > 0 ? napaTarget(current, now) : null;

    if (!target) return;

    patch({
      excluded: { ...now.excluded, [id]: { ...now.excluded[id], [target.id]: 'napa' } },
      napas: now.napas - 1,
      napasUsed: now.napasUsed + 1,
      notice: t.live.napa(target.name)
    });
  };

  const restart = () => {
    flush();
    onReset?.();
    patch({ ...createState(rounds, t.live.restart), focus: focusOn('stall') });
  };

  // Arrastrar el producto hasta un puesto (atajo para ratón y pantalla táctil)
  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const token = event.currentTarget;
    const root = rootRef.current;

    if (event.button !== 0 || stateRef.current.phase !== 'pick' || !root) return;

    event.preventDefault();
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
      token.setAttribute('data-dragging', '');
      gsap.set(token, { x: dx, y: dy });
      mark(stallAt(root, e.clientX, e.clientY));
    };

    const end = (e: PointerEvent) => {
      const target = moved && e.type === 'pointerup' ? over?.dataset.stall : undefined;
      const from = token.getBoundingClientRect();

      stop();

      if (target) {
        gsap.set(token, { x: 0, y: 0 });
        send(target, from);
        return;
      }

      gsap.to(token, { x: 0, y: 0, duration: canAnimate ? 0.35 : 0, ease: 'back.out(1.6)' });
    };

    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      token.removeAttribute('data-dragging');
      mark(undefined);
      drag.current = null;
    };

    drag.current = stop;
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  // El producto vuela en arco desde la mano (o desde donde se soltó) hasta la caja del puesto
  useGSAP(
    () => {
      const fx = fxRef.current;
      const root = rootRef.current;
      const from = origin.current;

      if (state.phase !== 'flying' || !canAnimate || !fx || !root || !from) return;

      const crate = root.querySelector(`[data-stall="${state.chosen}"] [data-crate]`);
      const art = tokenRef.current?.firstElementChild;

      if (!crate || !art) return;

      const layer = fx.getBoundingClientRect();
      const start = centerIn(from, layer);
      const end = centerIn(crate.getBoundingClientRect(), layer);
      const flyer = art.cloneNode(true) as Element;
      const seconds = FLIGHT_MS / 1000;

      flyer.setAttribute('class', css.flyer);
      fx.appendChild(flyer);
      gsap.set(flyer, { x: start.x, y: start.y, xPercent: -50, yPercent: -50 });
      gsap
        .timeline()
        .to(flyer, { x: end.x, duration: seconds, ease: 'power1.inOut' }, 0)
        .to(flyer, { y: Math.min(start.y, end.y) - 70, duration: seconds * 0.5, ease: 'power2.out' }, 0)
        .to(flyer, { y: end.y, duration: seconds * 0.5, ease: 'power2.in' }, seconds * 0.5)
        .to(flyer, { rotation: 360, scale: 0.55, duration: seconds, ease: 'none' }, 0);

      return () => fx.replaceChildren();
    },
    { scope: rootRef, dependencies: [state.phase, canAnimate], revertOnUpdate: true }
  );

  const { contextSafe } = useGSAP({ scope: rootRef });

  // Llegada: el puesto celebra (confeti y puntos) o se niega (sacudida y anillo rojo)
  const react = contextSafe((ok: boolean, stall: string, points: number) => {
    const fx = fxRef.current;
    const root = rootRef.current;
    const body = root?.querySelector<HTMLElement>(`[data-stall="${stall}"] [data-body]`);

    if (!fx || !root || !body) return;

    const layer = fx.getBoundingClientRect();
    const at = centerIn(body.getBoundingClientRect(), layer);

    if (ok) {
      gsap.fromTo(body, { y: 12, scale: 0.94 }, { y: 0, scale: 1, duration: 0.5, ease: 'elastic.out(1.3, 0.4)' });
      gsap.fromTo(
        body.querySelector('[data-crate]')?.lastElementChild ?? [],
        { scale: 2.2 },
        { scale: 1, duration: 0.4 }
      );
      ring(fx, at, css.ring, '#ffbe0b');
      burst(fx, at, { className: css.spark, colors: FX_COLORS, shapes: CONFETTI_SHAPES, count: 14, reach: [45, 100] });

      const gain = document.createElement('span');

      gain.className = css.gain;
      gain.textContent = `+${points}`;
      fx.appendChild(gain);
      gsap.fromTo(
        gain,
        { x: at.x, y: at.y, xPercent: -50, yPercent: -50, scale: 0.4 },
        { y: at.y - 80, scale: 1.2, opacity: 0, duration: 1.1, ease: 'power1.out', onComplete: () => gain.remove() }
      );
      return;
    }

    gsap.fromTo(body, { x: -10 }, { x: 0, duration: 0.7, ease: 'elastic.out(1.6, 0.2)' });
    ring(fx, at, css.ring, '#e63946');
  });

  useEffect(() => {
    const { last } = state;

    if (last && canAnimate) react(last.ok, last.stall, last.points);
    // Solo al llegar un producto
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.attempts]);

  // Producto nuevo en la mano
  useGSAP(
    () => {
      if (!canAnimate || state.phase !== 'pick') return;

      gsap.fromTo(
        '[data-token] > *',
        { scale: 0.2, rotation: -40 },
        { scale: 1, rotation: 0, duration: 0.45, ease: 'back.out(2.2)', clearProps: 'transform' }
      );
    },
    { scope: rootRef, dependencies: [state.queue[0], state.at, canAnimate] }
  );

  // Mercado surtido: lluvia de confeti sobre cada puesto
  useGSAP(
    () => {
      const fx = fxRef.current;
      const root = rootRef.current;

      if (state.phase !== 'round' || !canAnimate || !fx || !root) return;

      const layer = fx.getBoundingClientRect();

      gsap.fromTo(
        '[data-stall] [data-body]',
        { y: 0 },
        { y: -12, duration: 0.25, yoyo: true, repeat: 3, stagger: 0.1, delay: 0.5, ease: 'power2.out' }
      );
      root.querySelectorAll('[data-stall]').forEach((el) =>
        burst(fx, centerIn(el.getBoundingClientRect(), layer), {
          className: css.spark,
          colors: FX_COLORS,
          shapes: CONFETTI_SHAPES,
          count: 16,
          reach: [60, 160],
          gravity: 70
        })
      );
    },
    { scope: rootRef, dependencies: [state.phase, canAnimate] }
  );

  // El foco acompaña a cada paso (no al montar)
  useEffect(() => {
    const to = state.focus?.to;

    if (!to) return;

    const frame = requestAnimationFrame(() => {
      if (to === 'stall') {
        focusInView(rootRef.current?.querySelector<HTMLElement>('[data-stall]:not([aria-disabled])'));
      } else focusInView(to === 'summary' ? summaryRef.current : actionRef.current);
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const item = itemOf(round, state.queue[0]);
  const itemsIn = (ids: string[] = []) => ids.flatMap((id): PlazaItem[] => round.items.filter((i) => i.id === id));
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'streak', label: t.hud.streak, icon: 'flame' as const, value: state.streak },
    { id: 'napas', label: t.hud.napas, icon: 'gift' as const, value: state.napas },
    { id: 'left', label: t.hud.left, icon: 'basket' as const, value: state.queue.length }
  ];

  return (
    <div ref={rootRef} className={`${css.plaza} ${addClass ?? ''}`} data-phase={state.phase}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <PlazaIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <div className={css.square}>
          <PlazaBackdrop />
          <ul
            className={css.stalls}
            aria-label={t.stalls}
            style={{ '--stalls': round.stalls.length } as React.CSSProperties}
          >
            {round.stalls.map(({ id, name, color }, i) => {
              const items = itemsIn(state.placed[id]);
              const excluded = item && !done ? state.excluded[item.id]?.[id] : undefined;
              const judged = state.phase !== 'flying' && state.last?.stall === id ? state.last : null;
              const wrong = state.phase === 'wrong' && judged;
              const playing = state.phase === 'pick' || state.phase === 'flying';

              return (
                <li key={`${round.id}-${id}`}>
                  <PlazaStallView
                    id={id}
                    name={name}
                    color={color ?? STALL_COLORS[i % STALL_COLORS.length]}
                    look={i}
                    items={items}
                    mood={wrong ? 'sad' : judged?.ok || done ? 'happy' : 'idle'}
                    state={wrong ? 'ko' : judged?.ok ? 'ok' : undefined}
                    excluded={playing ? excluded : undefined}
                    disabled={state.phase !== 'pick' || !!excluded}
                    label={
                      playing && item
                        ? excluded
                          ? t.excluded[excluded](name)
                          : t.send(item.label, name, items.length)
                        : t.holds(name, items.length)
                    }
                    onSelect={() => send(id)}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className={css.console}>
        {done ? (
          <PlazaSummary
            rounds={rounds}
            summary={summaryOf(rounds, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <PlazaCard
            key={round.id}
            round={round}
            state={state}
            roundsTotal={rounds.length}
            tokenRef={tokenRef}
            actionRef={actionRef}
            onDragStart={startDrag}
            onNapa={askNapa}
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

GamePlaza.Init = PlazaInit;

export { GamePlaza };
