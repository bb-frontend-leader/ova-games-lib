import { useId, useRef } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { LiquidDefs } from './lab-art';
import { LabIcon } from './lab-icons';
import { i18n } from './lib/constant';
import { CAPACITY, levelOf } from './lib/lab';
import { AXIS, DOSE_COLOR, FLASK_PATH, GLASS, INK, liquid, OUTCOME_COLOR, VIEW, yOf } from './lib/shapes';

import type { Flask, Journey, Phase, Poured, Reaction } from './types/types';

import css from './game-laboratorio.module.css';

/** Burbujas que suben del líquido: posiciones fijas dentro del matraz. */
const BUBBLES = [
  { x: 120, r: 4 },
  { x: 142, r: 6 },
  { x: 160, r: 4 },
  { x: 178, r: 7 },
  { x: 198, r: 5 },
  { x: 150, r: 3 },
  { x: 188, r: 3 }
];

/** La espuma que rebosa por la boca del matraz. */
const FOAM = [
  { x: 142, y: 30, r: 13 },
  { x: 160, y: 20, r: 17 },
  { x: 178, y: 30, r: 13 },
  { x: 150, y: 8, r: 10 },
  { x: 171, y: 6, r: 11 }
];

const TICKS = Array.from({ length: CAPACITY / 5 + 1 }, (_, i) => i * 5);

interface Props {
  phase: Phase;
  journey: Journey;
  flask: Flask;
  poured: Poured | null;
  reaction: Reaction | null;
}

/** El escenario: el matraz sobre la mesa, la pipeta que vierte y la reacción del líquido. */
export const LabBench: React.FC<Props> = ({ phase, journey, flask, poured, reaction }) => {
  const lang = useLang();
  const t = i18n[lang];
  const uid = useId();
  const canAnimate = useCanAnimate();
  const stageRef = useRef<HTMLDivElement>(null);
  const seen = useRef('');

  const level = levelOf(flask.pours);
  const markY = yOf(flask.target);
  const top = yOf(level);
  const outcome = reaction?.outcome;

  // Cada vertido se anima una sola vez, aunque el componente se vuelva a dibujar
  const key = phase === 'mix' && poured ? `${journey.experiment}-${flask.pours.length}` : '';

  useGSAP(
    () => {
      const root = stageRef.current;

      if (!key || !poured || !root || seen.current === key) return;

      seen.current = key;

      if (!canAnimate) return;

      const all = (selector: string) => root.querySelectorAll<SVGElement>(selector);
      const layer = all(`[data-layer="${flask.pours.length - 1}"] rect`);
      const from = yOf(poured.from);
      const to = yOf(poured.to);
      const tl = gsap.timeline();

      tl.set(layer, { attr: { y: from, height: 0 } })
        .set(all('[data-stream]'), { attr: { y2: from } })
        .fromTo(all('[data-pipette]'), { autoAlpha: 1, y: -120 }, { y: 0, duration: 0.45, ease: 'power2.out' })
        .set(all('[data-stream]'), { autoAlpha: 1 })
        .addLabel('pour')
        .to(layer, { attr: { y: to, height: from - to }, duration: 0.9, ease: 'power1.inOut' }, 'pour')
        .to(all('[data-stream]'), { attr: { y2: to }, duration: 0.9, ease: 'power1.inOut' }, 'pour')
        .fromTo(
          all('[data-pipette-fill]'),
          { scaleY: 1, transformOrigin: '50% 100%' },
          { scaleY: 0, duration: 0.9, ease: 'power1.inOut' },
          'pour'
        )
        .set(all('[data-stream]'), { autoAlpha: 0 })
        .to(all('[data-pipette]'), { y: -120, duration: 0.35, ease: 'power2.in' })
        .set(all('[data-pipette]'), { autoAlpha: 0 });

      if (!reaction) return;

      tl.addLabel('react', '+=0.1')
        .fromTo(all('[data-merge]'), { opacity: 0 }, { opacity: 0.82, duration: 0.7, ease: 'sine.inOut' }, 'react')
        .fromTo(
          all('[data-flash]'),
          { opacity: 0 },
          { opacity: 0.85, duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut' },
          'react'
        )
        .fromTo(
          all('[data-bubble]'),
          { opacity: 1, y: 0 },
          { opacity: 0, y: -80, duration: 1.1, stagger: 0.09, ease: 'power1.out' },
          'react'
        );

      if (reaction.outcome === 'over') {
        tl.fromTo(
          all('[data-foam] circle'),
          { scale: 0, opacity: 1, transformOrigin: '50% 100%' },
          { scale: 1, duration: 0.5, stagger: 0.06, ease: 'back.out(2)' },
          'react'
        ).fromTo(
          all('[data-flask]'),
          { x: -3 },
          { x: 3, duration: 0.06, repeat: 5, yoyo: true, ease: 'none' },
          'react'
        );
      }

      if (reaction.outcome === 'exact') {
        tl.fromTo(
          all('[data-flask]'),
          { scale: 1, transformOrigin: `${AXIS}px 226px` },
          { scale: 1.04, duration: 0.25, yoyo: true, repeat: 1, ease: 'power1.inOut' },
          'react'
        );
      }
    },
    { scope: stageRef, dependencies: [key, canAnimate] }
  );

  const banner = () => {
    if (phase === 'done') return { icon: 'check' as const, text: t.summary.kicker, tone: 'good' };
    if (phase === 'wrong') return { icon: 'warn' as const, text: t.scene.wrong, tone: 'bad' };
    if (phase === 'pour') return { icon: 'flask' as const, text: t.scene.choose, tone: undefined };

    if (phase === 'mix' && poured) {
      if (reaction) {
        const text =
          reaction.outcome === 'exact'
            ? t.scene.exact
            : reaction.outcome === 'over'
              ? t.scene.over
              : `${t.scene.short} ${reaction.gap} mL`;

        return {
          icon: reaction.outcome === 'exact' ? ('check' as const) : ('warn' as const),
          text,
          tone: reaction.outcome === 'exact' ? 'good' : 'bad'
        };
      }

      return { icon: 'drop' as const, text: t.report.title(poured.dose), tone: undefined };
    }

    return { icon: 'flask' as const, text: t.scene.idle, tone: undefined };
  };

  const { icon, text, tone } = banner();
  const dose = poured?.dose ?? 10;
  const pipette = liquid(uid, dose);

  return (
    <div ref={stageRef} className={css.stage} data-stage="" data-phase={phase}>
      <p className={css.alert} data-tone={tone}>
        <LabIcon name={icon} className={css['alert-icon']} />
        <strong>{text}</strong>
      </p>

      <div className={css.frame}>
        <div className={css.scene}>
          <svg
            className={css.bench}
            viewBox={`0 ${VIEW.top} ${VIEW.width} ${VIEW.height}`}
            role="img"
            aria-label={t.scene.label(level, flask.target)}
            focusable="false"
          >
            <defs>
              <LiquidDefs uid={uid} />
              <clipPath id={`${uid}-in`}>
                <path d={FLASK_PATH} />
              </clipPath>
              <radialGradient id={`${uid}-uv`} cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#8b5cf6" stopOpacity=".7" />
                <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
              </radialGradient>
              <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1d1046" />
                <stop offset="1" stopColor="#120a2e" />
              </linearGradient>
            </defs>

            <rect y={VIEW.top} width={VIEW.width} height={VIEW.height} fill={`url(#${uid}-wall)`} />
            <ellipse cx={AXIS} cy="150" rx="130" ry="110" fill={`url(#${uid}-uv)`} data-glow="" />
            <ellipse
              cx={AXIS}
              cy="150"
              rx="96"
              ry="82"
              fill={reaction ? OUTCOME_COLOR[reaction.outcome] : 'none'}
              opacity="0"
              data-flash=""
            />

            {/* La regla: una marca cada 5 mL y una larga cada 10 */}
            <g stroke="#bda9ff" strokeWidth="2" strokeLinecap="round">
              {TICKS.map((ml) => (
                <line key={ml} x1={ml % 10 ? 52 : 44} x2="62" y1={yOf(ml)} y2={yOf(ml)} />
              ))}
            </g>

            {/* La marca de meta */}
            <line
              x1="40"
              x2="252"
              y1={markY}
              y2={markY}
              stroke="#fbbf24"
              strokeWidth="3"
              strokeDasharray="9 6"
              strokeLinecap="round"
            />
            <path d={`M252 ${markY - 9}L268 ${markY}L252 ${markY + 9}Z`} fill="#fbbf24" />

            <rect y="226" width={VIEW.width} height="34" fill="#0a041c" />
            <rect y="226" width={VIEW.width} height="4" fill="#6d4fd0" />
            <ellipse cx={AXIS} cy="232" rx="92" ry="6" fill="#000000" opacity=".5" />

            <g data-flask="">
              <path d={FLASK_PATH} fill="#ffffff" fillOpacity=".07" />

              <g clipPath={`url(#${uid}-in)`}>
                {flask.pours.map((ml, i) => {
                  const below = levelOf(flask.pours.slice(0, i));
                  const y = yOf(below + ml);
                  const height = yOf(below) - y;
                  const { fill, pattern } = liquid(uid, ml);

                  return (
                    <g key={`${i}-${ml}`} data-layer={i}>
                      <rect x="60" y={y} width="200" height={height} fill={fill} />
                      <rect x="60" y={y} width="200" height={height} fill={pattern} />
                    </g>
                  );
                })}

                {level > 0 && <rect x="60" y={top} width="200" height="3" fill="#ffffff" opacity=".55" />}

                <rect
                  x="60"
                  y={top}
                  width="200"
                  height={226 - top}
                  fill={outcome ? OUTCOME_COLOR[outcome] : 'none'}
                  opacity={outcome ? 0.82 : 0}
                  data-merge=""
                />

                {BUBBLES.map(({ x, r }, i) => (
                  <circle key={x} cx={x} cy={214 - (i % 3) * 8} r={r} fill="#ffffff" opacity="0" data-bubble="" />
                ))}
              </g>

              <path d={FLASK_PATH} fill="none" stroke={GLASS} strokeWidth="5" strokeLinejoin="round" />
              <path
                d="M146 42V88M96 206L120 160"
                stroke="#ffffff"
                strokeOpacity=".4"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path d="M130 36H190" stroke={GLASS} strokeWidth="7" strokeLinecap="round" />

              <g data-foam="" opacity={outcome === 'over' ? 1 : 0}>
                {FOAM.map(({ x, y, r }) => (
                  <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff7ed" stroke="#fb923c" strokeWidth="3" />
                ))}
              </g>
            </g>

            {/* La pipeta: baja hasta la boca del matraz, vierte y sube */}
            <line
              x1={AXIS}
              x2={AXIS}
              y1="34"
              y2={yOf(poured?.from ?? 0)}
              stroke={DOSE_COLOR[dose]}
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0"
              data-stream=""
            />
            <g transform={`translate(${AXIS} 0)`}>
              <g data-pipette="" style={{ visibility: 'hidden' }}>
                <path
                  d="M-10 -20H10V18L4 34H-4L-10 18Z"
                  fill="#ffffff"
                  fillOpacity=".14"
                  stroke={GLASS}
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <g data-pipette-fill="">
                  <rect x="-7" y="-16" width="14" height="32" fill={pipette.fill} />
                  <rect x="-7" y="-16" width="14" height="32" fill={pipette.pattern} />
                </g>
                <circle cy="-28" r="13" fill="#7c3aed" stroke={INK} strokeWidth="3" />
              </g>
            </g>
          </svg>

          <p className={css.mark} style={{ top: `${((markY - VIEW.top) / VIEW.height) * 100}%` }} aria-hidden="true">
            <span>{t.desk.target}</span>
            <strong>{flask.target} mL</strong>
          </p>
        </div>
      </div>
    </div>
  );
};
