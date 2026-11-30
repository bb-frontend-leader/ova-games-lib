import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { Racer, Stars } from './costal-racer';
import { Crowd, Field, Town } from './costal-world';
import { RIVALS } from './lib/constant';
import { ARRIVAL_X, LOOKS, START_X, TRACKS, xFor } from './lib/layout';

import type { LastJump, Phase } from './types/types';

import css from './game-encostalados.module.css';

const at = (x: number, y: number) => ({ transform: `translate(${x} ${y})` });
const lift = (height: number) => ({ transform: `translate(0 ${-height})` });
const pose = (degrees: number, sx = 1, sy = 1) => ({ transform: `rotate(${degrees}) scale(${sx} ${sy})` });
/** Inclinación de quien se cayó. */
const FALLEN = 80;
/** Por debajo de este ancho (px) se usa la pista alta. */
const NARROW = 460;

interface Props {
  phase: Phase;
  turn: number;
  /** Metros que caben en la pista. */
  max: number;
  /** Metros de quien juega. */
  meters: number;
  /** Metros de cada rival. */
  rivals: number[];
  /** Quién llegó en cada puesto (`-1` es quien juega). */
  arrival: number[];
  last: LastJump | null;
  /** Nombre cosido en el costal de quien juega. */
  you: string;
  sign: string;
  /** Texto de cada puesto. */
  places: string[];
}

/**
 * La pista: cada competidor salta desde donde iba; un salto largo es un arco alto y, si falla, termina en el suelo.
 * Es decorativa: lo que pasa se cuenta en texto en la consola. Se monta de nuevo en cada serie.
 */
export const CostalScene: React.FC<Props> = ({
  phase,
  turn,
  max,
  meters,
  rivals,
  arrival,
  last,
  you,
  sign,
  places
}) => {
  const canAnimate = useCanAnimate();
  const rootRef = useRef<SVGSVGElement>(null);
  const shown = useRef<Record<number, number>>({});
  const arrived = useRef(false);
  const [narrow, setNarrow] = useState(false);
  const track = TRACKS[narrow ? 'tall' : 'wide'];

  useLayoutEffect(() => {
    const el = rootRef.current;

    if (!el) return;

    // Una sección oculta mide cero: se espera a que se vea
    const measure = () => {
      const { width } = el.getBoundingClientRect();

      if (width) setNarrow(width < NARROW);
    };
    const observer = new ResizeObserver(measure);

    measure();
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const crossed = phase === 'won' || phase === 'done';
  const fell = phase === 'wrong' && last?.jump === 'long';
  const tripped = phase === 'wrong' && last?.jump === 'short';

  useGSAP(
    () => {
      const root = rootRef.current;

      if (!root) return;

      const q = gsap.utils.selector(root);
      const fans = q('[data-fan]');
      const first = crossed && !arrived.current;

      arrived.current = crossed;
      gsap.killTweensOf(fans);
      gsap.set(fans, { y: 0 });

      track.lanes.forEach(({ who, y, dx }) => {
        const mine = who === -1;
        const lane = `[data-racer="${who}"]`;
        const position = q(lane);
        const hop = q(`${lane} [data-hop]`);
        const body = q(`${lane} [data-body]`);
        const medal = q(`${lane} [data-medal]`);
        const stars = q(`${lane} [data-stars]`);
        const spot = arrival.indexOf(who);
        // Se recuerda la posición sin el corrimiento del carril: cambiar de pista no cuenta como avance
        const along = crossed ? ARRIVAL_X[spot] : xFor(mine ? meters : rivals[who], max);
        const x = along + dx;
        const moved = along !== (shown.current[who] ?? START_X);

        shown.current[who] = along;
        gsap.killTweensOf([...position, ...hop, ...body, ...medal, ...stars]);

        if (!canAnimate) {
          gsap.set(position, { attr: at(x, y) });
          gsap.set(hop, { attr: lift(0) });
          gsap.set(body, { attr: pose(mine && fell ? FALLEN : 0) });
          gsap.set(medal, { opacity: crossed ? 1 : 0 });
          if (mine) gsap.set(stars, { opacity: fell ? 1 : 0 });
          return;
        }

        gsap.set(medal, { opacity: crossed && !first ? 1 : 0 });
        if (mine && !fell) gsap.set(stars, { opacity: 0 });

        /** `count` saltos de `height` mientras avanza hasta su nuevo sitio. */
        const jump = (height: number, duration: number, count = 1, delay = 0) => {
          gsap.to(position, { attr: at(x, y), duration, delay, ease: 'none' });
          gsap.fromTo(
            hop,
            { attr: lift(0) },
            {
              attr: lift(height),
              duration: duration / count / 2,
              delay,
              repeat: count * 2 - 1,
              yoyo: true,
              ease: 'power2.out'
            }
          );
        };

        if (crossed) {
          if (!first) {
            gsap.set(position, { attr: at(x, y) });
            gsap.set(hop, { attr: lift(0) });
            gsap.set(body, { attr: pose(0) });
            return;
          }

          // Llegan en orden: el primero, antes
          const duration = 0.8 + spot * 0.35;

          gsap.to(body, { attr: pose(0), duration: 0.15 });
          jump(34, duration, 2 + spot);
          gsap.to(medal, { opacity: 1, delay: duration, duration: 0.25 });

          if (spot === 0) {
            gsap.fromTo(
              hop,
              { attr: lift(0) },
              { attr: lift(22), delay: duration + 0.05, duration: 0.22, repeat: 7, yoyo: true, overwrite: false }
            );
          }

          return;
        }

        if (phase === 'jumping') {
          gsap.to(hop, { attr: lift(0), duration: 0.1 });

          if (mine) {
            // Toma impulso: se agacha un par de veces
            gsap.fromTo(
              body,
              { attr: pose(0) },
              { attr: pose(0, 1.12, 0.84), duration: 0.17, repeat: 3, yoyo: true, ease: 'sine.inOut' }
            );
          }

          return;
        }

        if (mine && fell) {
          // Sale volando y aterriza de cara
          jump(66, 0.7);
          gsap.fromTo(body, { attr: pose(0) }, { attr: pose(FALLEN), delay: 0.38, duration: 0.34, ease: 'power2.in' });
          gsap.fromTo(
            stars,
            { opacity: 0, scale: 0.4, transformOrigin: '50% 50%' },
            { opacity: 1, scale: 1, delay: 0.72, duration: 0.3, ease: 'back.out(2)' }
          );
          return;
        }

        if (mine && tripped) {
          gsap.to(position, { attr: at(x, y), duration: 0.2 });
          gsap.to(body, {
            keyframes: [
              { attr: pose(24), duration: 0.18 },
              { attr: pose(-14), duration: 0.18 },
              { attr: pose(8), duration: 0.16 },
              { attr: pose(0), duration: 0.14 }
            ]
          });
          return;
        }

        gsap.to(body, { attr: pose(0), duration: 0.3 });

        if (!moved) {
          gsap.to(position, { attr: at(x, y), duration: 0.2 });
          gsap.to(hop, { attr: lift(0), duration: 0.2 });
          return;
        }

        if (mine) {
          const long = last?.jump === 'long';
          const duration = long ? 1 : 0.7;

          jump(long ? 96 : 44, duration);
          gsap.to(body, {
            keyframes: [
              { attr: pose(long ? 14 : 7), duration: duration * 0.5 },
              { attr: pose(0), duration: duration * 0.5 },
              { attr: pose(0, 1.14, 0.84), duration: 0.1 },
              { attr: pose(0), duration: 0.18 }
            ]
          });
          return;
        }

        jump(28, 0.9, 2, 0.1 + who * 0.1);
      });

      if (canAnimate && first) {
        gsap.to(fans, { y: -11, delay: 0.7, duration: 0.2, repeat: 9, yoyo: true, stagger: 0.04 });
      }
    },
    { scope: rootRef, dependencies: [phase, turn, meters, track, canAnimate] }
  );

  return (
    <svg
      ref={rootRef}
      className={css.scene}
      data-tall={narrow || undefined}
      viewBox={`0 0 560 ${track.height}`}
      aria-hidden="true"
      focusable="false"
    >
      <Town />
      <Crowd />
      <Field track={track} sign={sign} />

      {track.lanes.map(({ who, y, dx, scale }) => {
        const mine = who === -1;

        return (
          // Las posiciones iniciales van en el marcado: no dependen de que la animación haya corrido
          <g key={who} data-racer={who} transform={`translate(${START_X + dx} ${y})`}>
            <ellipse cx="2" cy="3" rx={26 * scale} ry={5 * scale} fill="#1f4d12" opacity="0.3" />
            <g data-hop="" transform="translate(0 0)">
              <g data-body="" transform="rotate(0) scale(1 1)">
                <g transform={`scale(${scale})`}>
                  <Racer {...LOOKS[who]} name={mine ? you : RIVALS[who].name} dizzy={mine && (fell || tripped)} />
                </g>
              </g>
              {mine && !fell && !crossed && (
                <g transform={`translate(3 ${-Math.round(scale * 127)})`}>
                  <path
                    className={css.marker}
                    d="M-11-13h22l-11 14Z"
                    fill="#ffd60a"
                    stroke="#2d1328"
                    strokeWidth="2.500"
                    strokeLinejoin="round"
                  />
                </g>
              )}
            </g>

            <g data-medal="" opacity="0">
              <g transform={`translate(${-34 * scale} ${-74 * scale}) scale(${scale})`}>
                <circle
                  r="16"
                  fill={['#ffd60a', '#dfe6ea', '#e0a070'][Math.max(0, arrival.indexOf(who))]}
                  stroke="#2d1328"
                  strokeWidth="2.500"
                />
                <text y="5" textAnchor="middle" fontSize="14" fontWeight="900" fill="#2d1328">
                  {places[Math.max(0, arrival.indexOf(who))]}
                </text>
              </g>
            </g>

            {mine && (
              <g transform={`translate(${Math.round(scale * 90)} ${-Math.round(scale * 52)})`}>
                <g data-stars="" opacity="0">
                  <Stars />
                </g>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};
