import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { SPIN_MS, STRIKE_MS } from './lib/constant';
import { ARM, at, face, GROUND, grow, HEIGHT, hop, move, POT_Y, swing, trackOf, WIDTHS } from './lib/layout';
import { Kid } from './olla-kid';
import { type Content, Pot } from './olla-pot';
import { Fan, Patio, Rope } from './olla-world';

import type { Phase, Strike } from './types/types';

import css from './game-rompa-olla.module.css';

/** Por debajo de este ancho (px) se usa la caja angosta. */
const NARROW = 460;
/** Momento del golpe, desde que empieza cada palazo (s). */
const IMPACT = 0.46;

const contentOf = ({ slot, ok }: Strike): Content => {
  if (ok) return 'candy';

  return slot % 2 ? 'flour' : 'water';
};

/** Los datos que cada pieza trae en el marcado: dónde termina. */
const dataOf = (el: Element) => (el as unknown as SVGElement).dataset;

interface Props {
  phase: Phase;
  /** Cuántas ollas cuelgan. */
  pots: number;
  picked: number[];
  strikes: Strike[];
  onPick: (slot: number) => void;
}

/**
 * El patio: las ollas colgadas y quien las rompe. En cada respuesta da unas vueltas y reparte un palazo por cada olla
 * marcada. Es decorativo: lo que pasa se cuenta en texto en la consola. Se monta de nuevo en cada pregunta.
 */
export const OllaScene: React.FC<Props> = ({ phase, pots, picked, strikes, onPick }) => {
  const canAnimate = useCanAnimate();
  const rootRef = useRef<SVGSVGElement>(null);
  const celebrated = useRef(false);
  const [narrow, setNarrow] = useState(false);
  const width = WIDTHS[narrow ? 'narrow' : 'wide'];
  const track = trackOf(width, pots);
  const aiming = phase === 'aim';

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

  // El último palazo fallido deja su rastro mientras se ve el resultado
  const failed = [...strikes].reverse().find((strike) => !strike.ok);
  const soaked =
    failed && (phase === 'swinging' || phase === 'wrong') ? (contentOf(failed) as 'water' | 'flour') : null;
  const party = phase === 'won' || phase === 'done';

  useGSAP(
    () => {
      const root = rootRef.current;

      if (!root) return;

      const q = gsap.utils.selector(root);
      const kid = q('[data-kid]');
      const facing = q('[data-face]');
      const jumper = q('[data-hop]');
      const arm = q('[data-kid] [data-arm]');
      const wet = q('[data-soaked]');
      const fans = q('[data-fan]');
      const struck = q('[data-pot] [data-whole], [data-pot] [data-broken], [data-shards], [data-spill]');
      const bits = q('[data-shard], [data-bit], [data-drop], [data-puff], [data-puddle]');

      gsap.killTweensOf([kid, facing, jumper, arm, wet, fans, struck, bits].flat());

      /** `gsap.set` solo sobre lo que existe: no todas las ollas traen las mismas piezas. */
      const put = (targets: Element[], vars: gsap.TweenVars) => {
        if (targets.length) gsap.set(targets, vars);
      };

      if (aiming) {
        gsap.set(kid, { attr: at(width / 2) });
        return;
      }

      /** Las piezas de una olla ya rota, en su sitio final. */
      const settle = (slot: number) => {
        const pot = `[data-pot="${slot}"]`;

        put(q(`${pot} [data-whole]`), { opacity: 0 });
        put(q(`${pot} [data-broken]`), { opacity: 1 });
        put(q(`${pot} [data-shards]`), { opacity: 0 });
        put(q(`${pot} [data-spill]`), { opacity: 1 });
        put(q(`${pot} [data-puddle]`), { opacity: 1 });
        q(`${pot} [data-bit], ${pot} [data-drop]`).forEach((el) => {
          const { x, y, r = '0' } = dataOf(el);

          gsap.set(el, { attr: move(Number(x), Number(y), Number(r)), opacity: 1 });
        });
        // La nube de harina se disipa y queda el polvo en el piso
        put(q(`${pot} [data-puff]`), { opacity: 0 });
      };

      if (phase !== 'swinging' || !canAnimate) {
        const end = strikes.length ? track.stance(strikes[strikes.length - 1].slot) : null;

        strikes.forEach(({ slot }) => settle(slot));
        gsap.set(kid, { attr: at(end ? end.x : width / 2) });
        gsap.set(facing, { attr: face(end ? end.facing : 1) });
        gsap.set(arm, { attr: swing(party ? 20 : ARM.rest) });
        gsap.set(jumper, { attr: hop(0) });
        put(wet, { opacity: 1 });
        gsap.set(fans, { attr: hop(0) });

        // Celebra una sola vez, aunque cambie el ancho
        if (canAnimate && (phase === 'hit' || (party && !celebrated.current))) {
          celebrated.current = party;
          gsap.fromTo(
            [jumper, fans].flat(),
            { attr: hop(0) },
            { attr: hop(-18), duration: 0.22, repeat: party ? 9 : 3, yoyo: true, ease: 'power1.out', stagger: 0.08 }
          );
        }

        return;
      }

      const timeline = gsap.timeline();

      // Las vueltas antes de empezar
      put(wet, { opacity: 0 });
      timeline.to(facing, {
        keyframes: [-1, 1, -1, 1].map((turn) => ({ attr: face(turn), duration: SPIN_MS / 4000 }))
      });

      strikes.forEach((strike, i) => {
        const start = (SPIN_MS + STRIKE_MS * i) / 1000;
        const stance = track.stance(strike.slot);
        const pot = `[data-pot="${strike.slot}"]`;
        const hit = start + IMPACT;

        timeline.set(facing, { attr: face(stance.facing) }, start);
        timeline.to(kid, { attr: at(stance.x), duration: 0.26, ease: 'sine.inOut' }, start);
        timeline.to(jumper, { attr: hop(-10), duration: 0.13, repeat: 1, yoyo: true }, start);
        timeline.to(arm, { attr: swing(ARM.back), duration: 0.12 }, start + 0.22);
        timeline.to(arm, { attr: swing(ARM.hit), duration: 0.12, ease: 'power3.in' }, start + 0.34);
        timeline.to(arm, { attr: swing(ARM.rest), duration: 0.18 }, start + 0.5);

        // El golpe: la olla se parte y cae lo que guardaba
        timeline.set(q(`${pot} [data-whole]`), { opacity: 0 }, hit);
        timeline.set(q(`${pot} [data-broken], ${pot} [data-shards], ${pot} [data-spill]`), { opacity: 1 }, hit);

        q(`${pot} [data-shard]`).forEach((el) => {
          const side = Number(dataOf(el).shard);

          timeline.fromTo(
            el,
            { attr: move(0, 0), opacity: 1 },
            {
              attr: move(side * 46, 70 + Math.abs(side) * 20, side ? side * 120 : 60),
              opacity: 0,
              duration: 0.55,
              ease: 'power1.in',
              immediateRender: false
            },
            hit
          );
        });

        q(`${pot} [data-bit], ${pot} [data-drop]`).forEach((el, n) => {
          const { x, y, r = '0' } = dataOf(el);

          gsap.set(el, { attr: move(0, 0) });
          timeline.to(
            el,
            {
              attr: move(Number(x), Number(y), Number(r)),
              duration: 0.55,
              ease: strike.ok ? 'bounce.out' : 'power2.in'
            },
            hit + n * 0.02
          );
        });

        q(`${pot} [data-puff]`).forEach((el) => {
          const { x, y, s } = dataOf(el);

          timeline.fromTo(
            el,
            { attr: grow(0, 0, 0.3), opacity: 1 },
            { attr: grow(Number(x), Number(y), Number(s)), duration: 0.45, ease: 'power2.out', immediateRender: false },
            hit
          );
          timeline.to(el, { opacity: 0, duration: 0.35 }, hit + 0.55);
        });

        const puddle = q(`${pot} [data-puddle]`);

        if (puddle.length) {
          gsap.set(puddle, { opacity: 0 });
          timeline.to(puddle, { opacity: 1, duration: 0.25 }, hit + 0.3);
        }

        if (failed?.slot === strike.slot) timeline.to(wet, { opacity: 1, duration: 0.15 }, hit + 0.2);
      });
    },
    { scope: rootRef, dependencies: [phase, width, canAnimate] }
  );

  const places = Array.from({ length: pots }, (_, i) => track.x(i));

  return (
    <svg
      ref={rootRef}
      className={css.scene}
      data-narrow={narrow || undefined}
      viewBox={`0 0 ${width} ${HEIGHT}`}
      aria-hidden="true"
      focusable="false"
    >
      <Patio />
      {[
        { x: 30, shirt: '#3b82d6' },
        { x: width - 30, shirt: '#8e4ad1' }
      ].map(({ x, shirt }) => (
        <g key={shirt} transform={`translate(${x} ${GROUND - 24}) scale(0.8)`}>
          <g data-fan="" transform="translate(0 0)">
            <Fan shirt={shirt} />
          </g>
        </g>
      ))}
      <Rope places={places} width={width} y={POT_Y - 62 * track.scale} />

      {places.map((x, slot) => {
        const strike = strikes.find((item) => item.slot === slot);

        return (
          <Pot
            key={slot}
            slot={slot}
            x={x}
            scale={track.scale}
            picked={picked.includes(slot)}
            content={strike ? contentOf(strike) : null}
            onPick={aiming ? () => onPick(slot) : undefined}
            className={css.pot}
            swingClass={css.swing}
          />
        );
      })}

      {/* Las posiciones iniciales van en el marcado: no dependen de que la animación haya corrido */}
      <g data-kid="" transform={at(WIDTHS.wide / 2).transform}>
        <ellipse cy="2" rx="30" ry="6" fill="#2f1708" opacity="0.22" />
        <g data-hop="" transform="translate(0 0)">
          <g data-face="" transform="scale(1 1)">
            <Kid blind={!party} soaked={soaked} />
          </g>
        </g>
      </g>
    </svg>
  );
};
