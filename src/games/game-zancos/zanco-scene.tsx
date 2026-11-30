import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { at, drop, HEIGHT, legPose, START_X, tilt, trackOf, WALKER_SCALE, WIDTHS } from './lib/layout';
import { Fallen, Stars, Walker } from './zanco-walker';
import { Finish, Houses, Lanterns, Obstacle, Sky, Street } from './zanco-world';

import type { Phase, Side } from './types/types';

import css from './game-zancos.module.css';

/** Por debajo de este ancho (px) se usa la calle corta. */
const NARROW = 460;
/** Cuánto se mece (grados) según el equilibrio que queda. */
const SWAY: Record<number, number> = { 1: 3.2, 2: 1.4 };
const SIDES: Side[] = ['left', 'right'];

const arm = (dir: number, degrees: number) => ({ transform: `rotate(${degrees} ${dir * 11} -200)` });

interface Props {
  phase: Phase;
  /** Parejas de la cuadra: un paso por cada una. */
  total: number;
  /** Pasos dados. */
  steps: number;
  /** Pie que está en el aire (la tarjeta elegida). */
  lifted: Side | null;
  balance: number;
  sign: string;
}

/**
 * La calle: cada pareja unida es una zancada sobre un obstáculo; el pie de la tarjeta elegida se levanta y los errores
 * hacen tambalear o caer. Es decorativa: lo que pasa se cuenta en texto en la consola. Se monta de nuevo en cada cuadra.
 */
export const ZancoScene: React.FC<Props> = ({ phase, total, steps, lifted, balance, sign }) => {
  const canAnimate = useCanAnimate();
  const rootRef = useRef<SVGSVGElement>(null);
  const placed = useRef(0);
  const posed = useRef({ steps: 0, phase });
  const [narrow, setNarrow] = useState(false);
  const width = WIDTHS[narrow ? 'narrow' : 'wide'];
  const track = trackOf(width, total);

  useLayoutEffect(() => {
    const el = rootRef.current;

    if (!el) return;

    // Una sección oculta mide cero: se espera a que se vea
    const measure = () => {
      const size = el.getBoundingClientRect().width;

      if (size) setNarrow(size < NARROW);
    };
    const observer = new ResizeObserver(measure);

    measure();
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  // Avance por la calle
  useGSAP(
    () => {
      const walker = rootRef.current?.querySelector('[data-walker]');

      if (!walker) return;

      const walking = canAnimate && steps > placed.current;

      placed.current = steps;
      gsap.killTweensOf(walker);

      if (walking) gsap.to(walker, { attr: at(track.stop(steps)), duration: 1, ease: 'sine.inOut' });
      else gsap.set(walker, { attr: at(track.stop(steps)) });
    },
    { scope: rootRef, dependencies: [steps, width, canAnimate] }
  );

  // Piernas, brazos y caídas
  useGSAP(
    () => {
      const root = rootRef.current;

      if (!root) return;

      const q = gsap.utils.selector(root);
      const [left, right] = SIDES.map((side) => q(`[data-walker] [data-leg="${side}"]`));
      const arms = [-1, 1].map((dir) => ({ dir, el: q(`[data-walker] [data-arm="${dir}"]`) }));
      const standing = q('[data-standing]');
      const lean = q('[data-lean]');
      const bob = q('[data-bob]');
      const fallen = q('[data-fallen]');
      const stars = q('[data-stars]');
      const stepped = steps > posed.current.steps;
      const remounting = posed.current.phase === 'fallen' && phase !== 'fallen';
      const arrived = posed.current.phase === 'won';

      posed.current = { steps, phase };
      gsap.killTweensOf([left, right, standing, lean, bob, fallen, stars, ...arms.map(({ el }) => el)].flat());

      const rest = (side: Side) => legPose(lifted === side ? -13 : 0, lifted === side ? 14 : 0);

      if (!canAnimate) {
        gsap.set(left, { attr: rest('left') });
        gsap.set(right, { attr: rest('right') });
        gsap.set(lean, { attr: tilt(phase === 'wrong' ? -9 : 0) });
        gsap.set(bob, { attr: drop(0) });
        arms.forEach(({ dir, el }) =>
          gsap.set(el, { attr: arm(dir, phase === 'won' || phase === 'done' ? -dir * 62 : 0) })
        );
        gsap.set(standing, { opacity: phase === 'fallen' ? 0 : 1 });
        gsap.set([fallen, stars].flat(), { opacity: phase === 'fallen' ? 1 : 0 });
        gsap.set(fallen, { attr: drop(0) });
        return;
      }

      if (phase === 'fallen') {
        // Se va de espaldas y aterriza sentado entre los zancos
        gsap.set(bob, { attr: drop(0) });
        gsap.to(lean, { attr: tilt(-22), duration: 0.45, ease: 'power2.in' });
        gsap.to(standing, { opacity: 0, delay: 0.4, duration: 0.1 });
        gsap.fromTo(fallen, { opacity: 0 }, { opacity: 1, delay: 0.4, duration: 0.1 });
        gsap.fromTo(fallen, { attr: drop(-90) }, { attr: drop(0), delay: 0.4, duration: 0.55, ease: 'bounce.out' });
        gsap.fromTo(stars, { opacity: 0 }, { opacity: 1, delay: 0.9, duration: 0.3 });
        return;
      }

      gsap.set([fallen, stars].flat(), { opacity: 0 });
      gsap.set(standing, { opacity: 1 });

      const swing = (leg: Element[], delay: number) =>
        gsap.to(leg, {
          keyframes: [
            { attr: legPose(-17, 16), duration: 0.28, ease: 'sine.out' },
            { attr: legPose(6, 0), duration: 0.3, ease: 'sine.in' },
            { attr: legPose(0, 0), duration: 0.2 }
          ],
          delay
        });

      if (phase === 'wrong') {
        gsap.to(left, { attr: legPose(0), duration: 0.15 });
        gsap.to(right, { attr: legPose(0), duration: 0.15 });
        gsap.to(lean, {
          keyframes: [-13, 11, -8, 5, -2, 0].map((degrees) => ({ attr: tilt(degrees), duration: 0.19 }))
        });
        arms.forEach(({ dir, el }) =>
          gsap.fromTo(
            el,
            { attr: arm(dir, -34) },
            {
              attr: arm(dir, 38),
              duration: 0.14,
              repeat: 7,
              yoyo: true,
              onComplete: () => void gsap.set(el, { attr: arm(dir, 0) })
            }
          )
        );
        return;
      }

      gsap.to(lean, { attr: tilt(0), duration: 0.25 });

      if (remounting) gsap.fromTo(bob, { attr: drop(60) }, { attr: drop(0), duration: 0.45, ease: 'back.out(1.6)' });
      else gsap.to(bob, { attr: drop(0), duration: 0.2 });

      if (phase === 'won' || phase === 'done') {
        if (!arrived) {
          if (stepped) {
            swing(left, 0);
            swing(right, 0.38);
          }

          // Levanta los brazos y celebra al llegar
          arms.forEach(({ dir, el }) => gsap.to(el, { attr: arm(dir, -dir * 62), delay: 1, duration: 0.3 }));
          gsap.fromTo(
            bob,
            { attr: drop(0) },
            { attr: drop(-16), delay: 1.15, duration: 0.22, repeat: 7, yoyo: true, ease: 'power1.out' }
          );
        } else {
          arms.forEach(({ dir, el }) => gsap.set(el, { attr: arm(dir, -dir * 62) }));
        }

        return;
      }

      arms.forEach(({ dir, el }) => gsap.to(el, { attr: arm(dir, 0), duration: 0.2 }));

      if (stepped) {
        swing(left, 0);
        swing(right, 0.38);
        return;
      }

      gsap.to(left, { attr: rest('left'), duration: 0.28, ease: 'back.out(1.8)' });
      gsap.to(right, { attr: rest('right'), duration: 0.28, ease: 'back.out(1.8)' });
    },
    { scope: rootRef, dependencies: [phase, steps, lifted, canAnimate] }
  );

  // Con poco equilibrio se mece
  useGSAP(
    () => {
      const sway = rootRef.current?.querySelector('[data-sway]');

      if (!sway) return;

      const degrees = phase === 'pick' ? (SWAY[balance] ?? 0) : 0;

      gsap.killTweensOf(sway);

      if (!canAnimate) {
        gsap.set(sway, { attr: tilt(-degrees * 1.5) });
        return;
      }

      if (!degrees) {
        gsap.to(sway, { attr: tilt(0), duration: 0.25 });
        return;
      }

      const duration = balance === 1 ? 0.65 : 1.1;

      gsap.to(sway, {
        attr: tilt(-degrees),
        duration: duration / 2,
        ease: 'sine.out',
        onComplete: () =>
          void gsap.to(sway, { attr: tilt(degrees), duration, repeat: -1, yoyo: true, ease: 'sine.inOut' })
      });
    },
    { scope: rootRef, dependencies: [phase, balance, canAnimate] }
  );

  const places = Array.from({ length: total }, (_, i) => track.obstacle(i));

  return (
    <svg
      ref={rootRef}
      className={css.scene}
      data-narrow={narrow || undefined}
      viewBox={`0 0 ${width} ${HEIGHT}`}
      aria-hidden="true"
      focusable="false"
    >
      <Sky />
      <Houses />
      <Street />
      <Lanterns places={places} lit={steps} width={width} />
      <Finish x={track.finish} sign={sign} />

      {places.map((x, i) => (
        <Obstacle key={x} index={i} x={x} scale={track.scale} />
      ))}

      {/* Las posiciones iniciales van en el marcado: no dependen de que la animación haya corrido */}
      <g data-walker="" transform={at(START_X).transform}>
        <g transform={`scale(${WALKER_SCALE})`}>
          <ellipse cx="1" cy="3" rx="30" ry="5" fill="#241238" opacity="0.35" />
          <g data-standing="">
            <g data-sway="" transform="rotate(0)">
              <g data-lean="" transform="rotate(0)">
                <g data-bob="" transform="translate(0 0)">
                  <Walker lifted={lifted} dizzy={phase === 'wrong'} />
                </g>
              </g>
            </g>
          </g>
          <g data-fallen="" opacity="0" transform="translate(0 0)">
            <Fallen />
          </g>
          <g transform="translate(-34 -102)">
            <g data-stars="" opacity="0">
              <Stars />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};
