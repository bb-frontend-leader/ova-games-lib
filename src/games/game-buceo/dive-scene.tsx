import { useCallback, useId, useRef } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { Boat, Creature, Diver, Dolphin } from './dive-pieces';
import { Ledges, Seabed } from './dive-reef';
import { i18n } from './lib/constant';
import { BOTTOM, DEPTHS, wayOf } from './lib/dive';

import type { Move, Phase, Point, Sighting, Water } from './types/types';

import css from './game-buceo.module.css';

const VIEW = { width: 480, height: 420 };
/** Cielo de más sobre el dibujo: ahí va el aviso, sin tapar el bote. */
const SKY = 34;
/** La superficie del mar. */
const SEA = 70;
/** Dónde está anclado el bote y por dónde entra el buzo al agua. */
const MOORING = 250;
const ENTRY: Point = { x: 300, y: SEA + 4 };
/** Dónde se detiene el buzo en cada nivel (el 0 es el bote) y dónde aparece lo que ve. */
const SPOTS: Point[] = [
  ENTRY,
  { x: 165, y: 128 },
  { x: 315, y: 190 },
  { x: 165, y: 252 },
  { x: 315, y: 314 },
  { x: 180, y: 376 }
];
const FINDS: Point[] = [
  ENTRY,
  { x: 300, y: 128 },
  { x: 168, y: 190 },
  { x: 300, y: 252 },
  { x: 168, y: 314 },
  { x: 322, y: 376 }
];
const LEVELS = Array.from({ length: BOTTOM }, (_, i) => i + 1);
/** Hacia dónde mira el buzo en un nivel: hacia lo que hay allí. */
const facing = (level: number) => (FINDS[level].x < SPOTS[level].x ? -1 : 1);

/** Un punto de la curva entre dos puntos, con la barriga hacia un lado; y su pendiente. */
const curve = (a: Point, b: Point, u: number) => {
  const c = { x: (a.x + b.x) / 2 + (b.y - a.y) * 0.35, y: (a.y + b.y) / 2 };
  const at = (from: number, mid: number, to: number) => (1 - u) ** 2 * from + 2 * (1 - u) * u * mid + u ** 2 * to;
  const slope = (from: number, mid: number, to: number) => 2 * (1 - u) * (mid - from) + 2 * u * (to - mid);

  return { x: at(a.x, c.x, b.x), y: at(a.y, c.y, b.y), dx: slope(a.x, c.x, b.x), dy: slope(a.y, c.y, b.y) };
};

interface Props {
  phase: Phase;
  turn: number;
  /** Nivel donde está el buzo (al bajar, al que va; al subir, del que sale). */
  depth: number;
  air: number;
  water: Water;
  seen: Sighting[];
  rescue: boolean;
  outcome: 'safe' | 'low' | 'rescue' | null;
  onTap: (move: Move) => void;
  /** El buzo llegó al nivel siguiente. */
  onSunk: () => void;
  /** El buzo volvió al bote. */
  onRose: () => void;
  /** El bote llegó a la isla. */
  onSailed: () => void;
}

/** El mar visto de lado: el bote, el arrecife nivel por nivel, el buzo y lo que va encontrando. */
export const DiveScene: React.FC<Props> = ({
  phase,
  turn,
  depth,
  air,
  water,
  seen,
  rescue,
  outcome,
  onTap,
  onSunk,
  onRose,
  onSailed
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const id = useId();

  const sinking = phase === 'sink';
  const rising = phase === 'rise';
  const sailing = phase === 'sail' || phase === 'done';
  /** El buzo está en el agua (fuera del bote). */
  const wet = sinking || rising || (phase === 'choose' && depth > 0);

  const diverRef = useRef<SVGGElement>(null);
  const buddyRef = useRef<SVGGElement>(null);
  const boatRef = useRef<SVGGElement>(null);
  const dolphinRefs = useRef<(SVGGElement | null)[]>([]);
  const sunkRef = useRef(onSunk);
  sunkRef.current = onSunk;
  const roseRef = useRef(onRose);
  roseRef.current = onRose;
  const sailedRef = useRef(onSailed);
  sailedRef.current = onSailed;

  /** El buzo (y, en una emergencia, su pareja) solo se mueven aquí. */
  const place = useCallback((point: Point, side: number, tilt: number) => {
    diverRef.current?.setAttribute('transform', `translate(${point.x} ${point.y}) scale(${side} 1) rotate(${tilt})`);
    buddyRef.current?.setAttribute(
      'transform',
      `translate(${point.x - side * 46} ${point.y - 24}) scale(${side * 0.9} 0.9) rotate(${tilt})`
    );
  }, []);

  /** Pone al buzo en un punto de la curva, mirando hacia donde nada. */
  const swim = useCallback(
    (a: Point, b: Point, u: number) => {
      const { x, y, dx, dy } = curve(a, b, u);
      const side = dx < 0 ? -1 : 1;
      const tilt = (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI;

      place({ x, y }, side, Math.max(-60, Math.min(60, tilt)));
    },
    [place]
  );

  // Quieto: en su nivel, mirando lo que hay
  useGSAP(
    () => {
      if (phase === 'choose' && depth > 0) place(SPOTS[depth], facing(depth), 0);
    },
    { dependencies: [phase, depth] }
  );

  // Bajar un nivel
  useGSAP(
    () => {
      if (!sinking) return;

      const from = SPOTS[depth - 1];
      const to = SPOTS[depth];

      if (!canAnimate) {
        place(to, facing(depth), 0);
        sunkRef.current();
        return;
      }

      const work = { u: 0 };

      swim(from, to, 0);

      gsap
        .timeline()
        .to(work, { u: 1, duration: 0.95, ease: 'sine.inOut', onUpdate: () => swim(from, to, work.u) })
        .call(() => {
          place(to, facing(depth), 0);
          sunkRef.current();
        });
    },
    { dependencies: [sinking, depth, canAnimate], revertOnUpdate: true }
  );

  // Subir al bote, con una pausa cerca de los 5 m (salvo en una emergencia)
  useGSAP(
    () => {
      if (!rising) return;

      if (!canAnimate) {
        roseRef.current();
        return;
      }

      const stop = !rescue && depth > 1;
      const stops = stop ? [SPOTS[depth], SPOTS[1], ENTRY] : [SPOTS[depth], ENTRY];
      const line = gsap.timeline();

      swim(stops[0], stops[1], 0);
      // En una emergencia primero llega la pareja
      if (rescue) line.to({}, { duration: 0.7 });

      stops.slice(1).forEach((to, i) => {
        const from = stops[i];
        const work = { u: 0 };
        const levels = Math.abs(from.y - to.y) / 62;

        line.to(work, {
          u: 1,
          duration: Math.min(1.5, 0.35 + levels * 0.25),
          ease: 'sine.inOut',
          onUpdate: () => swim(from, to, work.u)
        });

        if (stop && i === 0) {
          line.call(() => place(SPOTS[1], facing(1), 0));
          line.to({}, { duration: 0.8 });
        }
      });

      line.call(() => roseRef.current(), undefined, '+=0.1');
    },
    { dependencies: [rising, canAnimate], revertOnUpdate: true }
  );

  // El bote vuelve a la isla, escoltado por delfines
  useGSAP(
    () => {
      const boat = boatRef.current;

      if (!sailing || !boat) return;

      const course = (u: number) =>
        boat.setAttribute('transform', `translate(${MOORING + 112 * u} ${SEA - 6 * u}) scale(${1 - 0.45 * u})`);
      /** Cada delfín salta describiendo un arco, uno detrás de otro. */
      const leap = (s: number) =>
        dolphinRefs.current.forEach((el, i) => {
          const u = s * 2 - i * 0.35;
          const hop = u - Math.floor(u);
          const out = u < 0 || u > 1.99;

          el?.setAttribute('visibility', out ? 'hidden' : 'visible');
          el?.setAttribute(
            'transform',
            `translate(${60 + i * 52 + u * 62} ${SEA + 18 - Math.sin(hop * Math.PI) * 46}) rotate(${(hop - 0.5) * 90})`
          );
        });

      if (phase === 'done' || !canAnimate) {
        course(1);
        leap(0.25);
        if (phase === 'sail') sailedRef.current();
        return;
      }

      const work = { u: 0, s: 0 };

      gsap
        .timeline()
        .to(work, { u: 1, duration: 2.8, ease: 'sine.inOut', onUpdate: () => course(work.u) })
        .to(work, { s: 1.2, duration: 2.8, ease: 'none', onUpdate: () => leap(work.s) }, 0)
        .call(() => sailedRef.current(), undefined, '+=0.2');
    },
    { dependencies: [phase, canAnimate], revertOnUpdate: true }
  );

  const description = () => {
    if (sailing) return t.scene.sail;

    const where = wet && depth ? t.scene.at(DEPTHS[depth]) : t.scene.boat;
    const list = seen.map(({ species, level }) => `${t.species[species]}, ${t.scene.depth(DEPTHS[level])}`);

    return [t.scene.intro, where, list.length ? t.scene.seen(list.join('; ')) : ''].join(' ');
  };

  const banner =
    phase === 'wrong'
      ? { text: t.scene.wrong, tone: 'bad' }
      : phase === 'right'
        ? { text: t.scene.ready, tone: 'good' }
        : phase === 'rise'
          ? rescue
            ? { text: t.scene.rescue, tone: 'bad' }
            : { text: depth > 1 ? t.scene.stop : t.scene.up, tone: 'plain' }
          : phase === 'choose' && depth > 0 && seen.length
            ? {
                text: water === 'current' ? t.scene.current : t.species[seen[seen.length - 1].species],
                tone: water === 'current' ? 'bad' : 'good'
              }
            : phase === 'back' && outcome
              ? { text: t.scene.back[outcome], tone: outcome === 'rescue' ? 'plain' : 'good' }
              : phase === 'sail'
                ? { text: t.scene.done, tone: 'good' }
                : null;

  const choosing = phase === 'choose';

  return (
    <div className={css.stage} data-scene="" data-phase={phase}>
      <p className="u-sr-only">{description()}</p>

      <svg
        className={css.view}
        viewBox={`0 ${-SKY} ${VIEW.width} ${VIEW.height + SKY}`}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6fbdf0" />
            <stop offset="1" stopColor="#dcf3ff" />
          </linearGradient>
          <linearGradient id={`${id}-sea`} x1="0" y1={SEA} x2="0" y2={VIEW.height} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#35c2d4" />
            <stop offset="0.45" stopColor="#13799f" />
            <stop offset="1" stopColor="#07304f" />
          </linearGradient>
        </defs>

        <rect x="-900" y="-700" width="2300" height={SEA + 700} fill={`url(#${id}-sky)`} />

        {/* Providencia a lo lejos, con su pico */}
        <path
          className={css.island}
          d="M318 70C340 56 356 55 370 44L388 22L402 40L412 34L430 50C448 56 466 58 488 70Z"
        />
        <path className={css['island-shade']} d="M388 22L402 40L396 70H372L382 46Z" />
        <path className={css.palm} d="M452 62V48M452 48l-9 3M452 48l9 4M452 48l-5-6M452 48l7-5" />
        <path className={css.cloud} d="M38 30a11 11 0 0 1 20-6a14 14 0 0 1 26 4a9 9 0 0 1 2 18H42a8 8 0 0 1-4-16Z" />

        <rect x="-900" y={SEA} width="2300" height="900" fill={`url(#${id}-sea)`} />
        <path className={css.rays} d="M70 70L20 330H64L108 70ZM208 70L196 300H236L240 70ZM392 70L440 340H486L420 70Z" />

        <Seabed />
        <Ledges />

        {/* Cada nivel con su profundidad */}
        {LEVELS.map((level) => (
          <g key={level}>
            <path className={css.line} d={`M64 ${SPOTS[level].y + 31}H416`} />
            <g transform={`translate(40 ${SPOTS[level].y})`}>
              <g className={css['depth-art']}>
                <rect x="-24" y="-12" width="48" height="24" rx="12" />
                <text y="5">{t.scene.depth(DEPTHS[level])}</text>
              </g>
            </g>
          </g>
        ))}

        <path
          className={css.surface}
          d={`M-900 ${SEA}${Array.from({ length: 56 }, () => 'q10-5 20 0t20 0').join('')}`}
        />

        {/* Lo que hay en cada nivel: se descubre al llegar */}
        {!sailing &&
          LEVELS.map((level) => {
            const found = seen.find((item) => item.level === level);
            const { x, y } = FINDS[level];

            return (
              <g key={level} transform={`translate(${x} ${y})`}>
                {found ? (
                  <g key={found.species} data-found={level}>
                    <g className={css.creature}>
                      {/* Cada especie mira hacia el buzo */}
                      <g transform={`scale(${x > SPOTS[level].x ? 1 : -1} 1)`}>
                        <Creature species={found.species} />
                      </g>
                    </g>
                    <circle className={css.flash} r="36" />
                  </g>
                ) : (
                  <g className={css.mystery} data-mystery={level}>
                    <circle r="15" />
                    <text y="7">?</text>
                  </g>
                )}
              </g>
            );
          })}

        {choosing && wayOf(depth, air, 'down') === 'open' && (
          <rect
            key={`down-${depth}`}
            className={css.target}
            data-target="down"
            x="62"
            y={SPOTS[depth + 1].y - 29}
            width="356"
            height="58"
            rx="16"
            onClick={() => onTap('down')}
          />
        )}

        <g
          ref={boatRef}
          data-boat=""
          transform={sailing ? undefined : `translate(${MOORING} ${SEA})`}
          visibility="visible"
        >
          <g className={css.rocking}>
            <Boat aboard={!wet} />
          </g>
        </g>

        {choosing && depth > 0 && (
          <rect
            className={css.target}
            data-target="up"
            x={MOORING - 66}
            y={SEA - 52}
            width="138"
            height="70"
            rx="16"
            onClick={() => onTap('up')}
          />
        )}

        {sailing &&
          [0, 1, 2].map((i) => (
            <g key={i} ref={(el) => void (dolphinRefs.current[i] = el)} data-dolphin={i}>
              <Dolphin />
            </g>
          ))}

        {wet && (
          <>
            {rising && rescue && (
              <g ref={buddyRef} data-buddy="">
                <Diver buddy />
              </g>
            )}
            <g ref={diverRef} data-diver="">
              <Diver />
              {/* Burbujas: suben desde la cabeza */}
              <g key={`${phase}-${depth}`} className={css.bubbles}>
                <circle cx="26" cy="-20" r="3" />
                <circle cx="32" cy="-30" r="4.500" />
                <circle cx="22" cy="-40" r="2.500" />
              </g>
            </g>
          </>
        )}

        {phase === 'wrong' && <rect className={css.storm} x="-900" y="-700" width="2300" height="1800" />}
      </svg>

      {banner && (
        <p key={`banner-${turn}-${phase}`} className={css.banner} data-tone={banner.tone} aria-hidden="true">
          {banner.text}
        </p>
      )}
    </div>
  );
};
