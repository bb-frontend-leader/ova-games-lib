import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { burst, centerIn, focusInView } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { ChivaCard } from './chiva-card';
import { ChivaIcon } from './chiva-icons';
import { ChivaInit } from './chiva-init';
import { ChivaScene, type SceneSeat } from './chiva-scene';
import { ChivaSummary } from './chiva-summary';
import { DRIVE_MS, FX_COLORS, i18n, MAX_HELPS, rankOf, START_HELPS } from './lib/constant';
import { assist, judge, startTrip, stepOf } from './lib/trip';

import type { ChivaResult, ChivaSummary as Summary, ChivaTrip, FocusTarget, State } from './types/types';

import css from './game-chiva.module.css';

const CONFETTI_SHAPES = ['polygon(0 0, 100% 0, 100% 100%, 0 100%)', 'circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)'];
/** Lo que se deja ver la llegada (o el frenazo) antes de entregar el resultado. */
const RESULT_MS = { ok: 900, wrong: 700 };

const createState = (trips: ChivaTrip[], notice = ''): State => ({
  phase: 'boarding',
  at: 0,
  ...startTrip(trips[0]),
  score: 0,
  helps: START_HELPS,
  streak: 0,
  bestStreak: 0,
  firstTry: 0,
  departures: 0,
  helpsUsed: 0,
  focus: null,
  notice
});

const summaryOf = (trips: ChivaTrip[], state: State): Summary => ({
  score: state.score,
  total: trips.length,
  firstTry: state.firstTry,
  departures: state.departures,
  helpsUsed: state.helpsUsed,
  bestStreak: state.bestStreak,
  rank: rankOf(state.firstTry, trips.length)
});

interface Props {
  /** Los tramos del viaje, en orden. Pásalos como constante: no cambian mientras se juega. */
  trips: ChivaTrip[];
  /** Se llama al llegar (o frenar) tras cada salida, un instante después, para que se vea el recorrido. */
  onResult?: (result: ChivaResult) => void;
  /** Se llama al volver a subir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar el viaje. */
  onFinish?: (summary: Summary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof ChivaInit;
};

/**
 * La chiva: ordenar secuencias.
 *
 * - Los pasos esperan desordenados en el paradero; al tocarlos se sientan en el siguiente puesto libre.
 * - Al arrancar, los pasos en su lugar quedan confirmados; los demás bajan y se vuelve a intentar.
 * - Cada secuencia correcta lleva la chiva a un pueblo. El ayudante sienta un paso en su puesto.
 */
const GameChiva: React.FC<Props> & SubComponents = ({ trips, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const [state, patch] = useReducer((prev: State, next: Partial<State>) => ({ ...prev, ...next }), trips, createState);
  const stateRef = useRef(state); // Los callbacks leen el estado de ahora, no el de cuando se programaron
  stateRef.current = state;

  const rootRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLHeadingElement>(null);
  const departRef = useRef<HTMLButtonElement>(null);
  const verdictRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const arrival = useRef<ReturnType<typeof setTimeout>>();
  /** Pasajero que acaba de tocar el paradero: vuela desde allí hasta su ventana. */
  const flight = useRef<{ seat: number; from: DOMRect } | null>(null);

  const trip = trips[state.at];

  useEffect(() => () => clearTimeout(arrival.current), []);

  const focusOn = (target: FocusTarget) => ({ target, n: (stateRef.current.focus?.n ?? 0) + 1 });

  const board = (id: string, from: Element) => {
    const now = stateRef.current;
    const seat = now.seats.indexOf(null);
    const step = stepOf(trips[now.at], id);

    if (now.phase !== 'boarding' || seat < 0 || !step || now.seats.includes(id)) return;

    const seats = now.seats.map((who, i) => (i === seat ? id : who));
    const start = now.queue.indexOf(id);
    // El foco sigue en el paradero: pasa al siguiente que espera y, sin nadie, a «¡Arrancar!»
    const next = [...now.queue.slice(start + 1), ...now.queue.slice(0, start)].find((who) => !seats.includes(who));

    flight.current = { seat, from: from.getBoundingClientRect() };
    patch({
      seats,
      focus: focusOn(next ? { to: 'step', id: next } : { to: 'depart' }),
      notice: `${t.live.boarded(step.text, seat + 1)}${next ? '' : ` ${t.ready}`}`
    });
  };

  const leave = (seat: number) => {
    const now = stateRef.current;
    const id = now.seats[seat];
    const step = stepOf(trips[now.at], id);

    if (now.phase !== 'boarding' || now.locked[seat] || !id || !step) return;

    patch({
      seats: now.seats.map((who, i) => (i === seat ? null : who)),
      focus: focusOn({ to: 'step', id }),
      notice: t.live.left(step.text)
    });
  };

  const clear = () => {
    const now = stateRef.current;
    const seats = now.seats.map((who, i) => (now.locked[i] ? who : null));
    const first = now.queue.find((id) => !seats.includes(id));

    if (now.phase !== 'boarding' || !first) return;

    patch({ seats, focus: focusOn({ to: 'step', id: first }), notice: t.live.cleared });
  };

  const help = () => {
    const now = stateRef.current;

    if (now.phase !== 'boarding' || now.helps < 1) return;

    const helped = assist(trips[now.at], now);
    const step = helped && stepOf(trips[now.at], helped.id);

    if (!helped || !step) return;

    patch({
      seats: helped.seats,
      locked: helped.locked,
      helps: now.helps - 1,
      helpsUsed: now.helpsUsed + 1,
      tripHelps: now.tripHelps + 1,
      // Con el último puesto confirmado o sin más ayudas, lo siguiente es arrancar
      focus: helped.seats.includes(null) ? now.focus : focusOn({ to: 'depart' }),
      notice: t.live.helped(step.text, helped.seat + 1)
    });
  };

  /** Fin del recorrido: se confirma lo correcto, se puntúa y se entrega el resultado. */
  const arrive = () => {
    const now = stateRef.current;
    const current = trips[now.at];

    if (now.phase !== 'driving') return;

    const { ok, right, bonus, points } = judge(current, now);
    const attempts = now.attempts + 1;
    const first = ok && attempts === 1;
    const streak = first ? now.streak + 1 : 0;
    const earned = first && now.helps < MAX_HELPS;
    const locked = now.locked.map((done, i) => done || right[i]);
    const result: ChivaResult = {
      result: ok,
      question: current.id,
      attempts,
      correct: right.filter(Boolean).length,
      total: right.length,
      order: now.seats.filter((id): id is string => id !== null),
      points
    };

    patch({
      phase: 'checked',
      verdict: { ok, right, bonus, points, earned },
      locked,
      attempts,
      score: now.score + points,
      streak,
      bestStreak: Math.max(now.bestStreak, streak),
      firstTry: now.firstTry + (first ? 1 : 0),
      helps: earned ? now.helps + 1 : now.helps,
      departures: now.departures + 1,
      focus: focusOn({ to: 'verdict' }),
      notice: ok ? t.verdict.ok(current.town) : `${t.verdict.ko} ${t.verdict.koText(result.correct, result.total)}`
    });

    const deliver = () => onResult?.(result);

    // Sin movimiento no hay espera, pero se deja un instante para que el foco llegue al botón antes del modal
    defer(() => (canAnimate ? deliver() : void setTimeout(deliver, 60)), ok, ok ? RESULT_MS.ok : RESULT_MS.wrong);
  };

  const arriveRef = useRef(arrive);
  arriveRef.current = arrive;

  const depart = () => {
    const now = stateRef.current;

    if (now.phase !== 'boarding' || now.seats.includes(null)) return;

    const { ok } = judge(trips[now.at], now);
    const screen = screenRef.current;

    patch({ phase: 'driving', verdict: null, notice: t.driving });

    // El recorrido se ve arriba: si la chiva quedó fuera de la pantalla, se acerca
    if (screen && screen.getBoundingClientRect().top < 0) {
      screen.scrollIntoView({ block: 'start', behavior: canAnimate ? 'smooth' : 'auto' });
    }

    clearTimeout(arrival.current);
    arrival.current = setTimeout(() => arriveRef.current(), canAnimate ? (ok ? DRIVE_MS.ok : DRIVE_MS.wrong) : 50);
  };

  /** Tras la revisión: reintentar, pasar al siguiente pueblo o ver los resultados. */
  const proceed = () => {
    flush(); // Si aún esperaba entregar el resultado, se entrega ya

    const now = stateRef.current;

    if (now.phase !== 'checked' || !now.verdict) return;

    if (!now.verdict.ok) {
      const seats = now.seats.map((who, i) => (now.locked[i] ? who : null));
      const first = now.queue.find((id) => !seats.includes(id));

      onReset?.();
      patch({
        phase: 'boarding',
        seats,
        verdict: null,
        focus: focusOn(first ? { to: 'step', id: first } : { to: 'depart' }),
        notice: t.live.retry
      });
      return;
    }

    if (now.at === trips.length - 1) {
      patch({ phase: 'done', focus: focusOn({ to: 'summary' }), notice: t.summary.kicker });
      onFinish?.(summaryOf(trips, now));
      return;
    }

    const next = trips[now.at + 1];

    patch({
      phase: 'boarding',
      at: now.at + 1,
      ...startTrip(next),
      focus: focusOn({ to: 'prompt' }),
      notice: t.live.next(next.town)
    });
  };

  const restart = () => {
    flush();
    onReset?.();
    patch({ ...createState(trips, t.live.restart), focus: focusOn({ to: 'prompt' }) });
  };

  const { contextSafe } = useGSAP({ scope: rootRef });

  // Subir: un punto del color del pasajero vuela del paradero a su ventana, y la chiva se mece
  useGSAP(
    () => {
      const pending = flight.current;
      const fx = fxRef.current;
      const root = rootRef.current;

      flight.current = null;

      if (!pending || !canAnimate || !fx || !root) return;

      const bay = root.querySelector(`[data-bay="${pending.seat}"]`);
      const rider = bay?.querySelector('[data-rider]');
      const face = root.querySelector(`[data-seat="${pending.seat}"] svg`);

      if (!bay || !rider) return;

      const layer = fx.getBoundingClientRect();
      const from = centerIn(pending.from, layer);
      const to = centerIn(bay.getBoundingClientRect(), layer);
      const flyer = face?.cloneNode(true) as SVGElement | undefined;
      const flying = contextSafe(() => {
        gsap.fromTo('[data-bus]', { y: 5 }, { y: 0, duration: 0.45, ease: 'elastic.out(1.4, 0.35)' });
        gsap.fromTo(
          rider,
          { scale: 0.3, opacity: 0, transformOrigin: '50% 100%' },
          { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2.4)' }
        );
        flyer?.remove();
      });

      if (!flyer) return;

      flyer.setAttribute('class', css.flyer);
      fx.appendChild(flyer);
      gsap.set(rider, { opacity: 0 });
      gsap.set(flyer, { x: from.x, y: from.y, xPercent: -50, yPercent: -50 });
      gsap
        .timeline({ onComplete: flying })
        .to(flyer, { x: to.x, duration: 0.5, ease: 'power1.inOut' }, 0)
        .to(flyer, { y: Math.min(from.y, to.y) - 60, duration: 0.25, ease: 'power2.out' }, 0)
        .to(flyer, { y: to.y, duration: 0.25, ease: 'power2.in' }, 0.25)
        .fromTo(flyer, { rotation: -20 }, { rotation: 0, duration: 0.5 }, 0);

      return () => {
        fx.replaceChildren();
        gsap.set(rider, { clearProps: 'all' });
      };
    },
    { scope: rootRef, dependencies: [state.seats, canAnimate], revertOnUpdate: false }
  );

  // En camino: pita, el paisaje corre, las ruedas giran y sale humo; si el orden es correcto aparece el letrero
  useGSAP(
    () => {
      const root = rootRef.current;

      if (state.phase !== 'driving' || !canAnimate || !root) return;

      const { ok } = judge(trips[state.at], stateRef.current);
      const seconds = (ok ? DRIVE_MS.ok : DRIVE_MS.wrong) / 1000;
      const layers = [
        { name: 'far', loops: 1 },
        { name: 'mid', loops: ok ? 2 : 1 },
        { name: 'road', loops: ok ? 4 : 2 }
      ].map((layer) => ({ ...layer, el: root.querySelector(`[data-layer="${layer.name}"]`) }));
      const wheels = root.querySelectorAll('[data-wheel]');
      const trail = { at: 0 };

      gsap.to(trail, {
        at: 1,
        duration: seconds,
        ease: 'power1.inOut',
        onUpdate: () => {
          layers.forEach(({ el, loops }) =>
            el?.setAttribute('transform', `translate(${-((trail.at * loops * 640) % 640)} 0)`)
          );
          gsap.set(wheels, { rotation: trail.at * (ok ? 1440 : 720), transformOrigin: '50% 50%' });
        }
      });

      gsap.fromTo(
        '[data-bus]',
        { y: 0 },
        { y: -3, duration: 0.11, repeat: Math.floor(seconds / 0.11) - 2, yoyo: true, ease: 'sine.inOut' }
      );

      gsap.fromTo(
        '[data-smoke]',
        { x: 0, y: 0, scale: 0.4, opacity: 0.85, transformOrigin: '50% 50%' },
        { x: -60, y: -26, scale: 2, opacity: 0, duration: 0.7, stagger: 0.23, repeat: Math.ceil(seconds / 0.9) }
      );

      gsap
        .timeline()
        .fromTo(
          '[data-horn]',
          { opacity: 0, scale: 0.3, transformOrigin: '20% 100%' },
          { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2.5)' }
        )
        .to('[data-horn]', { opacity: 0, duration: 0.25 }, 1);

      if (ok) {
        gsap.fromTo(
          '[data-sign]',
          { x: 220 },
          { x: 0, duration: seconds * 0.45, delay: seconds * 0.5, ease: 'power2.out' }
        );
      }
    },
    { scope: rootRef, dependencies: [state.phase, canAnimate], revertOnUpdate: true }
  );

  // Revisión: los números se destapan uno a uno; al llegar, confeti y saltos; con errores, frenazo
  useGSAP(
    () => {
      const fx = fxRef.current;
      const bus = rootRef.current?.querySelector('[data-bus]');
      const { verdict } = stateRef.current;

      if (state.phase !== 'checked' || !verdict || !canAnimate || !fx || !bus) return;

      gsap.fromTo(
        '[data-number]',
        { scale: 0, transformOrigin: '50% 50%' },
        { scale: 1, duration: 0.35, stagger: 0.07, ease: 'back.out(3)' }
      );

      if (!verdict.ok) {
        gsap.fromTo(
          bus,
          { rotation: 2.5, svgOrigin: '470 232' },
          { rotation: 0, duration: 0.7, ease: 'elastic.out(1.2, 0.3)' }
        );
        gsap.fromTo('[data-rider][data-state="ko"]', { x: -5 }, { x: 0, duration: 0.6, ease: 'elastic.out(1.5, 0.2)' });
        return;
      }

      gsap.fromTo(
        '[data-rider]',
        { y: 0 },
        { y: -14, duration: 0.22, repeat: 3, yoyo: true, stagger: 0.06, ease: 'power2.out' }
      );
      burst(fx, centerIn(bus.getBoundingClientRect(), fx.getBoundingClientRect()), {
        className: css.spark,
        colors: FX_COLORS,
        shapes: CONFETTI_SHAPES,
        count: 44,
        reach: [70, 230],
        size: [7, 13],
        gravity: 60
      });

      return () => fx.replaceChildren();
    },
    { scope: rootRef, dependencies: [state.phase, canAnimate], revertOnUpdate: true }
  );

  // El foco acompaña a cada acción (no al montar)
  useEffect(() => {
    const target = state.focus?.target;

    if (!target) return;

    const frame = requestAnimationFrame(() => {
      if (target.to === 'step') {
        rootRef.current?.querySelector<HTMLElement>(`[data-step="${target.id}"]`)?.focus({ preventScroll: false });
        return;
      }

      if (target.to === 'depart') departRef.current?.focus();
      else focusInView({ prompt: promptRef, verdict: verdictRef, summary: summaryRef }[target.to].current);
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const checked = state.phase === 'checked';
  // El letrero del pueblo se ve al llegar y ya entra mientras la chiva va en camino con el orden correcto
  const reached = done || (checked && !!state.verdict?.ok) || (state.phase === 'driving' && judge(trip, state).ok);
  const seats = state.seats.map((id, i): SceneSeat => {
    const right = checked ? state.verdict?.right[i] : undefined;
    const confirmed = done || (state.phase === 'boarding' && state.locked[i]);

    return {
      look: id === null ? null : state.queue.indexOf(id),
      state: confirmed || right ? 'ok' : right === false ? 'ko' : undefined
    };
  });
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'streak', label: t.hud.streak, icon: 'flame' as const, value: state.streak },
    { id: 'helps', label: t.hud.helps, icon: 'helper' as const, value: state.helps }
  ];

  return (
    <div ref={rootRef} className={`${css.chiva} ${addClass ?? ''}`} data-phase={state.phase}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div ref={screenRef} className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <ChivaIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <ol className={css.route} aria-label={t.route}>
          {trips.map(({ id, town }, i) => {
            const visited = done || i < state.at || (i === state.at && checked && state.verdict?.ok);
            const status = visited ? 'done' : i === state.at ? 'current' : 'next';

            return (
              <li
                key={id}
                className={css.stop}
                data-status={status}
                aria-current={status === 'current' ? 'step' : undefined}
              >
                <span className={css.dot} aria-hidden="true">
                  {status === 'done' ? (
                    <ChivaIcon name="check" />
                  ) : status === 'current' ? (
                    <ChivaIcon name="bus" />
                  ) : (
                    i + 1
                  )}
                </span>
                <span className={css.town}>{town}</span>
                <span className="u-sr-only">({t.stop[status]})</span>
              </li>
            );
          })}
        </ol>

        <div className={css.stage}>
          <ChivaScene
            key={state.at}
            seats={seats}
            sky={state.at}
            banner={t.banner(trip.town)}
            sign={reached ? { top: t.arrived, town: trip.town } : undefined}
            horn={t.horn}
          />
        </div>
      </div>

      <div className={css.console}>
        {done ? (
          <ChivaSummary trips={trips} summary={summaryOf(trips, state)} headingRef={summaryRef} onRestart={restart} />
        ) : (
          <ChivaCard
            key={trip.id}
            trip={trip}
            state={state}
            tripsTotal={trips.length}
            promptRef={promptRef}
            departRef={departRef}
            verdictRef={verdictRef}
            onBoard={board}
            onLeave={leave}
            onHelp={help}
            onClear={clear}
            onDepart={depart}
            onContinue={proceed}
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

GameChiva.Init = ChivaInit;

export { GameChiva };
