import { useId } from 'react';

import { useLang } from '@/hooks';

import { ApiaryIcon } from './apiary-icons';
import { Art } from './apiary-pieces';
import { i18n } from './lib/constant';
import { CELLS, gainOf } from './lib/hive';
import { hexPoints, INK } from './lib/shapes';

import type { Hive, Journey, Phase } from './types/types';

import css from './game-apiario.module.css';

/** Una tecla sostenida no pone la abeja. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

interface Props {
  phase: Phase;
  journey: Journey;
  hive: Hive;
  veiled: number[];
  pick: number | null;
  onPlace: () => void;
}

/** Bajo el panal: qué abeja toca, lo que cosecharía en la celda escogida y el botón que la pone. */
export const ApiaryDesk: React.FC<Props> = ({ phase, journey, hive, veiled, pick, onPlace }) => {
  const lang = useLang();
  const t = i18n[lang];
  const hatch = useId();
  const { panal, panals, bee, size } = journey;
  const name = (cell: number) => t.cell.name(CELLS[cell].row + 1, CELLS[cell].col + 1);

  const body = () => {
    if (phase === 'plan') {
      const gain = pick === null ? null : gainOf(hive, pick, veiled);

      return (
        <div className={css.panel}>
          <p className={css.study} data-study="">
            {pick === null || !gain ? (
              t.desk.choose
            ) : (
              <>
                <b>{name(pick)}:</b> {t.cell.gain(gain.known, gain.hidden)}
              </>
            )}
          </p>
          <button
            type="button"
            className={css.helm}
            data-place=""
            aria-disabled={pick === null || undefined}
            onClick={onPlace}
            onKeyDown={noRepeat}
          >
            <ApiaryIcon name="bee" />
            {t.desk.place}
          </button>
        </div>
      );
    }

    // Cómo salió la abeja lo cuenta la tarjeta
    if (phase === 'harvest' || phase === 'done') return null;

    const { legend } = t.desk;
    const swatch = (children: React.ReactNode) => (
      <Art className={css['legend-art']} box="-44 -50 88 100">
        {children}
      </Art>
    );

    return (
      <ul className={css.legend}>
        <li>
          {swatch(
            <>
              <polygon points={hexPoints(46)} fill="#ff9ccf" stroke={INK} strokeWidth="5" />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="44"
                fontWeight="900"
                fill={INK}
              >
                2
              </text>
            </>
          )}
          <span>
            <b>{legend.nectar}</b>
            <small>{legend.nectarHint}</small>
          </span>
        </li>
        <li>
          {swatch(
            <>
              <polygon points={hexPoints(46)} fill="#e9dfc4" stroke={INK} strokeWidth="5" strokeDasharray="10 6" />
              <path
                d="M-9 -8a9 9 0 1 1 14 7.500c-3 2-5 3.500-5 7M0 18.500v.1"
                fill="none"
                stroke={INK}
                strokeWidth="6"
                strokeLinecap="round"
              />
            </>
          )}
          <span>
            <b>{legend.capped}</b>
            <small>{legend.cappedHint}</small>
          </span>
        </li>
        <li>
          {swatch(
            <>
              <defs>
                <pattern id={hatch} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="14" height="14" fill="#ffc933" />
                  <rect width="6" height="14" fill="#f2a900" />
                </pattern>
              </defs>
              <polygon points={hexPoints(46)} fill={`url(#${hatch})`} stroke={INK} strokeWidth="5" />
            </>
          )}
          <span>
            <b>{legend.taken}</b>
            <small>{legend.takenHint}</small>
          </span>
        </li>
        <li>
          {swatch(
            <>
              <polygon points={hexPoints(46)} fill="#ffffff" stroke={INK} strokeWidth="5" />
              <polygon
                points={hexPoints(32)}
                fill="rgb(255 201 51 / 0.6)"
                stroke={INK}
                strokeWidth="5"
                strokeDasharray="9 7"
              />
            </>
          )}
          <span>
            <b>{legend.reach}</b>
            <small>{legend.reachHint}</small>
          </span>
        </li>
      </ul>
    );
  };

  return (
    <div className={css.desk} data-desk="">
      <div className={css.status}>
        <p className={css['status-name']}>
          <small>{t.desk.panal(panal + 1, panals)}</small>
          <strong>{t.desk.bee(bee + 1, size)}</strong>
        </p>
        {/* Una celda por abeja del panal: llena si ya se puso */}
        <div className={css.pips} aria-hidden="true">
          {Array.from({ length: size }, (_, i) => (
            <i key={i} data-set={i < hive.bees.length || undefined} data-now={i === hive.bees.length || undefined} />
          ))}
        </div>
        <p className={css['status-note']}>
          <b>{t.desk.bees}:</b> {hive.bees.length ? hive.bees.map(name).join(' · ') : t.desk.none}
        </p>
      </div>

      {body()}
    </div>
  );
};
