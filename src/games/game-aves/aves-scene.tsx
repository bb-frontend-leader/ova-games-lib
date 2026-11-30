import { useLayoutEffect, useRef, useState } from 'react';

import { useLang } from '@/hooks';

import { AvesIcon } from './aves-icons';
import { Bird, Branch, Decoy, Flock, Forest, Leaves } from './aves-pieces';
import { blurFor, levelOf, offOf, stampOf } from './lib/birds';
import { i18n } from './lib/constant';
import { boxStyle, SCENES, SUBJECT, viewBox } from './lib/geometry';

import type { Lens, Phase, Shot, Spot } from './types/types';

import css from './game-aves.module.css';

/** Una tecla sostenida no elige el siguiente escondite. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

/** Lo que hay en un escondite, entero. */
const Subject = ({ spot }: { spot: Spot }) => (
  <>
    <Branch />
    {spot.kind === 'bird' ? <Bird id={spot.id} /> : <Decoy id={spot.id} />}
  </>
);

interface Props {
  phase: Phase;
  turn: number;
  spots: Spot[];
  guide: number | null;
  pick: number | null;
  lens: Lens | null;
  shot: Shot | null;
  /** El escondite que recibe el foco al empezar a buscar. */
  spotRef: React.Ref<HTMLButtonElement>;
  onAim: (spot: number) => void;
}

/** La selva con sus escondites; al elegir uno, la mira de la cámara, y al disparar, la foto. */
export const AvesScene: React.FC<Props> = ({ phase, turn, spots, guide, pick, lens, shot, spotRef, onAim }) => {
  const lang = useLang();
  const t = i18n[lang];
  const [narrow, setNarrow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    // Se mide el marco, no la escena: en pantallas bajas la escena se achica sin que haga falta recortarla
    const frame = stageRef.current?.parentElement;

    if (!frame) return;

    // Una sección oculta mide cero
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width) setNarrow(contentRect.width < 460);
    });

    observer.observe(frame);

    return () => observer.disconnect();
  }, []);

  const scene = SCENES[narrow ? 'narrow' : 'wide'];
  const aimed = pick === null ? null : spots[pick];
  const off = lens ? offOf(lens) : 0;

  return (
    <div ref={stageRef} className={css.stage} data-scene="" data-narrow={narrow || undefined}>
      <svg className={css.forest} viewBox={viewBox(scene)} aria-hidden="true" focusable="false">
        <Forest />
        {scene.spots.map(({ x, y }, i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${scene.scale})`}>
            {spots[i] ? (
              <g key={`peek-${turn}`} className={css.peek} style={{ '--i': i } as React.CSSProperties}>
                <Subject spot={spots[i]} />
                <Leaves side={spots[i].side} />
              </g>
            ) : (
              <g className={css.bush}>
                <Leaves />
              </g>
            )}
          </g>
        ))}
        {phase === 'wrong' && (
          <g key={`flock-${turn}`} className={css.flock}>
            <Flock />
          </g>
        )}
      </svg>

      {phase === 'search' && (
        <div className={css.spots} role="group" aria-label={t.search.group}>
          {spots.map((spot, i) => {
            const look = spot.kind === 'bird' ? t.birds[spot.id].look[spot.side] : t.decoys[spot.id].look;
            const pointed = guide === i;

            return (
              <button
                key={`${turn}-${i}`}
                ref={i === (guide ?? 0) ? spotRef : undefined}
                type="button"
                className={css.spot}
                style={boxStyle(scene, scene.spots[i])}
                data-spot={i + 1}
                data-guide={pointed || undefined}
                aria-label={`${t.search.spot(i + 1, look)}${pointed ? `, ${t.search.pointed}` : ''}`}
                aria-keyshortcuts={String(i + 1)}
                onClick={() => onAim(i)}
                onKeyDown={noRepeat}
              >
                <span className={css['spot-number']} aria-hidden="true">
                  {i + 1}
                </span>
                {pointed && (
                  <span className={css['spot-guide']} aria-hidden="true">
                    <AvesIcon name="guide" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {phase === 'focus' && aimed && lens && (
        <div className={css.finder} data-finder="" data-level={levelOf(off)} aria-hidden="true">
          <svg
            className={css.subject}
            viewBox={SUBJECT}
            style={{ filter: `blur(${blurFor(off)}px)` }}
            focusable="false"
          >
            <Subject spot={aimed} />
            <Leaves side={aimed.side} />
          </svg>
          <svg className={css.corners} viewBox="0 0 600 400" preserveAspectRatio="none" focusable="false">
            <path d="M24 74V24h50M526 24h50v50M576 326v50h-50M74 376H24v-50" />
          </svg>
          <p className={css.level}>
            <AvesIcon name={levelOf(off) === 3 ? 'check' : 'focus'} />
            {t.focus.levels[levelOf(off)]}
          </p>
        </div>
      )}

      {(phase === 'result' || phase === 'done') && aimed && shot && (
        <div className={css.finder} data-photo="" aria-hidden="true">
          <div className={css.photo} data-quality={shot.quality}>
            <svg
              viewBox={SUBJECT}
              style={{ filter: shot.quality === 'sharp' ? undefined : `blur(${blurFor(shot.off) / 2}px)` }}
              focusable="false"
            >
              <Subject spot={aimed} />
            </svg>
            <p>{aimed.kind === 'bird' ? t.birds[aimed.id].name : t.decoys[aimed.id].name}</p>
          </div>
          <p className={css.stamp} data-stamp={stampOf(aimed, shot)}>
            {t.result.stamps[stampOf(aimed, shot)]}
          </p>
          <span key={`flash-${turn}`} className={css.flash} />
        </div>
      )}

      {phase === 'wrong' && (
        <p className={css.banner} aria-hidden="true">
          {t.wrong.banner}
        </p>
      )}
    </div>
  );
};
