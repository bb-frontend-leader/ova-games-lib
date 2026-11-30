import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { CarnavalFloat } from './carnaval-float';
import { Dancer, Painter, Street } from './carnaval-pieces';
import { COLORS, i18n } from './lib/constant';
import { BRUSH, painterX, REST_X } from './lib/geometry';
import { canPaint, PARTS } from './lib/parade';

import type { ColorId, Paint, PartId, Phase, Stroke } from './types/types';

import css from './game-carnaval.module.css';

/** Arriba queda cielo para el cartel; en angosto se recortan los lados. */
const VIEW = { wide: '0 -48 600 410', narrow: '40 -64 520 428' };

interface Props {
  phase: Phase;
  paint: Paint;
  /** El brochazo en curso o el último. */
  stroke: Stroke | null;
  turnStrokes: Stroke[];
  /** Color elegido. */
  color: ColorId;
  onPick: (part: PartId) => void;
}

/** La calle con la carroza y el pintor; al final, el desfile. */
export const CarnavalScene: React.FC<Props> = ({ phase, paint, stroke, turnStrokes, color, onPick }) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const [narrow, setNarrow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const brushing = phase === 'brush' && stroke;
  const parading = phase === 'parade' || phase === 'done';
  const target = brushing ? BRUSH[stroke.part].at : undefined;
  // El pintor se queda junto a lo último que pintó
  const x = !parading && phase !== 'wrong' && stroke ? painterX(stroke.part) : REST_X;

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

  // La pintura avanza desde la brocha
  useGSAP(
    () => {
      if (phase !== 'brush' || !canAnimate) return;

      gsap.from('[data-wipe]', { attr: { r: 0 }, duration: 0.85, delay: 0.3, ease: 'power1.inOut' });
      gsap.from('[data-pole]', { opacity: 0, duration: 0.2, delay: 0.15 });
      gsap.fromTo('[data-bristles]', { y: -7 }, { y: 7, duration: 0.14, delay: 0.3, repeat: 5, yoyo: true });
    },
    { scope: stageRef, dependencies: [phase, stroke, canAnimate] }
  );

  const applause = turnStrokes.some(({ wished }) => wished);
  const shine = turnStrokes.some(({ golden }) => golden);
  const banner =
    phase === 'wrong'
      ? { kind: 'spill', text: t.wrong.banner }
      : phase === 'result'
        ? {
            kind: applause || shine ? 'good' : 'plain',
            text: applause ? t.result.applause : shine ? t.result.golden : t.result.plain
          }
        : parading
          ? { kind: 'good', text: t.done }
          : null;

  return (
    <div ref={stageRef} className={css.stage} data-scene="" data-narrow={narrow || undefined}>
      <svg
        className={css.street}
        viewBox={narrow ? VIEW.narrow : VIEW.wide}
        data-parade={parading || undefined}
        aria-hidden="true"
        focusable="false"
      >
        <Street />
        <g data-float="">
          <CarnavalFloat
            paint={paint}
            wiping={brushing ? { part: stroke.part, before: stroke.before } : undefined}
            open={phase === 'paint' ? PARTS.filter((part) => canPaint(paint, part)) : undefined}
            onPick={onPick}
          />
        </g>
        <g pointerEvents="none">
          <Painter
            color={COLORS[brushing ? stroke.color : color]}
            x={x}
            to={target}
            spill={phase === 'wrong'}
            happy={phase === 'result' || parading}
          />
          {parading && (
            <>
              <Dancer x={150} colors={['pink', 'yellow']} scale={0.8} />
              <Dancer x={250} colors={['teal', 'orange']} scale={0.66} />
              <Dancer x={356} colors={['green', 'purple']} scale={0.66} />
              <Dancer x={512} colors={['red', 'blue']} scale={0.9} />
            </>
          )}
        </g>
      </svg>

      {banner && (
        <p className={css.banner} data-outcome={banner.kind} aria-hidden="true">
          {banner.text}
        </p>
      )}
    </div>
  );
};
