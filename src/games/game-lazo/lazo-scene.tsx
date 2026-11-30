import { useLayoutEffect, useRef, useState } from 'react';

import { useCanAnimate, useLang } from '@/hooks';

import { Arm, Cord, Jumper, Park, type Pose, Turner } from './lazo-pieces';
import { i18n } from './lib/constant';
import { CENTER, DROPPED, FLOOR, type Frame, frameAt, LIFT } from './lib/geometry';
import { angleAt, heightAt, isTime } from './lib/rope';

import type { Call, Phase, Rope, Tanda } from './types/types';

import css from './game-lazo.module.css';

/** Arriba queda cielo para el cartel; en angosto se recortan los lados. */
const VIEW = { wide: '0 0 600 400', narrow: '55 12 490 388' };

interface Props {
  phase: Phase;
  rope: Rope | null;
  /** Cuándo fue el último salto: cambia sin volver a dibujar el juego. */
  jumpRef: React.RefObject<number>;
  tanda: Tanda | null;
  call: Call;
}

/** El parque con quien salta y quienes dan cuerda. */
export const LazoScene: React.FC<Props> = ({ phase, rope, jumpRef, tanda, call }) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const [narrow, setNarrow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<SVGGElement>(null);
  const frontRef = useRef<SVGGElement>(null);
  const leftRef = useRef<SVGGElement>(null);
  const rightRef = useRef<SVGGElement>(null);
  const jumperRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const ringRef = useRef<SVGGElement>(null);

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

  const tripped = phase === 'result' && !!tanda && !tanda.full;
  const over = phase === 'done' || (phase === 'result' && !!tanda?.full);

  // El lazo y quien salta se dibujan a mano: cambian en cada cuadro
  useLayoutEffect(() => {
    const draw = ({ rope: d, left, right, front }: Frame, height: number, go: boolean) => {
      const paint = (group: SVGGElement | null, path: string) =>
        group?.querySelectorAll('path').forEach((node) => node.setAttribute('d', path));

      paint(backRef.current, front ? '' : d);
      paint(frontRef.current, front ? d : '');
      paint(leftRef.current, left);
      paint(rightRef.current, right);
      jumperRef.current?.setAttribute('transform', `translate(${CENTER} ${FLOOR - LIFT * height})`);
      jumperRef.current?.toggleAttribute('data-air', height > 0.15);
      shadowRef.current?.setAttribute('rx', String(36 - 16 * height));
      ringRef.current?.toggleAttribute('data-go', go);
    };

    if (phase !== 'jump' || !rope || !canAnimate) {
      // Quieto: sobre la cabeza al celebrar, en los tobillos tras tropezar y detrás mientras tanto
      const still = phase === 'wrong' ? DROPPED : frameAt(over ? Math.PI : tripped ? -0.5 : 0);

      draw(still, 0, false);
      return;
    }

    let frame = 0;
    const loop = () => {
      const now = performance.now();

      draw(
        frameAt(angleAt(now, rope.start, rope.passes)),
        heightAt(now, jumpRef.current ?? -Infinity),
        !rope.auto && isTime(now, rope.passes)
      );
      frame = requestAnimationFrame(loop);
    };

    loop();

    return () => cancelAnimationFrame(frame);
  }, [phase, rope, canAnimate, tripped, over, jumpRef]);

  let pose: Pose = 'stand';

  if (phase === 'wrong') pose = 'oops';
  else if (tripped) pose = 'trip';
  else if (over) pose = 'cheer';

  const mood = over ? 'happy' : pose === 'stand' ? 'smile' : 'oh';
  const banner =
    phase === 'wrong'
      ? { kind: 'oops', text: t.wrong.banner }
      : phase === 'jump' && call !== null
        ? call === 'saved'
          ? { kind: 'saved', text: t.jump.saved }
          : { kind: 'count', text: t.counts[call - 1] }
        : phase === 'result' && tanda
          ? tanda.full
            ? { kind: 'good', text: t.result.full }
            : { kind: 'oops', text: t.result.trip }
          : null;

  return (
    <div ref={stageRef} className={css.stage} data-scene="" data-narrow={narrow || undefined}>
      <svg className={css.park} viewBox={narrow ? VIEW.narrow : VIEW.wide} aria-hidden="true" focusable="false">
        <Park />
        {/* La marca del piso: se pone verde cuando es hora de saltar */}
        {phase === 'jump' && rope && !rope.auto && (
          <g ref={ringRef} className={css.ring} data-ring="">
            <ellipse cx={CENTER} cy={FLOOR + 6} rx="66" ry="17" />
          </g>
        )}
        <ellipse ref={shadowRef} cx={CENTER} cy={FLOOR + 3} rx="36" ry="8" fill="#000000" opacity={0.18} />
        <g ref={backRef} data-cord="back">
          <Cord />
        </g>
        <Turner side="left" mood={mood} />
        <Turner side="right" mood={mood} />
        <g ref={jumperRef} className={css.jumper} data-lift="">
          <Jumper pose={pose} />
        </g>
        <g ref={frontRef} data-cord="front">
          <Cord />
        </g>
        <g ref={leftRef}>
          <Arm />
        </g>
        <g ref={rightRef}>
          <Arm />
        </g>
      </svg>

      {banner && (
        <p key={banner.text} className={css.banner} data-outcome={banner.kind} aria-hidden="true">
          {banner.text}
        </p>
      )}
    </div>
  );
};
