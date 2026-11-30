import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';

import { Ball, Friend, Handle, type Mood, Player, Tally, Yard } from './coca-pieces';
import { i18n } from './lib/constant';
import type { Pose } from './lib/geometry';
import {
  arc,
  blend,
  cord,
  flightMs,
  flightPose,
  GAUGE,
  hanging,
  nearest,
  polar,
  REST,
  round,
  SEATED
} from './lib/geometry';
import { inZone, SWING, swingAt, zoneOf } from './lib/swing';

import type { Phase, Throw } from './types/types';

import css from './game-coca.module.css';

/** Arriba queda cielo para el cartel; en angosto se recortan los lados. */
const VIEW = { wide: '0 0 600 400', narrow: '115 -40 440 440' };

interface Props {
  phase: Phase;
  /** El lanzamiento en el aire o el último. */
  shot: Throw | null;
  /** Golpes de ritmo que van. */
  beat: number;
  /** Cuándo empezó el vaivén. */
  since: number;
  steady: boolean;
  catches: number;
}

/** El patio con quien juega y la coca. La bola se mueve cuadro a cuadro, sin pasar por React. */
export const CocaScene: React.FC<Props> = ({ phase, shot, beat, since, steady, catches }) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const [narrow, setNarrow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<SVGGElement>(null);
  const cordRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const zoneRef = useRef<SVGPathElement>(null);
  const pose = useRef<Pose>(REST);
  /** La apertura con la que se está meciendo: crece poco a poco. */
  const spread = useRef(0);

  const paint = useCallback((next: Pose) => {
    pose.current = next;
    ballRef.current?.setAttribute(
      'transform',
      `translate(${round(next.x)} ${round(next.y)}) rotate(${round(next.turn)})`
    );
    cordRef.current?.setAttribute('d', cord(next));
  }, []);

  useLayoutEffect(() => {
    // Se mide el marco, no la escena: en pantallas bajas la escena se achica sin que haga falta recortarla
    const frame = stageRef.current?.parentElement;

    if (!frame) return;

    // Una sección oculta mide cero
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width) setNarrow(contentRect.width < 460);
    });

    observer.observe(frame);

    return () => observer.disconnect();
  }, []);

  // El vaivén: la misma cuenta del tiempo con la que se califica cada golpe
  useLayoutEffect(() => {
    if (phase !== 'swing') {
      spread.current = 0;
      return;
    }

    const ball = ballRef.current;
    const zone = zoneRef.current;
    const target = SWING[beat];
    let frame = 0;
    let before = performance.now();

    const step = () => {
      const now = performance.now();
      const position = swingAt(now - since);
      const inside = inZone(position, steady);

      spread.current += (target - spread.current) * Math.min(1, (now - before) / 220);
      before = now;
      paint(hanging(position * spread.current));

      const dot = polar(position * target, GAUGE);
      dotRef.current?.setAttribute('cx', String(round(dot.x)));
      dotRef.current?.setAttribute('cy', String(round(dot.y)));
      ball?.toggleAttribute('data-in', inside);
      zone?.toggleAttribute('data-in', inside);
      frame = requestAnimationFrame(step);
    };

    step();

    return () => {
      cancelAnimationFrame(frame);
      ball?.removeAttribute('data-in');
    };
  }, [phase, beat, since, steady, paint]);

  // El lanzamiento y, en los demás pasos, la bola quieta: colgando o en el palo
  useLayoutEffect(() => {
    if (phase === 'swing') return;

    const seated = (phase === 'result' || phase === 'done') && shot?.caught;
    const rest = seated ? SEATED : REST;
    const progress = { k: 0 };
    const from = nearest(pose.current, rest);

    if (!canAnimate) {
      paint(rest);
      return;
    }

    const flying = phase === 'flight' && shot;
    const tween = gsap.to(progress, {
      k: 1,
      duration: flying ? (flightMs(shot) / 1000) * 0.95 : 0.35,
      ease: flying ? 'none' : 'power2.inOut',
      onStart: () => paint(flying ? flightPose(shot, 0) : from),
      onUpdate: () => paint(flying ? flightPose(shot, progress.k) : blend(from, rest, progress.k))
    });

    return () => void tween.kill();
  }, [phase, shot, canAnimate, paint]);

  // La primera pintada: antes de ella el dibujo no tiene posición
  useLayoutEffect(() => paint(pose.current), [paint]);

  const caught = (phase === 'result' || phase === 'done') && !!shot?.caught;
  const mood: Mood =
    phase === 'swing' || phase === 'flight'
      ? 'focus'
      : caught
        ? 'happy'
        : phase === 'wrong' || phase === 'result'
          ? 'oops'
          : phase === 'done'
            ? 'happy'
            : 'idle';
  const banner =
    phase === 'wrong'
      ? { kind: 'tangle', text: t.wrong.banner }
      : phase === 'result' && shot
        ? shot.caught
          ? { kind: 'good', text: shot.trick === 'world' ? t.result.world : t.result.caught }
          : { kind: 'plain', text: shot.mode === 'rhythm' ? t.result.early : t.result.missed }
        : null;
  const amplitude = SWING[Math.min(beat, SWING.length - 1)];
  const half = amplitude * zoneOf(steady);

  return (
    <div ref={stageRef} className={css.stage} data-scene="" data-narrow={narrow || undefined}>
      <svg className={css.yard} viewBox={narrow ? VIEW.narrow : VIEW.wide} aria-hidden="true" focusable="false">
        <Yard />
        <Tally count={catches} label={t.hud.catches} />
        {!narrow && (
          <>
            <Friend x={506} shirt="#1d8f8a" hair="#1f140d" cheer={caught} />
            <Friend x={566} shirt="#c2488a" hair="#5a2d14" cheer={caught} />
          </>
        )}
        <Player mood={mood} />
        <Handle />

        {phase === 'swing' && (
          <g data-gauge="" fill="none" strokeLinecap="round">
            <path d={arc(-amplitude, amplitude)} stroke="#4a3b2c" strokeWidth={14} />
            <path ref={zoneRef} className={css.zone} data-zone="" d={arc(-half, half)} strokeWidth={14} />
            <circle ref={dotRef} r={9} cx={340} cy={352} fill="#ffffff" stroke="#2b1a0c" strokeWidth={4} />
          </g>
        )}

        <path
          ref={cordRef}
          data-cord=""
          fill="none"
          stroke="#ffffff"
          strokeWidth={5}
          strokeLinecap="round"
          opacity={phase === 'wrong' ? 0 : 1}
        />
        <g ref={ballRef} className={css.ball} data-ball="">
          <Ball />
        </g>
        {phase === 'wrong' && (
          <path
            data-tangle=""
            d="M340 188c-44 14 40 30 8 44s-46 6-22-6 54 18 26 30-44 8-24-2 36 10 12 26"
            fill="none"
            stroke="#ffffff"
            strokeWidth={5}
            strokeLinecap="round"
          />
        )}
      </svg>

      {banner && (
        <p className={css.banner} data-outcome={banner.kind} aria-hidden="true">
          {banner.text}
        </p>
      )}
    </div>
  );
};
