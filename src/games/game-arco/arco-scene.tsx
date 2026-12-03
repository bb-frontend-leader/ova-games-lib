import { useEffect, useMemo, useRef, useState } from 'react';

import { useCanAnimate, useLang } from '@/hooks';

import { ArcoIcon } from './arco-icons';
import { BULL, TARGET_COLORS } from './lib/arco';
import { i18n } from './lib/constant';
import { drawField, newFx, sparks, updateFx } from './lib/draw';
import type { Held, Pad } from './lib/inputs';
import { noHeld } from './lib/inputs';
import type { Point, Shot, TargetState } from './lib/physics';
import { clampAim, DRAW_MIN, DRAW_S, FLIGHT_S, flightAt, GROUND, H, impactOf, makeTargets, W } from './lib/physics';

import type { Phase } from './types/types';

import css from './game-arco.module.css';

export interface Assist {
  predict: boolean;
  /** La respuesta a la que la mira va sola (y con la que se dispara a tensión completa). */
  aim: number | null;
}

interface Props {
  phase: Phase;
  states: TargetState[];
  spots: number[];
  letters: string[];
  wind: number;
  flight: { id: number; shot: Shot } | null;
  assist: Assist;
  /** Para llevar la mira a un punto (el modo asistido); `n` cambia con cada petición. */
  aimTo: { n: number; point: Point } | null;
  /** Cambia con cada pregunta o partida: se quitan las flechas clavadas. */
  turnKey: string;
  banner: string;
  onFire: (aim: Point, draw: number) => void;
  onLanded: (id: number) => void;
  sceneRef: React.Ref<HTMLDivElement>;
  /** Lo que se muestra entre el aviso y el campo: la pregunta y sus respuestas, o lo que pasó. */
  top?: React.ReactNode;
}

const STEP_PX = 190;

/** El campo de tiro: el lienzo con la puntería y el dibujo, el viento y los controles táctiles. */
export const ArcoScene: React.FC<Props> = ({
  phase,
  states,
  spots,
  letters,
  wind,
  flight,
  assist,
  aimTo,
  turnKey,
  banner,
  onFire,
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
  const aim = useRef<Point>({ x: 300, y: 190 });
  const goal = useRef<Point | null>(null);
  const charge = useRef(0);
  const charging = useRef(false);
  /** Quién tensa el arco: el puntero acaba con el suyo al soltar; el teclado, también al perder el foco. */
  const source = useRef<'key' | 'pointer'>('pointer');
  const held = useRef<Held>(noHeld());
  const pad = useRef<Held>(noHeld());
  const anim = useRef<{ id: number; start: number } | null>(null);
  const seenFlight = useRef(0);
  const seenAim = useRef(aimTo?.n ?? 0);
  const [drawing, setDrawing] = useState(false);

  const targets = useMemo(() => makeTargets(states, spots), [states, spots]);

  // Lo último que dicen las propiedades, para el bucle sin reiniciarlo
  const live = useRef({
    phase,
    targets,
    letters,
    wind,
    flight,
    assist,
    canAnimate,
    popup: t.popup.hit,
    onFire,
    onLanded
  });

  live.current = { phase, targets, letters, wind, flight, assist, canAnimate, popup: t.popup.hit, onFire, onLanded };

  // Una pregunta nueva: se quitan las flechas clavadas
  useEffect(() => {
    fxRef.current.stuck = [];
    fxRef.current.wobble.clear();
  }, [turnKey]);

  useEffect(() => {
    if (aimTo && aimTo.n !== seenAim.current) {
      seenAim.current = aimTo.n;
      goal.current = clampAim(aimTo.point);

      if (!live.current.canAnimate) {
        aim.current = goal.current;
        goal.current = null;
      }
    }
  }, [aimTo]);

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

  const startDraw = (by: 'key' | 'pointer') => {
    if (live.current.phase !== 'aim' || charging.current) return;

    charging.current = true;
    source.current = by;
    charge.current = 0;
    setDrawing(true);
  };

  const release = (cancel = false) => {
    if (!charging.current) return;

    const draw = live.current.assist.aim !== null ? 1 : Math.max(DRAW_MIN, charge.current);

    charging.current = false;
    charge.current = 0;
    setDrawing(false);

    if (!cancel && live.current.phase === 'aim') live.current.onFire({ ...aim.current }, draw);
  };

  // El bucle: puntería, vuelo y dibujo
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    if (!canvas || !ctx) return;

    let raf = 0;
    let last = performance.now();
    let visible = true;

    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));

    observer.observe(canvas);

    const land = (id: number, shot: Shot) => {
      const fx = fxRef.current;
      const end = flightAt(shot, 1);
      const bull = shot.hit && shot.hit.ring <= BULL;
      const color = shot.hit ? TARGET_COLORS[shot.hit.index % TARGET_COLORS.length] : '#fff2d6';

      // Una flecha perdida cae al césped (sin movimiento, ya está allí)
      const lawn = GROUND - 28;
      const drops = !shot.hit && shot.impact.y < lawn;

      fx.stuck.push({
        x: shot.impact.x,
        y: drops && !live.current.canAnimate ? lawn : shot.impact.y,
        scale: end.scale + 0.35,
        fall: drops && live.current.canAnimate ? { to: lawn, v: 0 } : undefined
      });
      sparks(
        fx,
        shot.impact.x,
        shot.impact.y,
        shot.hit ? [color, '#fff2d6', '#2b1a10'] : ['#fff2d6', '#c7a468'],
        shot.hit ? 22 : 9,
        1.1
      );

      if (shot.hit) {
        fx.wobble.set(shot.hit.index, 0);
        fx.shake = bull ? 0.9 : 0.6;
        fx.popups.push({
          x: shot.impact.x,
          y: shot.impact.y - 26,
          text: live.current.popup,
          life: 0,
          color: '#f6c244'
        });
      }

      live.current.onLanded(id);
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);

      const p = live.current;
      const dt = Math.min(0.05, (now - last) / 1000);

      last = now;

      if (visible && !document.hidden) {
        if (p.phase === 'aim') {
          const keys = { ...held.current };

          for (const k of ['left', 'right', 'up', 'down'] as const) keys[k] = keys[k] || pad.current[k];

          const speed = STEP_PX * (held.current.fast || pad.current.fast ? 2.4 : 1) * dt;
          const dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
          const dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);

          if (dx || dy) {
            goal.current = null;
            aim.current = clampAim({ x: aim.current.x + dx * speed, y: aim.current.y + dy * speed });
          }

          if (goal.current) {
            const g = goal.current;
            const k = 1 - Math.exp(-9 * dt);

            aim.current = {
              x: aim.current.x + (g.x - aim.current.x) * k,
              y: aim.current.y + (g.y - aim.current.y) * k
            };

            if (Math.hypot(g.x - aim.current.x, g.y - aim.current.y) < 0.6) {
              aim.current = g;
              goal.current = null;
            }
          }

          if (charging.current) charge.current = Math.min(1, charge.current + dt / DRAW_S);
        } else if (charging.current) {
          charging.current = false;
          charge.current = 0;
          setDrawing(false);
        }

        // La flecha que acaba de salir empieza a volar
        if (p.flight && p.flight.id !== seenFlight.current) {
          seenFlight.current = p.flight.id;
          anim.current = { id: p.flight.id, start: now };
        }
      }

      let arrow: Parameters<typeof drawField>[2]['arrow'] = null;
      const flying = anim.current;

      if (flying && p.flight && p.flight.id === flying.id) {
        const duration = (p.canAnimate ? FLIGHT_S : 0.35) * 1000;
        const u = Math.min(1, (now - flying.start) / duration);

        if (u >= 1) {
          anim.current = null;
          land(flying.id, p.flight.shot);
        } else if (p.canAnimate) {
          const a = flightAt(p.flight.shot, u);
          const b = flightAt(p.flight.shot, Math.max(0, u - 0.02));

          arrow = { ...a, dx: a.x - b.x, dy: a.y - b.y };
        }
      }

      const fx = fxRef.current;

      updateFx(fx, dt, p.wind);

      const scale = canvas.width / W;
      const drawNow = charging.current ? Math.max(DRAW_MIN, charge.current) : p.assist.aim !== null ? 1 : DRAW_MIN;

      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawField(ctx, fx, {
        targets: p.targets,
        letters: p.letters,
        wind: p.wind,
        aim: aim.current,
        draw: charging.current ? charge.current : 0,
        predict: p.assist.predict && p.phase === 'aim' ? impactOf(aim.current, p.wind, drawNow) : null,
        arrow,
        motion: p.canAnimate,
        ui: Math.min(2.2, Math.max(1, 0.62 / (canvas.clientWidth / W || 1))),
        time: now / 1000,
        phase: p.phase
      });
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  const toField = (event: React.PointerEvent): Point => {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();

    return clampAim({
      x: ((event.clientX - rect.left) / rect.width) * W,
      y: ((event.clientY - rect.top) / rect.height) * H
    });
  };

  const moveTo = (event: React.PointerEvent) => {
    if (live.current.phase !== 'aim') return;

    goal.current = null;
    aim.current = toField(event);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const map: Record<string, Pad> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
    const dir = map[event.key];

    if (dir) {
      event.preventDefault();
      held.current[dir] = true;
      held.current.fast = event.shiftKey;
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();

      if (!event.repeat) startDraw('key');
    }
  };

  const onKeyUp = (event: React.KeyboardEvent) => {
    const map: Record<string, Pad> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
    const dir = map[event.key];

    if (dir) {
      event.preventDefault();
      held.current[dir] = false;
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      release();
    }
  };

  /** Un botón de la mira: se mantiene pulsado con el puntero o con Espacio/Intro. */
  const holdPad = (dir: Pad) => ({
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

  const holdFire = {
    onPointerDown: (event: React.PointerEvent) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      startDraw('pointer');
    },
    onPointerUp: () => release(),
    onPointerCancel: () => release(true),
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();

        if (!event.repeat) startDraw('key');
      }
    },
    onKeyUp: (event: React.KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        release();
      }
    },
    onBlur: () => source.current === 'key' && release(true)
  };

  const tone = phase === 'correct' ? 'good' : phase === 'wrong' ? 'bad' : undefined;
  const stage =
    phase === 'aim'
      ? drawing
        ? 'draw'
        : 'aim'
      : phase === 'flight'
        ? 'flight'
        : phase === 'wrong'
          ? 'wrong'
          : phase === 'correct'
            ? 'right'
            : 'done';
  const windText = wind === 0 ? t.wind.calm : wind < 0 ? t.wind.left(-wind) : t.wind.right(wind);
  const off = phase !== 'aim' || undefined;

  return (
    <div className={css.stage} data-stage="" data-phase={phase}>
      <p className={css.alert} data-tone={tone}>
        <ArcoIcon
          name={stage === 'right' ? 'check' : stage === 'wrong' ? 'warn' : stage === 'flight' ? 'arrows' : 'target'}
          className={css['alert-icon']}
        />
        <strong>{banner || t.banner[stage]}</strong>
      </p>

      {top}

      <p className={css.wind} data-dir={wind < 0 ? 'left' : 'right'}>
        <ArcoIcon name="wind" className={css['wind-icon']} />
        <span>
          {t.wind.label}: {windText}
        </span>
        <span className={css['wind-chevrons']} aria-hidden="true">
          {Array.from({ length: Math.abs(wind) }, (_, i) => (
            <ArcoIcon key={i} name={wind < 0 ? 'left' : 'right'} />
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

            if (source.current === 'key') release(true);
          }}
        >
          <div ref={wrapRef} className={css.wrap}>
            <canvas
              ref={canvasRef}
              className={css.canvas}
              role="img"
              aria-label={t.field.label(letters, windText)}
              onPointerMove={(event) => (event.pointerType === 'mouse' || event.buttons > 0) && moveTo(event)}
              onPointerDown={(event) => {
                if (live.current.phase !== 'aim') return;

                event.currentTarget.setPointerCapture(event.pointerId);
                moveTo(event);
                startDraw('pointer');
              }}
              onPointerUp={(event) => {
                if (event.pointerType !== 'mouse') moveTo(event);

                release();
              }}
              onPointerCancel={() => release(true)}
            />
          </div>
        </div>
      </div>

      <div className={css.deck} role="group" aria-label={t.controls.group}>
        <div className={css.dpad}>
          {(['left', 'up', 'down', 'right'] as const).map((dir) => (
            <button key={dir} type="button" className={css.pad} data-pad={dir} aria-disabled={off} {...holdPad(dir)}>
              <ArcoIcon name={dir} />
              <span className="u-sr-only">{t.controls[dir]}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className={css.fire}
          aria-disabled={off}
          data-hot={(phase === 'aim' && !drawing) || undefined}
          {...holdFire}
        >
          <ArcoIcon name="arrows" />
          <span>
            {t.controls.fire}
            <small>{assist.aim !== null ? t.controls.fireAuto : t.controls.fireHelp}</small>
          </span>
        </button>
      </div>
    </div>
  );
};
