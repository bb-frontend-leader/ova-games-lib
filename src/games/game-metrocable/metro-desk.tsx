import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n, STATIONS } from './lib/constant';
import { meters, passes, SPOTS, START, survey } from './lib/line';
import { MetroIcon } from './metro-icons';

import type { Phase, Segment } from './types/types';

import css from './game-metrocable.module.css';

/** Con más tramos que estos el diagrama de la línea se dibuja como una barra. */
const STOPS = 16;

/** Una tecla sostenida no mide ni construye dos veces. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

interface Props {
  phase: Phase;
  at: number;
  total: number;
  /** Tramos ya construidos. */
  built: number;
  segment: Segment;
  spot: number | null;
  discarded: number[];
  measured: number[];
  /** El primer sitio libre: ahí va el foco al escoger. */
  spotRef: React.Ref<HTMLButtonElement>;
  onSelect: (spot: number) => void;
  onMeasure: () => void;
  onBuild: () => void;
}

/**
 * Lo que hay bajo la escena: el diagrama de la línea mientras se pregunta y, en obra, los tres sitios, el botón de medir
 * y el de construir.
 */
export const MetroDesk: React.FC<Props> = ({
  phase,
  at,
  total,
  built,
  segment,
  spot,
  discarded,
  measured,
  spotRef,
  onSelect,
  onMeasure,
  onBuild
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const readoutId = useId();

  // En los demás pasos solo queda la escena: así se ve junto a los botones
  if (phase === 'ask' || phase === 'right') {
    return (
      <div className={css.desk} data-desk="">
        <div className={css.status}>
          <p className={css['status-name']}>
            <small>{t.status.label}</small>
            <strong>{t.status.span(at + 1, total)}</strong>
          </p>
          <div className={css.route} aria-hidden="true">
            <span>{STATIONS.base}</span>
            {total <= STOPS ? (
              <ol className={css.stops}>
                {Array.from({ length: total }, (_, i) => (
                  <li key={i} data-state={i < built ? 'done' : i === at ? 'now' : undefined} />
                ))}
              </ol>
            ) : (
              <span className={css.bar}>
                <span style={{ width: `${(built / total) * 100}%` }} />
              </span>
            )}
            <span>{STATIONS.top}</span>
          </div>
          <p className="u-sr-only">{t.status.built(built, total)}</p>
        </div>
      </div>
    );
  }

  if (phase !== 'site' && phase !== 'build') return null;

  const building = phase === 'build';
  const free = segment.spots.findIndex((_, i) => !discarded.includes(i));
  const chosen = spot !== null;
  const known = chosen && measured.includes(spot);
  const result = known ? survey(segment, spot) : null;
  const readout = building
    ? t.building
    : !chosen
      ? t.site.pick
      : !result
        ? t.site.picked(SPOTS[spot])
        : passes(result)
          ? t.site.fits(SPOTS[spot], meters(result.clearance))
          : t.site.hits(SPOTS[spot], t.things[result.hit!]);

  return (
    <div className={css.desk} data-desk="">
      <div className={css.operate}>
        <div className={css.sites} role="group" aria-label={t.site.group}>
          {segment.spots.map((point, i) => {
            const out = discarded.includes(i);
            const off = out || building;
            const seen = measured.includes(i) ? survey(segment, i) : null;

            return (
              <button
                key={SPOTS[i]}
                ref={i === free ? spotRef : undefined}
                type="button"
                className={css.site}
                data-site={i}
                data-discarded={out || undefined}
                aria-pressed={spot === i}
                aria-keyshortcuts={`${i + 1} ${SPOTS[i]}`}
                aria-disabled={off || undefined}
                onClick={off ? undefined : () => onSelect(i)}
                onKeyDown={noRepeat}
              >
                <span className={css.badge} aria-hidden="true">
                  {SPOTS[i]}
                </span>
                <span className="u-sr-only">{t.site.spot(SPOTS[i])}, </span>
                <span className={css.facts}>
                  <span>{t.site.distance(meters(point.x - START.x))}</span>
                  <span className="u-sr-only">, </span>
                  <span>{t.site.rise(meters(START.y - point.y))}</span>
                </span>
                {out ? (
                  <span className={css.verdictChip} data-tone="crash">
                    <span className="u-sr-only">, </span>
                    {t.site.discarded}
                  </span>
                ) : (
                  seen && (
                    <span className={css.verdictChip} data-tone={passes(seen) ? 'clear' : 'crash'}>
                      <span className="u-sr-only">, </span>
                      <MetroIcon name={passes(seen) ? 'check' : 'cross'} />
                      {passes(seen) ? t.site.clear : t.site.crash}
                    </span>
                  )
                )}
              </button>
            );
          })}
        </div>

        <div className={css.controls}>
          <p id={readoutId} className={css.readout} data-ok={result && !building ? passes(result) : undefined}>
            {readout}
          </p>
          <button
            type="button"
            className={css.tool}
            data-action="measure"
            aria-disabled={!chosen || known || building || undefined}
            aria-describedby={readoutId}
            onClick={onMeasure}
            onKeyDown={noRepeat}
          >
            <MetroIcon name="ruler" />
            {t.site.measure}
          </button>
          <button
            type="button"
            className={css.play}
            data-action="build"
            aria-disabled={!chosen || building || undefined}
            aria-describedby={readoutId}
            onClick={onBuild}
            onKeyDown={noRepeat}
          >
            <MetroIcon name="tower" />
            {t.site.build[at === total - 1 ? 'station' : 'tower']}
          </button>
        </div>
      </div>
    </div>
  );
};
