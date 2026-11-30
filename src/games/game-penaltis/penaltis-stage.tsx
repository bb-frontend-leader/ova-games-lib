import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';

import { i18n } from './lib/constant';
import {
  BALL_SPOT,
  ballAt,
  ballPath,
  diveOf,
  HEIGHT,
  KEEPER_IDLE,
  KEEPER_LEAN,
  KICKER,
  VIEW,
  ZONE_RECTS,
  ZONES
} from './lib/scene';
import { PenaltisBackdrop } from './penaltis-backdrop';
import { Ball, Keeper, Kicker } from './penaltis-players';

import type { Column, Phase, Shot, Zone } from './types/types';

import css from './game-penaltis.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

/** A qué zona lleva cada flecha. */
const ARROWS: Record<string, Partial<Record<Zone, Zone>>> = {
  ArrowLeft: { hr: 'c', c: 'hl', lr: 'c', hl: 'hl', ll: 'll' },
  ArrowRight: { hl: 'c', c: 'hr', ll: 'c', hr: 'hr', lr: 'lr' },
  ArrowUp: { ll: 'hl', lr: 'hr', hl: 'hl', hr: 'hr', c: 'c' },
  ArrowDown: { hl: 'll', hr: 'lr', ll: 'll', lr: 'lr', c: 'c' }
};

interface Props {
  phase: Phase;
  shot: Shot | null;
  lean: Column;
  golden: boolean;
  onZone: (zone: Zone) => void;
  /** El botón del centro: ahí llega el foco al cobrar. */
  zoneRef: React.Ref<HTMLButtonElement>;
}

/** La cancha vista desde el punto de penalti, con las zonas del arco como botones cuando toca cobrar. */
export const PenaltisStage: React.FC<Props> = ({ phase, shot, lean, golden, onZone, zoneRef }) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const [narrow, setNarrow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const keeperRef = useRef<SVGGElement>(null);
  const kickerRef = useRef<SVGGElement>(null);
  const ballRef = useRef<SVGGElement>(null);
  const rippleRef = useRef<SVGCircleElement>(null);
  /** El último disparo que ya se mostró completo: no se repite. */
  const played = useRef(0);

  const view = narrow ? VIEW.narrow : VIEW.wide;
  const aiming = phase === 'aim' || phase === 'shot';

  useLayoutEffect(() => {
    const stage = stageRef.current;

    if (!stage) return;

    // Una sección oculta mide cero
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width) setNarrow(contentRect.width < 460);
    });

    observer.observe(stage);

    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const keeper = keeperRef.current;
    const kicker = kickerRef.current;
    const ball = ballRef.current;
    const ripple = rippleRef.current;

    if (!keeper || !kicker || !ball || !ripple) return;

    /** Antes del disparo: el balón en el punto y el arquero esperando (o avisando para dónde va). */
    const rest = () => {
      const leaning = phase === 'aim' || phase === 'shot';

      keeper.setAttribute('transform', leaning ? KEEPER_LEAN[lean] : KEEPER_IDLE);
      keeper.setAttribute('data-arms', leaning && lean === 'center' ? 'wide' : 'ready');
      kicker.setAttribute('transform', KICKER.idle);
      kicker.setAttribute('data-pose', 'idle');
      ball.setAttribute('transform', BALL_SPOT);
      ripple.setAttribute('opacity', '0');
    };

    rest();

    if (!shot) return;

    const dive = diveOf(shot);
    const { hit, end } = ballPath(shot);
    const mood = shot.outcome === 'goal' ? 'cheer' : 'sad';
    const playing = (phase === 'shot' || phase === 'wrong') && canAnimate && played.current !== shot.id;

    if (!playing) {
      played.current = shot.id;
      keeper.setAttribute('transform', dive.transform);
      keeper.setAttribute('data-arms', dive.arms);
      kicker.setAttribute('transform', KICKER.contact);
      kicker.setAttribute('data-pose', mood);
      ball.setAttribute('transform', ballAt(end.x, end.y));
      return;
    }

    const timeline = gsap
      .timeline({
        onComplete: () => {
          played.current = shot.id;
        }
      })
      .to(kicker, { attr: { transform: KICKER.contact }, duration: 0.42, ease: 'power1.in' }, 0)
      .set(kicker, { attr: { 'data-pose': 'kick' } }, 0.42)
      .to(ball, { attr: { transform: ballAt(hit.x, hit.y) }, duration: 0.45, ease: 'power1.out' }, 0.45)
      .set(keeper, { attr: { 'data-arms': dive.arms } }, 0.46)
      .to(keeper, { attr: { transform: dive.transform }, duration: 0.42, ease: 'power2.out' }, 0.47)
      .to(ball, { attr: { transform: ballAt(end.x, end.y) }, duration: 0.3, ease: 'power1.in' }, 0.92)
      .set(kicker, { attr: { 'data-pose': mood } }, 0.98);

    if (shot.outcome === 'goal') {
      // La red se sacude
      timeline.fromTo(
        ripple,
        { attr: { cx: hit.x, cy: hit.y, r: 8, opacity: 0.9 } },
        { attr: { r: 52, opacity: 0 }, duration: 0.35, ease: 'power1.out', immediateRender: false },
        0.9
      );
    }

    return () => void timeline.kill();
  }, [shot, phase, lean, canAnimate]);

  /** Las flechas pasan de una zona a otra. */
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const from = (event.target as HTMLElement).dataset.zone as Zone | undefined;
    const to = from && ARROWS[event.key]?.[from];

    if (!to) return;

    event.preventDefault();
    event.currentTarget.querySelector<HTMLButtonElement>(`[data-zone="${to}"]`)?.focus();
  };

  return (
    <div ref={stageRef} className={css.stage} data-scene="" data-narrow={narrow || undefined}>
      <svg className={css.pitch} viewBox={`${view.x} 0 ${view.width} ${HEIGHT}`} aria-hidden="true" focusable="false">
        <PenaltisBackdrop />
        <circle ref={rippleRef} fill="none" stroke="#ffffff" strokeWidth="4" opacity="0" />
        <Keeper groupRef={keeperRef} />
        <g data-golden={golden || undefined}>
          <Ball groupRef={ballRef} transform={BALL_SPOT} />
        </g>
        <Kicker groupRef={kickerRef} />
      </svg>

      {aiming && (
        <div className={css.zones} role="group" aria-label={t.zones} onKeyDown={onKeyDown}>
          {ZONES.map((zone, i) => {
            const { x, y, width, height } = ZONE_RECTS[zone];
            const open = phase === 'aim';

            return (
              <button
                key={zone}
                ref={zone === 'c' ? zoneRef : undefined}
                type="button"
                className={css.zone}
                data-zone={zone}
                data-picked={shot?.zone === zone || undefined}
                aria-label={t.zone[zone]}
                aria-keyshortcuts={`${i + 1}`}
                aria-disabled={!open || undefined}
                style={{
                  left: `${((x - view.x) / view.width) * 100}%`,
                  top: `${(y / HEIGHT) * 100}%`,
                  width: `${(width / view.width) * 100}%`,
                  height: `${(height / HEIGHT) * 100}%`
                }}
                onClick={open ? () => onZone(zone) : undefined}
                onKeyDown={noRepeat}
              >
                <span className={css['zone-label']}>
                  <b aria-hidden="true">{i + 1}</b> {t.zoneShort[zone]}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {phase === 'result' && shot && (
        <p className={css.banner} data-outcome={shot.outcome} aria-hidden="true">
          {t.banner[shot.outcome]}
        </p>
      )}
    </div>
  );
};
