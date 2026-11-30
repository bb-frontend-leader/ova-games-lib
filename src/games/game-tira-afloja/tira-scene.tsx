import { useRef } from 'react';
import gsap from 'gsap';

import { useCanAnimate } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { RIVALS } from './lib/constant';
import { LEAN, lean, OWN_KIT } from './lib/kit';
import { Puller, Rope } from './tira-art';
import { Field } from './tira-field';

import type { Phase } from './types/types';

import css from './game-tira-afloja.module.css';

/** Posiciones en la caja del dibujo (560 x 250). */
const GROUND = 205;
/** Cuánto se corre la cuerda hasta llegar a una raya. */
const SHIFT = 45;
const OWN_X = [215, 172, 129, 88];
const RIVAL_X = [345, 390, 435];
/** Cómo queda el equipo que cae: tumbado sobre el barro, algo más abajo. `x` lo echa atrás para centrarlo en el pozo. */
const FALL = { x: 20, y: 8, angle: 72 };
/** Cuánto baja la cuerda cuando un equipo la suelta. */
const ROPE_DROP = 46;

interface Props {
  phase: Phase;
  turn: number;
  /** Posición de la cuerda entre -1 (raya rival) y 1 (raya propia). */
  pull: number;
  backup: number;
  /** El último jalón del rival lo aguantó un refuerzo. */
  held: boolean;
  mud: boolean;
  /** Pulso actual: cambia la camiseta del rival. */
  match: number;
}

/**
 * La cancha: los dos equipos jalan, la cuerda se corre hacia quien va ganando y el que pierde acaba en el barro. Es
 * decorativa: lo que pasa se cuenta en texto en la consola.
 */
export const TiraScene: React.FC<Props> = ({ phase, turn, pull, backup, held, mud, match }) => {
  const canAnimate = useCanAnimate();
  const rootRef = useRef<SVGSVGElement>(null);
  const kit = RIVALS[match % RIVALS.length];

  useGSAP(
    () => {
      const root = rootRef.current;

      if (!root) return;

      const q = gsap.utils.selector(root);
      const rig = q('[data-rig]');
      const rope = q('[data-rope]');
      const teams = { own: q('[data-team="own"]'), rival: q('[data-team="rival"]') };
      const leans = { own: q('[data-team="own"] [data-lean]'), rival: q('[data-team="rival"] [data-lean]') };
      // En la caja del dibujo, ganar terreno es correr la cuerda hacia la izquierda
      const x = -pull * SHIFT;
      const winner = phase === 'won' || phase === 'done';
      const loser = winner ? 'rival' : phase === 'wrong' && mud ? 'own' : null;
      const fallX = loser === 'own' ? -FALL.x : FALL.x;

      gsap.killTweensOf([...rig, ...rope, ...teams.own, ...teams.rival, ...leans.own, ...leans.rival]);

      if (!canAnimate) {
        gsap.set(rig, { x });
        gsap.set(rope, { y: loser ? ROPE_DROP : 0 });

        (['own', 'rival'] as const).forEach((side) => {
          const down = loser === side;

          gsap.set(teams[side], { x: down ? fallX : 0, y: down ? FALL.y : 0 });
          // Quien gana suelta la cuerda y se endereza
          gsap.set(leans[side], { attr: lean(down ? FALL.angle : loser ? 0 : LEAN) });
        });

        return;
      }

      /** Un tirón: se inclina hasta `angle` y vuelve a su sitio. */
      const tug = (side: 'own' | 'rival', angle: number) =>
        gsap.fromTo(
          leans[side],
          { attr: lean(angle) },
          { attr: lean(LEAN), duration: 0.9, ease: 'elastic.out(1, 0.4)', stagger: 0.04 }
        );

      if (loser) {
        const other = loser === 'own' ? 'rival' : 'own';

        gsap.to(rig, { x, duration: 0.4, ease: 'power3.in' });
        gsap.to(rope, { y: ROPE_DROP, delay: 0.35, duration: 0.6, ease: 'bounce.out' });
        gsap.to(teams[loser], { x: fallX, y: FALL.y, delay: 0.25, duration: 0.45, ease: 'power2.in' });
        gsap.to(leans[loser], {
          attr: lean(FALL.angle),
          delay: 0.25,
          duration: 0.7,
          ease: 'bounce.out',
          stagger: 0.07
        });
        gsap.to(leans[other], { attr: lean(0), delay: 0.5, duration: 0.3 });
        gsap.to(teams[other], {
          y: -16,
          delay: 0.6,
          duration: 0.24,
          repeat: 5,
          yoyo: true,
          ease: 'power2.out'
        });
        return;
      }

      gsap.to([...teams.own, ...teams.rival], { x: 0, y: 0, duration: 0.35 });
      gsap.to(rope, { y: 0, duration: 0.35 });

      if (phase === 'pulling') {
        gsap.fromTo(rig, { x: x - 5 }, { x: x + 5, duration: 0.07, repeat: 9, yoyo: true, ease: 'sine.inOut' });
        gsap.to([...leans.own, ...leans.rival], { attr: lean(LEAN - 12), duration: 0.25 });
        return;
      }

      if (phase === 'wrong' && held) {
        gsap.fromTo(rig, { x: x + 14 }, { x, duration: 0.8, ease: 'elastic.out(1.2, 0.3)' });
        tug('own', LEAN - 20);
        return;
      }

      gsap.to(rig, { x, duration: 0.6, ease: 'back.out(2.2)' });

      if (phase === 'landed') {
        tug('own', LEAN - 18);
        tug('rival', 2);
      } else if (phase === 'wrong') {
        tug('rival', LEAN - 18);
        tug('own', 2);
      } else {
        gsap.to([...leans.own, ...leans.rival], { attr: lean(LEAN), duration: 0.35 });
      }
    },
    { scope: rootRef, dependencies: [phase, turn, pull, canAnimate] }
  );

  return (
    <svg
      ref={rootRef}
      className={css.scene}
      viewBox="0 0 560 250"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <Field rivalColor={kit.shirt} />

      {/* La posición inicial va en el marcado: no depende de que la animación haya corrido */}
      <g data-rig="" transform="translate(0 0)">
        <g data-rope="" transform="translate(0 0)">
          <Rope />
        </g>

        <g data-team="own" transform="translate(0 0)">
          {OWN_X.slice(0, 2 + backup).map((x, i) => (
            <g key={x} transform={`translate(${x} ${GROUND})`}>
              {/* Los refuerzos llegan corriendo desde atrás */}
              <g className={i > 1 ? css.join : undefined}>
                <Puller kit={OWN_KIT} tone={i} />
              </g>
            </g>
          ))}
        </g>

        <g data-team="rival" transform="translate(0 0)">
          {RIVAL_X.map((x, i) => (
            <g key={x} transform={`translate(${x} ${GROUND}) scale(-1 1)`}>
              <Puller kit={kit} tone={i + 1} />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
};
