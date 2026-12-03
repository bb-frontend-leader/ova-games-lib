import { useEffect, useMemo, useRef, useState } from 'react';

import { useCanAnimate, useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { drawTable, newFx, sparks, updateFx } from './lib/draw';
import type { Inputs } from './lib/inputs';
import { noInput } from './lib/inputs';
import type { Ev, Input, TargetState, World, Zone } from './lib/physics';
import {
  assistInput,
  createWorld,
  inLane,
  newBall,
  plungeMap,
  setTargets,
  spawnExtra,
  STEP,
  stepWorld,
  TARGET_SPOTS,
  TARGET_Y
} from './lib/physics';
import { TARGET_COLORS } from './lib/pin';
import { PinIcon } from './pin-icons';

import type { Phase } from './types/types';

import css from './game-pinball.module.css';

const merge = (inputs: Inputs): Input => ({
  left: inputs.key.left || inputs.ptr.left || inputs.btn.left,
  right: inputs.key.right || inputs.ptr.right || inputs.btn.right,
  pull: inputs.key.pull || inputs.ptr.pull || inputs.btn.pull
});

export interface Assist {
  on: boolean;
  slow: boolean;
  aim: number | null;
}

interface Props {
  phase: Phase;
  targets: TargetState[];
  letters: string[];
  assist: Assist;
  inputs: React.MutableRefObject<Inputs>;
  /** Cuántas veces se pidieron bolas extra. */
  spawn: number;
  /** Cuántos saques van: al cambiar, la bola vuelve al carril. */
  serve: number;
  /** Cada cosa que pasa en la mesa (el juego decide qué significa). */
  onEvent: (event: Ev) => void;
  tableRef: React.Ref<HTMLDivElement>;
  /** Lo que se muestra entre el aviso y la mesa (la pregunta con sus respuestas y las ayudas). */
  top?: React.ReactNode;
}

/** La mesa: el lienzo con la física y el dibujo, y los controles táctiles. */
export const PinTable: React.FC<Props> = ({
  phase,
  targets,
  letters,
  assist,
  inputs,
  spawn,
  serve,
  onEvent,
  tableRef,
  top
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<World | null>(null);
  const fxRef = useRef(newFx());
  const pointers = useRef(new Map<number, 'left' | 'right' | 'pull'>());
  const [waiting, setWaiting] = useState(true);
  const [toast, setToast] = useState('');
  const seenSpawn = useRef(spawn);
  const seenServe = useRef(serve);

  // Lo último que dicen las propiedades, para el bucle sin reiniciarlo
  // Qué respuesta alcanza cada fuerza del émbolo: se calcula con la física, una vez por cada cambio de objetivos
  const key = targets.join(',');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const zones = useMemo<Zone[]>(() => plungeMap(targets), [key]);

  const live = useRef({ phase, targets, letters, assist, onEvent, canAnimate, waiting, t, zones });

  live.current = { phase, targets, letters, assist, onEvent, canAnimate, waiting, t, zones };

  if (!worldRef.current) worldRef.current = createWorld(targets);

  const say = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((now) => (now === text ? '' : now)), 1800);
  };

  useEffect(() => {
    if (worldRef.current) setTargets(worldRef.current, targets);
  }, [targets]);

  useEffect(() => {
    const w = worldRef.current;

    if (serve !== seenServe.current && w) {
      seenServe.current = serve;
      w.balls = [];
      w.charge = 0;
      w.assist = { plunge: 0, wait: 0, goal: 0.9 };
      newBall(w);
    }
  }, [serve]);

  useEffect(() => {
    if (spawn !== seenSpawn.current && worldRef.current) {
      seenSpawn.current = spawn;
      spawnExtra(worldRef.current, 2);
      say(live.current.t.banner.multi);
    }
  }, [spawn]);

  // El lienzo sigue el ancho de su caja
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;

    if (!wrap || !canvas) return;

    const size = () => {
      const width = wrap.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(width * 1.5 * dpr);
    };

    size();

    const observer = new ResizeObserver(size);

    observer.observe(wrap);

    return () => observer.disconnect();
  }, []);

  // El bucle: física a paso fijo y dibujo en cada cuadro
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    if (!canvas || !ctx) return;

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let visible = true;
    let lastWaiting = true;

    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));

    observer.observe(canvas);

    const handle = (events: Ev[], w: World) => {
      const fx = fxRef.current;

      for (const e of events) {
        if (e.type === 'pop') {
          sparks(fx, e.x, e.y, ['#ff4f9a', '#ffd23f', '#ffffff'], 8);
          fx.shake = Math.max(fx.shake, 0.25);
        } else if (e.type === 'sling') {
          sparks(fx, e.x, e.y, ['#ff4f9a', '#ffffff'], 6);
        } else if (e.type === 'target') {
          const color = TARGET_COLORS[e.index % TARGET_COLORS.length];

          sparks(fx, e.x, e.y, [color, '#ffffff'], 18, 1.2);
          fx.shake = 0.7;
        } else if (e.type === 'wall') {
          sparks(fx, e.x, e.y, ['#dfe6f2'], 3, 0.6);
        } else if (e.type === 'launch') {
          sparks(fx, 371, 556, ['#ffd23f', '#3ee6b0'], 12 + Math.round(e.power * 10));
          fx.shake = 0.4 + e.power * 0.3;
        } else if (e.type === 'drain' && e.last) {
          newBall(w);
          say(live.current.t.banner.lost);
        }

        live.current.onEvent(e);
      }
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);

      const w = worldRef.current;

      if (!w) return;

      const p = live.current;
      const dt = Math.min(0.05, (now - last) / 1000);

      last = now;

      if (p.phase === 'play' && visible && !document.hidden) {
        acc += dt;

        let guard = 0;
        const spots = TARGET_SPOTS[Math.min(Math.max(p.targets.length, 1), 4)];
        const aim =
          p.assist.on && p.assist.aim !== null && p.targets[p.assist.aim] === 'live'
            ? { x: spots[p.assist.aim], y: TARGET_Y }
            : null;

        // La fuerza justa para la respuesta escogida: el centro de su franja más ancha
        const best = p.zones.filter((z) => z.index === p.assist.aim).sort((a, b) => b.to - b.from - (a.to - a.from))[0];
        const power = p.assist.on && best ? (best.from + best.to) / 2 : null;

        // Con una respuesta escogida, las demás no estorban
        const chosen = p.assist.on && p.assist.aim !== null && p.targets[p.assist.aim] === 'live' ? p.assist.aim : null;

        for (const b of w.bumpers) b.ghost = b.kind === 'target' && chosen !== null && b.index !== chosen;

        while (acc >= STEP && guard++ < 30) {
          acc -= STEP;

          const manual = merge(inputs.current);
          const auto = p.assist.on ? assistInput(w, aim, power) : null;
          const input = auto
            ? { left: manual.left || auto.left, right: manual.right || auto.right, pull: manual.pull || auto.pull }
            : manual;

          handle(stepWorld(w, input, p.assist.slow ? 0.6 : 1), w);
        }

        const wait = w.balls.some((b) => inLane(b) && Math.abs(b.vy) < 60);

        if (wait !== lastWaiting) {
          lastWaiting = wait;
          setWaiting(wait);
        }
      } else {
        acc = 0;
      }

      const fx = fxRef.current;

      updateFx(fx, dt);

      for (const b of w.balls) {
        const trail = fx.trails.get(b.id) ?? [];

        trail.push({ x: b.x, y: b.y });

        if (trail.length > 10) trail.shift();

        fx.trails.set(b.id, trail);
      }

      for (const id of [...fx.trails.keys()]) if (!w.balls.some((b) => b.id === id)) fx.trails.delete(id);

      const scale = canvas.width / 400;

      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawTable(ctx, w, fx, {
        letters: p.letters,
        motion: p.canAnimate,
        time: now / 1000,
        charge: w.charge,
        waiting: lastWaiting,
        zones: p.zones
      });
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [inputs]);

  const refresh = () => {
    const state = noInput();

    for (const side of pointers.current.values()) state[side] = true;

    inputs.current.ptr = state;
  };

  const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 400;

    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, x > 352 ? 'pull' : x < 181 ? 'left' : 'right');
    refresh();
  };

  const onPointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    pointers.current.delete(event.pointerId);
    refresh();
  };

  const stage =
    phase === 'play'
      ? waiting
        ? 'wait'
        : 'play'
      : phase === 'wrong'
        ? 'wrong'
        : phase === 'correct'
          ? 'right'
          : 'done';
  const banner = toast && phase === 'play' ? toast : t.banner[stage];
  const tone = stage === 'right' ? 'good' : stage === 'wrong' ? 'bad' : undefined;

  /** Un botón de la mesa: se mantiene pulsado con el puntero o con Espacio/Intro. */
  const hold = (key: keyof Input) => ({
    onPointerDown: (event: React.PointerEvent) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      inputs.current.btn[key] = true;
    },
    onPointerUp: () => (inputs.current.btn[key] = false),
    onPointerCancel: () => (inputs.current.btn[key] = false),
    onLostPointerCapture: () => (inputs.current.btn[key] = false),
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        inputs.current.btn[key] = true;
      }
    },
    onKeyUp: (event: React.KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        inputs.current.btn[key] = false;
      }
    },
    onBlur: () => (inputs.current.btn[key] = false)
  });

  return (
    <div className={css.stage} data-stage="" data-phase={phase}>
      <p className={css.alert} data-tone={tone} data-wait={stage === 'wait' || undefined}>
        <PinIcon
          name={stage === 'right' ? 'check' : stage === 'wrong' ? 'warn' : stage === 'wait' ? 'launch' : 'ball'}
          className={css['alert-icon']}
        />
        <strong>{banner}</strong>
      </p>

      {top}

      <div className={css.frame}>
        <div
          ref={tableRef}
          className={css.scene}
          role="group"
          aria-label={t.table.instructions}
          tabIndex={0}
          data-table=""
        >
          <div ref={wrapRef} className={css.wrap}>
            <canvas
              ref={canvasRef}
              className={css.canvas}
              role="img"
              aria-label={t.table.label(letters)}
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            />
          </div>
        </div>
      </div>

      <div className={css.deck} role="group" aria-label={t.controls.group}>
        <button
          type="button"
          className={css.pad}
          aria-disabled={phase !== 'play' || undefined}
          data-pad="left"
          {...hold('left')}
        >
          <PinIcon name="left" />
          <span>{t.controls.left}</span>
        </button>
        <button
          type="button"
          className={css.pad}
          aria-disabled={phase !== 'play' || undefined}
          data-pad="launch"
          data-hot={(waiting && phase === 'play') || undefined}
          {...hold('pull')}
        >
          <PinIcon name="launch" />
          <span>
            {t.controls.launch}
            <small>{t.controls.launchHelp}</small>
          </span>
        </button>
        <button
          type="button"
          className={css.pad}
          aria-disabled={phase !== 'play' || undefined}
          data-pad="right"
          {...hold('right')}
        >
          <PinIcon name="right" />
          <span>{t.controls.right}</span>
        </button>
      </div>
    </div>
  );
};
