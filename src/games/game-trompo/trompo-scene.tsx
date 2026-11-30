import { useLayoutEffect, useRef, useState } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { cordFor, KID, SPOTS, stageFor } from './lib/geometry';
import { Barrio, Coils, Kid, Top } from './trompo-pieces';

import type { Phase, Turn } from './types/types';

import css from './game-trompo.module.css';

/** Arriba queda cielo para el cartel; en angosto se recortan los lados. */
const VIEW = { wide: '0 0 600 400', narrow: '55 12 490 388' };

/** Con menos giro que este el trompo cabecea. */
const WOBBLY = 40;

interface Props {
  phase: Phase;
  play: Turn | null;
  spin: number;
}

/** El patio del barrio: quien juega, la pita y el trompo. */
export const TrompoScene: React.FC<Props> = ({ phase, play, spin }) => {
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

  const last = phase === 'dance' ? play?.done.at(-1) : undefined;
  const { place, pose } = stageFor(phase, last, !!play?.full);
  const spot = SPOTS[place];
  const spinning = phase === 'throw' || phase === 'dance' || phase === 'done';
  const grounded = place === 'troya' || place === 'lying' || place === 'tangled';

  let banner: { kind: 'good' | 'count' | 'oops'; text: string } | null = null;

  if (phase === 'wrong') banner = { kind: 'oops', text: t.wrong.banner };
  else if (phase === 'dance' && last) banner = { kind: 'good', text: t.shouts[last] };
  else if ((phase === 'throw' || phase === 'dance') && play) {
    banner = { kind: play.kind === 'clean' ? 'good' : 'count', text: t.throws[play.kind] };
  } else if (phase === 'result' && play) {
    banner = play.full ? { kind: 'good', text: t.result.full } : { kind: 'count', text: t.result.end };
  }

  return (
    <div ref={stageRef} className={css.stage} data-scene="" data-narrow={narrow || undefined}>
      <svg className={css.street} viewBox={narrow ? VIEW.narrow : VIEW.wide} aria-hidden="true" focusable="false">
        <Barrio />

        <ellipse cx={KID.x} cy={KID.y} rx="40" ry="8" fill="#000000" opacity="0.18" />
        <g transform={`translate(${KID.x} ${KID.y})`}>
          <Kid pose={pose} />
        </g>

        {last === 'walk' && <ellipse className={css.trail} cx="385" cy="339" rx="92" ry="16" />}

        <path className={css.cord} data-cord="" d={cordFor(phase, pose)} />

        <ellipse
          className={css.shadow}
          rx="26"
          ry="6"
          opacity={grounded ? 0.22 : 0}
          style={{ transform: `translate(${spot.x}px, 350px)` }}
        />

        {/* El trompo: una capa lo lleva de lado y otra de alto, para que el vuelo haga arco */}
        <g
          className={css.across}
          data-top={place}
          data-arc={spinning || undefined}
          style={{ transform: `translate(${spot.x}px, 0px)` }}
        >
          <g className={css.height} style={{ transform: `translate(0px, ${spot.y}px)` }}>
            <g className={css.act} data-act={last}>
              <g className={css.pose} style={{ transform: `rotate(${spot.tilt}deg) scale(${spot.scale})` }}>
                {/* Cada truco vuelve a darle vueltas a los brillos */}
                <g
                  key={play?.done.length ?? 0}
                  className={css.dancer}
                  data-spin={spinning || undefined}
                  data-wobble={(phase === 'dance' && spin < WOBBLY) || undefined}
                >
                  <Top />
                  {phase === 'aim' && <Coils />}
                </g>
              </g>
            </g>
          </g>
        </g>

        {last === 'sleep' && (
          <g className={css.zzz}>
            <text x="418" y="266">
              z
            </text>
            <text x="436" y="240">
              Z
            </text>
            <text x="458" y="210">
              Z
            </text>
          </g>
        )}
      </svg>

      {banner && (
        <p key={banner.text} className={css.banner} data-outcome={banner.kind} aria-hidden="true">
          {banner.text}
        </p>
      )}
    </div>
  );
};
