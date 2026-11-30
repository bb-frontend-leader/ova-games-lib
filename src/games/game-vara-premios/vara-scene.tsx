import { useRef } from 'react';
import gsap from 'gsap';

import { useCanAnimate } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { BASKET, HIP_GROUND, hipAt, homeOf, POLE_X, prizeTransform, SLIP } from './lib/layout';
import { Climber, Pole } from './vara-art';
import { PrizeArt } from './vara-prizes';
import { Town } from './vara-town';

import type { Phase, PrizeStatus, VaraPrize } from './types/types';

import css from './game-vara-premios.module.css';

interface Props {
  phase: Phase;
  turn: number;
  /** Preguntas de la vara. */
  steps: number;
  /** Tramos resueltos. */
  solved: number;
  slipped: boolean;
  prizes: VaraPrize[];
  status: Record<string, PrizeStatus>;
}

/**
 * La plaza: quien trepa sube por la vara, resbala cuando falla y los premios bajan a la canasta, van al morral o se
 * caen. Es decorativa: lo que pasa se cuenta en texto en la consola. Se monta de nuevo en cada vara.
 */
export const VaraScene: React.FC<Props> = ({ phase, turn, steps, solved, slipped, prizes, status }) => {
  const canAnimate = useCanAnimate();
  const rootRef = useRef<SVGSVGElement>(null);
  const shownHeight = useRef(0);

  const height = slipped ? Math.max(0, solved - SLIP) : solved;
  const top = phase === 'won' || phase === 'done';
  const carried = prizes.filter((prize) => status[prize.id] === 'carried').length;
  const statusKey = prizes.map((prize) => status[prize.id] ?? '-').join();

  useGSAP(
    () => {
      const root = rootRef.current;

      if (!root) return;

      const climber = root.querySelector('[data-climber]');
      // Cuánto se separa del suelo (hacia arriba es negativo)
      const y = hipAt(height, steps) - HIP_GROUND;
      const from = hipAt(shownHeight.current, steps) - HIP_GROUND;

      gsap.killTweensOf(climber);

      if (!canAnimate) gsap.set(climber, { x: 0, y });
      else if (phase === 'climbing') {
        gsap.fromTo(climber, { x: 0, y: from + 3 }, { y: from - 4, duration: 0.11, repeat: 5, yoyo: true });
      } else if (phase === 'wrong') {
        gsap.to(climber, { y, duration: 0.85, ease: 'bounce.out' });
        gsap.fromTo(climber, { x: -4 }, { x: 0, duration: 0.7, ease: 'elastic.out(1.4, 0.2)' });
      } else if (y < from - 1) {
        // Dos impulsos para subir
        gsap.to(climber, {
          keyframes: [
            { y: from + (y - from) * 0.65, duration: 0.28, ease: 'power2.out' },
            { y: from + (y - from) * 0.5, duration: 0.14 },
            { y, duration: 0.38, ease: 'back.out(1.8)' }
          ]
        });
      } else gsap.to(climber, { x: 0, y, duration: 0.4 });

      shownHeight.current = height;

      prizes.forEach((prize, i) => {
        const el = root.querySelector(`[data-prize="${i}"]`);
        const now = status[prize.id];
        const vars = {
          attr: { transform: prizeTransform(i, prize, steps, now, height) },
          opacity: now === 'carried' ? 0 : now === 'lost' ? 0.75 : 1
        };

        if (!canAnimate) gsap.set(el, vars);
        else {
          gsap.to(el, {
            ...vars,
            duration: now === 'lost' ? 0.9 : 0.75,
            delay: now === 'lost' ? 0.15 + i * 0.1 : 0,
            ease: now === 'lost' ? 'bounce.out' : 'power2.inOut',
            overwrite: true
          });
        }
      });
    },
    { scope: rootRef, dependencies: [phase, turn, height, statusKey, canAnimate] }
  );

  return (
    <svg
      ref={rootRef}
      className={css.scene}
      viewBox="0 0 560 330"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <Town />
      <Pole />

      {/* Las marcas de cada tramo y los brazos donde cuelgan los premios */}
      {Array.from({ length: steps - 1 }, (_, i) => (
        <path
          key={i}
          d={`M270 ${hipAt(i + 1, steps) - 24}h20`}
          stroke={solved > i ? '#ffc928' : '#3b1d0a'}
          strokeWidth="4"
          strokeLinecap="round"
        />
      ))}
      {prizes.map((prize, i) => {
        const { x, y } = homeOf(i, prize, steps);

        return (
          <path
            key={prize.id}
            d={`M${POLE_X} ${y - 26}H${x}v10`}
            fill="none"
            stroke="#5a3210"
            strokeWidth="3.500"
            strokeLinecap="round"
          />
        );
      })}

      {/* La canasta donde llegan los premios */}
      <g stroke="#3b1d0a" strokeWidth="2.500" strokeLinejoin="round">
        <path d={`M${BASKET.x - 46} ${BASKET.y - 16}h92l-12 34h-68Z`} fill="#b5762f" />
        <path d={`M${BASKET.x - 40} ${BASKET.y - 4}h80M${BASKET.x - 37} ${BASKET.y + 7}h74`} strokeWidth="1.500" />
      </g>

      {/* La posición inicial va en el marcado: no depende de que la animación haya corrido */}
      <g transform={`translate(${POLE_X} ${HIP_GROUND})`}>
        <g data-climber="" transform="translate(0 0)">
          <Climber waving={top} carried={carried} />
        </g>
      </g>

      {prizes.map((prize, i) => (
        <g key={prize.id} data-prize={i} transform={prizeTransform(i, prize, steps, undefined, 0)}>
          {/* Se mecen mientras cuelgan */}
          <g className={status[prize.id] ? undefined : css.swing}>
            <PrizeArt icon={prize.icon} />
            {!status[prize.id] && (
              <g>
                <rect x="-17" y="21" width="34" height="17" rx="8" fill="#3b1d0a" />
                <text y="34" textAnchor="middle" fontSize="13" fontWeight="800" fill="#ffd966">
                  {prize.points}
                </text>
              </g>
            )}
          </g>
        </g>
      ))}
    </svg>
  );
};
