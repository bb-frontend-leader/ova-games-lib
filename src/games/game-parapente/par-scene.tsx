import { useEffect, useMemo, useRef } from 'react';

import { useCanAnimate, useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { drawScene, newFx, sparks, updateFx } from './lib/draw';
import type { PadState, Pilot, Thermal } from './lib/flight';
import {
  autopilot,
  driftLanding,
  GROUND,
  H,
  HOME_X,
  makePads,
  newPilot,
  padHit,
  START_MAX,
  START_MIN,
  stepFlight,
  stepReady,
  THERMAL_MIN_S,
  usedThermals,
  W,
  yOf
} from './lib/flight';
import type { Held, Pad as PadKey } from './lib/inputs';
import { noHeld } from './lib/inputs';
import { TARGET_COLORS } from './lib/par';
import { ParaIcon } from './par-icons';

import type { Phase } from './types/types';

import css from './game-parapente.module.css';

export interface Assist {
  predict: boolean;
  /** La zona a la que va el piloto automático. */
  aim: number | null;
}

interface Props {
  phase: Phase;
  states: PadState[];
  spots: number[];
  letters: string[];
  wind: number;
  thermals: Thermal[];
  flight: { id: number } | null;
  assist: Assist;
  /** Cambia con cada pregunta o partida: el piloto vuelve a la salida y se borra el rastro. */
  turnKey: string;
  banner: string;
  onLaunch: () => void;
  /** El piloto tocó el suelo: dónde (x) y cuántas térmicas aprovechó. */
  onLanded: (id: number, x: number, used: number) => void;
  sceneRef: React.Ref<HTMLDivElement>;
  /** Lo que se muestra entre el aviso y el valle: la pregunta y sus respuestas, o lo que pasó. */
  top?: React.ReactNode;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

/** El valle: el lienzo con el vuelo y el dibujo, el viento y los mandos táctiles. */
export const ParaScene: React.FC<Props> = ({
  phase,
  states,
  spots,
  letters,
  wind,
  thermals,
  flight,
  assist,
  turnKey,
  banner,
  onLaunch,
  onLanded,
  sceneRef,
  top
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef(newFx());
  const pilot = useRef<Pilot>(newPilot(HOME_X, thermals.length));
  const air = useRef<'ready' | 'fly' | 'landed'>('ready');
  /** Desde dónde se salió la última vez: al volver a despegar, el piloto vuelve ahí. */
  const home = useRef(HOME_X);
  const held = useRef<Held>(noHeld());
  const pad = useRef<Held>(noHeld());
  /** Hacia dónde lleva el puntero al piloto (en el lienzo), si está encima. */
  const follow = useRef<number | null>(null);
  const seenFlight = useRef(0);
  const entered = useRef<Set<number>>(new Set());
  const trailT = useRef(0);

  const pads = useMemo(() => makePads(states, spots), [states, spots]);

  // Lo último que dicen las propiedades, para el bucle sin reiniciarlo
  const live = useRef({
    phase,
    pads,
    letters,
    wind,
    thermals,
    flight,
    assist,
    canAnimate,
    popups: t.popup,
    onLanded
  });

  live.current = { phase, pads, letters, wind, thermals, flight, assist, canAnimate, popups: t.popup, onLanded };

  // Una pregunta nueva o una partida nueva: el piloto vuelve a la salida y se borra el rastro
  useEffect(() => {
    const fx = fxRef.current;

    fx.trail = [];
    fx.ghost = null;
    fx.wobble.clear();
    fx.particles = [];
    pilot.current = newPilot(HOME_X, thermals.length);
    air.current = 'ready';
    home.current = HOME_X;
    entered.current = new Set();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turnKey]);

  // De nuevo a la salida (tras aterrizar fuera de las zonas o tras un error)
  useEffect(() => {
    if (phase === 'ready' && air.current !== 'ready') {
      fxRef.current.trail = [];
      pilot.current = newPilot(home.current, live.current.thermals.length);
      air.current = 'ready';
      entered.current = new Set();
    }
  }, [phase]);

  // El lienzo sigue el ancho de su caja
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;

    if (!wrap || !canvas) return;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(wrap.clientWidth * dpr);
      canvas.height = Math.round(((wrap.clientWidth * H) / W) * dpr);
    };

    size();

    const observer = new ResizeObserver(size);

    observer.observe(wrap);

    return () => observer.disconnect();
  }, []);

  // El bucle: mandos, vuelo y dibujo
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    if (!canvas || !ctx) return;

    let raf = 0;
    let last = performance.now();
    let visible = true;

    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));

    observer.observe(canvas);

    const land = (id: number) => {
      const p = live.current;
      const fx = fxRef.current;
      const pl = pilot.current;
      const hit = padHit(p.pads, pl.x);
      const color = hit ? TARGET_COLORS[hit.index % TARGET_COLORS.length] : '#f4fbff';

      air.current = 'landed';
      fx.ghost = [...fx.trail, { x: pl.x, y: GROUND }];
      sparks(fx, pl.x, GROUND + 22, ['#f4fbff', '#c9dc6b', '#8fd16f'], 14, 0.6, 140);

      if (hit) {
        sparks(fx, pl.x, GROUND - 6, [color, '#f4fbff', '#0b2a4a', '#ffc233'], 24, 1.1);
        fx.wobble.set(hit.index, 0);
        fx.shake = hit.ring <= 0.3 ? 0.9 : 0.6;
        fx.popups.push({ x: pl.x, y: GROUND - 70, text: p.popups.landed, life: 0, color: '#ffc233' });
      }

      p.onLanded(id, pl.x, usedThermals(pl));
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);

      const p = live.current;
      const fx = fxRef.current;
      const pl = pilot.current;
      const dt = Math.min(0.05, (now - last) / 1000);

      last = now;

      if (visible && !document.hidden) {
        const manual =
          (held.current.right || pad.current.right ? 1 : 0) - (held.current.left || pad.current.left ? 1 : 0);

        if (p.phase === 'ready' && air.current === 'ready') {
          if (follow.current !== null && manual === 0) pl.x = clamp(follow.current, START_MIN, START_MAX);

          stepReady(pl, dt, manual, held.current.fast);
          home.current = pl.x;
        } else if (p.phase === 'fly') {
          if (p.flight && p.flight.id !== seenFlight.current) {
            seenFlight.current = p.flight.id;
            air.current = 'fly';
            fx.trail = [];
            pl.inside = p.thermals.map(() => 0);
            entered.current = new Set();
            trailT.current = 0;
          }

          if (air.current === 'fly') {
            const goal = p.assist.aim !== null ? p.pads[p.assist.aim] : undefined;
            let remaining = dt;

            while (remaining > 0 && pl.h > 0) {
              const step = Math.min(1 / 60, remaining);
              const steer =
                manual !== 0
                  ? manual
                  : follow.current !== null
                    ? clamp((follow.current - pl.x) / 26, -1, 1)
                    : goal && goal.state === 'live'
                      ? autopilot(pl, goal.x, p.wind)
                      : 0;

              stepFlight(pl, step, steer, p.wind, p.thermals);
              remaining -= step;
            }

            trailT.current += dt;

            if (trailT.current >= 0.12) {
              trailT.current = 0;
              fx.trail.push({ x: pl.x, y: yOf(pl.h) });
            }

            // La primera vez que entra en una térmica: aviso y destellos
            pl.inside.forEach((seconds, i) => {
              if (seconds >= THERMAL_MIN_S && !entered.current.has(i)) {
                entered.current.add(i);
                fx.popups.push({ x: pl.x, y: yOf(pl.h) - 60, text: p.popups.thermal, life: 0, color: '#2ed3b3' });
                sparks(fx, pl.x, yOf(pl.h), ['#f4fbff', '#2ed3b3', '#ffc233'], 12, 0.7, 80);
              }
            });

            if (pl.h <= 0) land(seenFlight.current);
          }
        }
      }

      updateFx(fx, dt, p.wind);

      const scale = canvas.width / W;
      const motion = p.canAnimate;

      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawScene(ctx, fx, {
        pads: p.pads,
        letters: p.letters,
        thermals: p.thermals,
        wind: p.wind,
        pilot: pl,
        air: air.current,
        won: p.phase === 'correct',
        predict: p.assist.predict && air.current !== 'landed' ? driftLanding(pl, p.wind) : null,
        goal: p.assist.aim,
        motion,
        ui: Math.min(2.2, Math.max(1, 0.62 / (canvas.clientWidth / W || 1))),
        time: now / 1000
      });
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  const launch = () => {
    if (live.current.phase === 'ready') onLaunch();
  };

  const toX = (event: React.PointerEvent): number => {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();

    return clamp(((event.clientX - rect.left) / rect.width) * W, 0, W);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const dir: PadKey | undefined =
      event.key === 'ArrowLeft' ? 'left' : event.key === 'ArrowRight' ? 'right' : undefined;

    if (dir) {
      event.preventDefault();
      held.current[dir] = true;
      held.current.fast = event.shiftKey;
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();

      if (!event.repeat) launch();
    }
  };

  const onKeyUp = (event: React.KeyboardEvent) => {
    const dir: PadKey | undefined =
      event.key === 'ArrowLeft' ? 'left' : event.key === 'ArrowRight' ? 'right' : undefined;

    if (dir) {
      event.preventDefault();
      held.current[dir] = false;
    }
  };

  /** Un botón de los mandos: se mantiene pulsado con el puntero o con Espacio/Intro. */
  const holdPad = (dir: PadKey) => ({
    onPointerDown: (event: React.PointerEvent) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      pad.current[dir] = true;
    },
    onPointerUp: () => (pad.current[dir] = false),
    onPointerCancel: () => (pad.current[dir] = false),
    onLostPointerCapture: () => (pad.current[dir] = false),
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        pad.current[dir] = true;
      }
    },
    onKeyUp: (event: React.KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        pad.current[dir] = false;
      }
    },
    onBlur: () => (pad.current[dir] = false)
  });

  const tone = phase === 'correct' ? 'good' : phase === 'wrong' ? 'bad' : undefined;
  const stage =
    phase === 'ready'
      ? 'ready'
      : phase === 'fly'
        ? 'fly'
        : phase === 'wrong'
          ? 'wrong'
          : phase === 'correct'
            ? 'right'
            : 'done';
  const windText = wind === 0 ? t.wind.calm : wind < 0 ? t.wind.left(-wind) : t.wind.right(wind);
  const flying = phase !== 'ready' || undefined;

  return (
    <div className={css.stage} data-stage="" data-phase={phase}>
      <p className={css.alert} data-tone={tone}>
        <ParaIcon
          name={stage === 'right' ? 'check' : stage === 'wrong' ? 'warn' : 'wing'}
          className={css['alert-icon']}
        />
        <strong>{banner || t.banner[stage]}</strong>
      </p>

      {top}

      <p className={css.wind} data-dir={wind < 0 ? 'left' : 'right'}>
        <ParaIcon name="wind" className={css['wind-icon']} />
        <span>
          {t.wind.label}: {windText}
        </span>
        <span className={css['wind-chevrons']} aria-hidden="true">
          {Array.from({ length: Math.abs(wind) }, (_, i) => (
            <ParaIcon key={i} name={wind < 0 ? 'left' : 'right'} />
          ))}
        </span>
      </p>

      <div className={css.frame}>
        <div
          ref={sceneRef}
          className={css.scene}
          role="group"
          aria-label={t.field.instructions}
          tabIndex={0}
          data-scene=""
          onKeyDown={onKeyDown}
          onKeyUp={onKeyUp}
          onBlur={() => {
            held.current = noHeld();
            follow.current = null;
          }}
        >
          <div ref={wrapRef} className={css.wrap}>
            <canvas
              ref={canvasRef}
              className={css.canvas}
              role="img"
              aria-label={t.field.label(letters, windText, thermals.length)}
              onPointerMove={(event) => {
                if (event.pointerType === 'mouse' || event.buttons > 0) follow.current = toX(event);
              }}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                follow.current = toX(event);
              }}
              onPointerUp={(event) => {
                if (event.pointerType !== 'mouse') follow.current = null;
              }}
              onPointerLeave={() => (follow.current = null)}
              onPointerCancel={() => (follow.current = null)}
            />
          </div>
        </div>
      </div>

      <div className={css.deck} role="group" aria-label={t.controls.group}>
        <button type="button" className={css.pad} data-pad="left" {...holdPad('left')}>
          <ParaIcon name="left" />
          <span className="u-sr-only">{t.controls.left}</span>
        </button>

        <button
          type="button"
          className={css.go}
          aria-disabled={flying}
          data-hot={phase === 'ready' || undefined}
          onClick={launch}
          onKeyDown={noRepeat}
        >
          <ParaIcon name="wing" />
          <span>
            {phase === 'ready' ? t.controls.go : t.controls.goBusy}
            {phase === 'ready' && <small>{t.controls.goHelp}</small>}
          </span>
        </button>

        <button type="button" className={css.pad} data-pad="right" {...holdPad('right')}>
          <ParaIcon name="right" />
          <span className="u-sr-only">{t.controls.right}</span>
        </button>
      </div>
    </div>
  );
};
