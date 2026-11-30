import { useId } from 'react';

import { useLang } from '@/hooks';

import { limitOf, STRENGTH, VEHICLES } from './lib/bridge';
import { i18n } from './lib/constant';
import { PuenteIcon } from './puente-icons';
import { Vehicle } from './puente-pieces';
import { Bars } from './puente-scene';

import type { Effort, Material, Phase, VehicleId } from './types/types';

import css from './game-puente.module.css';

const EFFORTS: Effort[] = [1, 2, 3];

/** Todos los vehículos en la misma caja, para que se note cuál es más grande. */
const Picture = ({ id }: { id: VehicleId }) => (
  <svg className={css.picture} viewBox="-66 -58 132 60" aria-hidden="true" focusable="false">
    <Vehicle id={id} />
  </svg>
);

interface Props {
  phase: Phase;
  /** La viga que cuelga de la grúa. */
  hand: Material | null;
  passed: number;
  driving: boolean;
  failed: boolean;
  sendRef: React.Ref<HTMLButtonElement>;
  onSend: () => void;
}

/**
 * Lo que hay bajo la obra: mientras se construye, hasta qué vehículo aguanta la madera en cada sitio; en la prueba de
 * carga, la fila de vehículos y el botón para enviar el siguiente.
 */
export const PuenteMat: React.FC<Props> = ({ phase, hand, passed, driving, failed, sendRef, onSend }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();

  // Tras un error se quita la guía: así la viga cayendo y el botón para seguir se ven a la vez
  if (phase === 'wrong') return null;

  if (phase !== 'test' && phase !== 'done') {
    return (
      <div className={css.mat} data-mat="">
        <div className={css.guide}>
          {hand && (
            <p className={css['in-hand']}>
              <span className={css.swatch} data-material={hand} aria-hidden="true" />
              {t.mat.hand}: <strong>{t.beam[hand]}</strong>
            </p>
          )}
          <p id={titleId} className={css['mat-title']}>
            {t.mat.title}
          </p>
          <ul className={css.limits} aria-labelledby={titleId}>
            {EFFORTS.map((effort) => {
              const vehicle = limitOf(STRENGTH.wood[effort]);

              return (
                <li key={effort} className={css.limit} data-effort={effort}>
                  <span className={css['limit-effort']}>
                    <Bars effort={effort} />
                    {t.effort(t.efforts[effort])}
                  </span>
                  <Picture id={vehicle} />
                  <span className={css['limit-text']}>{t.mat.upTo(t.vehicles[vehicle].the)}</span>
                </li>
              );
            })}
          </ul>
          <p className={css['mat-note']}>{t.mat.steel}</p>
        </div>
      </div>
    );
  }

  const next = VEHICLES[passed];
  const open = phase === 'test' && !failed && next;

  return (
    <div className={css.mat} data-mat="">
      <div className={css.guide}>
        <ol className={css.fleet} aria-label={t.test.group}>
          {VEHICLES.map(({ id, weight }, i) => {
            const status = i < passed ? 'passed' : i > passed ? 'waiting' : failed ? 'failed' : 'next';

            return (
              <li key={id} className={css.truck} data-vehicle-card={id} data-status={status}>
                <Picture id={id} />
                <span className={css['truck-name']}>{t.vehicles[id].name}</span>
                <span className={css['truck-weight']}>{t.test.weight(weight.toLocaleString(t.locale))}</span>
                <span className={css['truck-status']}>
                  {status === 'passed' && <PuenteIcon name="check" />}
                  {status === 'failed' && <PuenteIcon name="cross" />}
                  {t.test.status[status]}
                </span>
              </li>
            );
          })}
        </ol>

        <p className={css.legend}>
          <span data-stress="push">{t.mat.stresses.push}</span>
          <span data-stress="pull">{t.mat.stresses.pull}</span>
        </p>

        {open && (
          <button
            ref={sendRef}
            type="button"
            className={css.big}
            data-send=""
            aria-disabled={driving || undefined}
            onClick={onSend}
            onKeyDown={(event) => {
              if (event.repeat) event.preventDefault();
            }}
          >
            {driving ? t.test.driving(t.vehicles[next.id].the) : t.test.send(t.vehicles[next.id].the)}
            {!driving && <PuenteIcon name="arrow" />}
          </button>
        )}
      </div>
    </div>
  );
};
