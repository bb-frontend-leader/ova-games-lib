import { useRef } from 'react';
import gsap from 'gsap';

import { useCanAnimate } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { Runner, Splat } from './cuchara-runner';
import { Crowd, Hills, Sky, Track } from './cuchara-world';
import { DASH, EGG, GROUND, MOUTH, RUNNER_X, STEP } from './lib/layout';

import type { Phase } from './types/types';

import css from './game-cuchara.module.css';

/** A qué velocidad se desplaza cada capa respecto a la pista. */
const PACE = { hills: 0.3, crowd: 0.65, track: 1 };

const tilt = (degrees: number) => ({ transform: `rotate(${degrees} ${MOUTH.x} ${MOUTH.y})` });
const swing = (degrees: number) => ({ transform: `rotate(${degrees} 0 -60)` });
const eggAt = (x: number, y: number, degrees: number) => ({
  transform: `translate(${x} ${y}) rotate(${degrees} ${EGG.x} ${EGG.y})`
});
/** Cuánto se inclina la cuchara según el estado. */
const REST = { steady: 0, wobbly: 7, fallen: 22 };

interface Props {
  phase: Phase;
  turn: number;
  /** Afirmaciones de la carrera. */
  steps: number;
  /** Pasos dados. */
  solved: number;
  wobbly: boolean;
  /** El huevo acaba de caerse. */
  fallen: boolean;
  /** Letrero de la meta. */
  sign: string;
}

/**
 * La carrera: quien corre se queda en su sitio y el paisaje avanza; el huevo se tambalea o se estrella con los errores.
 * Es decorativa: lo que pasa se cuenta en texto en la consola. Se monta de nuevo en cada carrera.
 */
export const CucharaScene: React.FC<Props> = ({ phase, turn, steps, solved, wobbly, fallen, sign }) => {
  const canAnimate = useCanAnimate();
  const rootRef = useRef<SVGSVGElement>(null);
  const shown = useRef(0);

  const crossed = phase === 'won' || phase === 'done';

  useGSAP(
    () => {
      const root = rootRef.current;

      if (!root) return;

      const q = gsap.utils.selector(root);
      const runner = q('[data-runner]');
      const spoon = q('[data-spoon]');
      const egg = q('[data-egg]');
      const splat = q('[data-splat]');
      const legs = { back: q('[data-leg="back"]'), front: q('[data-leg="front"]') };
      const cheer = q('[data-cheer]');
      const layers = (['hills', 'crowd', 'track'] as const).map((name) => ({
        el: q(`[data-layer="${name}"]`),
        x: -solved * STEP * PACE[name],
        pace: PACE[name]
      }));
      const rest = fallen ? REST.fallen : wobbly ? REST.wobbly : REST.steady;
      const moved = solved !== shown.current;

      shown.current = solved;

      gsap.killTweensOf([...runner, ...spoon, ...egg, ...splat, ...legs.back, ...legs.front, ...cheer]);
      gsap.killTweensOf(layers.flatMap((layer) => layer.el));
      gsap.set(cheer, { y: 0 });

      if (!canAnimate) {
        layers.forEach(({ el, x }) => gsap.set(el, { x }));
        gsap.set(runner, { x: crossed ? DASH : 0, y: 0 });
        gsap.set([legs.back, legs.front], { attr: swing(0) });
        gsap.set(spoon, { attr: tilt(rest) });
        gsap.set(egg, { attr: eggAt(0, 0, 0), opacity: fallen ? 0 : 1 });
        gsap.set(splat, { opacity: fallen ? 1 : 0 });
        return;
      }

      /** Zancadas durante `seconds`. */
      const stride = (seconds: number, reach = 24) => {
        const repeat = Math.max(1, Math.round(seconds / 0.17) - 1);

        [legs.back, legs.front].forEach((leg, i) => {
          const angle = i ? -reach : reach;

          gsap.fromTo(
            leg,
            { attr: swing(0) },
            {
              keyframes: [{ attr: swing(angle) }, { attr: swing(0) }],
              duration: 0.34,
              repeat: Math.floor(repeat / 2),
              ease: 'sine.inOut'
            }
          );
        });
      };

      if (!fallen) {
        gsap.set(splat, { opacity: 0 });
        gsap.set(egg, { attr: eggAt(0, 0, 0), opacity: 1 });
      }

      if (phase === 'walking') {
        layers.forEach(({ el, x, pace }) => gsap.to(el, { x: x - 18 * pace, duration: 0.65, ease: 'sine.inOut' }));
        stride(0.65, 14);
        gsap.fromTo(spoon, { attr: tilt(rest - 4) }, { attr: tilt(rest + 4), duration: 0.13, repeat: 4, yoyo: true });
        return;
      }

      layers.forEach(({ el, x }) => gsap.to(el, { x, duration: moved ? 0.9 : 0.4, ease: 'power1.inOut' }));

      if (phase === 'wrong') {
        gsap.to([legs.back, legs.front], { attr: swing(0), duration: 0.2 });
        gsap.fromTo(runner, { x: -9 }, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1.4, 0.25)' });

        if (fallen) {
          gsap.to(spoon, { attr: tilt(rest), duration: 0.25, ease: 'power2.in' });
          gsap.to(egg, { attr: eggAt(50, 94, 130), delay: 0.12, duration: 0.45, ease: 'power2.in' });
          gsap.to(egg, { opacity: 0, delay: 0.57, duration: 0.05 });
          gsap.fromTo(
            splat,
            { opacity: 0, scale: 0.3, transformOrigin: '50% 50%' },
            { opacity: 1, scale: 1, delay: 0.57, duration: 0.35, ease: 'back.out(2.5)' }
          );
        } else {
          gsap.fromTo(spoon, { attr: tilt(24) }, { attr: tilt(rest), duration: 1.1, ease: 'elastic.out(1.3, 0.2)' });
        }

        return;
      }

      gsap.to(spoon, { attr: tilt(rest), duration: 0.35 });

      if (crossed) {
        stride(0.9);
        gsap.to(runner, {
          keyframes: [
            { x: DASH, y: 0, duration: 0.9, ease: 'power1.out' },
            { y: -16, duration: 0.22, ease: 'power2.out' },
            { y: 0, duration: 0.22, ease: 'power2.in' },
            { y: -12, duration: 0.2, ease: 'power2.out' },
            { y: 0, duration: 0.2, ease: 'power2.in' }
          ]
        });
        gsap.to(cheer, { y: -12, delay: 0.6, duration: 0.2, repeat: 7, yoyo: true, stagger: 0.07 });
        return;
      }

      if (moved) {
        // Se avanza dando un saltito justo cuando el obstáculo pasa por los pies
        stride(0.9);
        gsap.to(runner, {
          keyframes: [
            { x: 0, y: 0, duration: 0.42 },
            { y: -30, duration: 0.22, ease: 'power2.out' },
            { y: 0, duration: 0.24, ease: 'power2.in' }
          ]
        });
        return;
      }

      gsap.to(runner, { x: 0, y: 0, duration: 0.3 });
      gsap.to([legs.back, legs.front], { attr: swing(0), duration: 0.25 });
    },
    { scope: rootRef, dependencies: [phase, turn, solved, wobbly, fallen, canAnimate] }
  );

  return (
    <svg
      ref={rootRef}
      className={css.scene}
      viewBox="0 0 560 300"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <Sky />
      {/* La posición inicial va en el marcado: no depende de que la animación haya corrido */}
      <g data-layer="hills" transform="translate(0 0)">
        <Hills width={600 + steps * STEP * PACE.hills} />
      </g>
      <g data-layer="crowd" transform="translate(0 0)">
        <Crowd width={700 + steps * STEP * PACE.crowd} />
      </g>
      <g data-layer="track" transform="translate(0 0)">
        <Track steps={steps} crossed={crossed} sign={sign} />
      </g>

      <g transform={`translate(${RUNNER_X + 90} ${GROUND + 10})`}>
        <g data-splat="" opacity="0">
          <Splat />
        </g>
      </g>

      <g transform={`translate(${RUNNER_X} ${GROUND})`}>
        <ellipse cx="0" cy="8" rx="30" ry="6" fill="#12343b" opacity="0.2" />
        <g data-runner="" transform="translate(0 0)">
          <Runner rockClass={wobbly && !fallen ? css.rock : undefined} worried={wobbly || fallen} />
        </g>
      </g>
    </svg>
  );
};
