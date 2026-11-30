import { useLayoutEffect, useRef, useState } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { RIDERS, standings } from './lib/race';
import { roadAt } from './lib/road';
import { Cyclist, Scenery } from './vuelta-pieces';

import type { ByRider, Leg, MoveId, Phase, RiderId, Segment } from './types/types';

import css from './game-vuelta.module.css';

const VIEW = { wide: '0 0 600 300', narrow: '40 -40 530 340' };
/** Cada ciclista va por su carril, para que no se tapen; el de quien juega es el de adelante. */
const LANE: Record<RiderId, number> = { flecha: -12, puma: 2, gacela: 16, me: 32 };

/** Dónde se dibuja cada quien: en orden de carrera, más separados cuanta más distancia haya. */
const placesFor = (distance: ByRider<number>, moves: ByRider<MoveId>) => {
  const order = standings(distance, moves);
  const places = {} as ByRider<number>;
  let x = 490;

  order.forEach((rider, i) => {
    if (i) x -= 66 + Math.min(6, distance[order[i - 1]] - distance[rider]) * 16;
    // Los rezagados no se salen de la escena
    x = Math.max(x, 96 + (order.length - 1 - i) * 58);
    places[rider] = x;
  });

  return places;
};

interface Props {
  phase: Phase;
  segment: Segment;
  distance: ByRider<number>;
  moves: ByRider<MoveId>;
  leg: Leg | null;
}

/** La carretera del tramo con los cuatro ciclistas; al pedalear cambian de puesto. */
export const VueltaRoad: React.FC<Props> = ({ phase, segment, distance, moves, leg }) => {
  const lang = useLang();
  const t = i18n[lang];
  const [narrow, setNarrow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const { terrain, prize } = segment;
  const places = placesFor(distance, moves);
  const riding = phase === 'ride';
  const done = phase === 'done';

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

  const banner =
    phase === 'wrong'
      ? { kind: 'flat', text: t.wrong.banner }
      : phase === 'result' && leg
        ? leg.prize
          ? {
              kind: leg.place === 1 ? 'good' : 'plain',
              text: leg.place === 1 ? t.result.won[leg.prize] : t.result.passed[leg.prize](t.ordinal(leg.place))
            }
          : {
              kind: leg.place < leg.from || leg.place === 1 ? 'good' : 'plain',
              text:
                leg.place < leg.from
                  ? t.result.up
                  : leg.place > leg.from
                    ? t.result.down
                    : leg.place === 1
                      ? t.result.lead
                      : t.result.same
            }
        : done
          ? { kind: 'good', text: t.done }
          : null;

  const arch = prize && { x: 548, y: roadAt(terrain, 548) };

  return (
    <div ref={stageRef} className={css.stage} data-scene="" data-narrow={narrow || undefined}>
      <svg
        className={css.road}
        viewBox={narrow ? VIEW.narrow : VIEW.wide}
        data-riding={riding || undefined}
        aria-hidden="true"
        focusable="false"
      >
        <Scenery terrain={terrain} />
        {arch && (
          <g data-arch={prize} transform={`translate(${arch.x} ${arch.y})`}>
            <path d="M-6-28V-124M30 38V-112" stroke="#14233b" strokeWidth="6" strokeLinecap="round" />
            <path d="m-18-138 62 12v30l-62-12Z" fill={prize === 'finish' ? '#14233b' : '#e5392d'} />
            {prize === 'finish' ? (
              <text
                x="13"
                y="-111"
                textAnchor="middle"
                fontSize="15"
                fontWeight="900"
                fill="#ffffff"
                transform="rotate(11 13 -117)"
              >
                {t.arch}
              </text>
            ) : (
              <path d="m0-106 13-24 14 29Z" fill="#ffffff" />
            )}
          </g>
        )}
        {[...RIDERS]
          .sort((a, b) => LANE[a] - LANE[b])
          .map((rider) => {
            const x = places[rider];

            return (
              <g
                key={rider}
                className={css.rider}
                data-rider={rider}
                data-move={riding ? moves[rider] : undefined}
                style={{ transform: `translate(${x}px, ${roadAt(terrain, x) + LANE[rider]}px)` }}
              >
                <g data-body="">
                  <Cyclist
                    rider={rider}
                    tag={t.tags[rider]}
                    move={riding ? moves[rider] : undefined}
                    flat={rider === 'me' && phase === 'wrong'}
                    cheer={rider === 'me' && (done || (phase === 'result' && !!leg?.prize && leg.place === 1))}
                  />
                </g>
              </g>
            );
          })}
      </svg>

      {banner && (
        <p className={css.banner} data-outcome={banner.kind} aria-hidden="true">
          {banner.text}
        </p>
      )}
    </div>
  );
};
