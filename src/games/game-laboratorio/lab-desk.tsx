import { useId } from 'react';

import { useLang } from '@/hooks';

import { Swatch } from './lab-art';
import { LabIcon } from './lab-icons';
import { i18n } from './lib/constant';
import { DOSES, levelOf, reachable } from './lib/lab';

import type { Dose, Flask, Journey, Phase } from './types/types';

import css from './game-laboratorio.module.css';

/** Una tecla sostenida no vierte la pipeta. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

interface Props {
  phase: Phase;
  journey: Journey;
  flask: Flask;
  /** Las pipetas dicen si todavía se llega a la marca. */
  guided: boolean;
  onPour: (dose: Dose) => void;
}

/** Bajo el matraz: qué vertido toca, la meta y el nivel, y las pipetas. */
export const LabDesk: React.FC<Props> = ({ phase, journey, flask, guided, onPour }) => {
  const lang = useLang();
  const t = i18n[lang];
  const uid = useId();
  const { experiment, experiments, size } = journey;

  const level = levelOf(flask.pours);
  const done = flask.pours.length;
  const rest = flask.target - level;
  const left = size - done;
  // El vertido que toca: mientras se escoge, el siguiente; ya vertido, el que se hizo
  const now = phase === 'pour' ? done : Math.max(0, done - 1);
  const pours = Array.from({ length: size }, (_, i) => i);

  return (
    <section className={css.desk} data-desk="" aria-label={t.desk.pipettes}>
      <div className={css.status}>
        <p className={css['status-name']}>
          <small>{t.desk.experiment(experiment + 1, experiments)}</small>
          <strong>{t.desk.pourOf(Math.min(now + 1, size), size)}</strong>
        </p>
        <ul className={css.pips}>
          {pours.map((i) => (
            <li key={i} data-state={i < done ? 'done' : i === now && phase === 'pour' ? 'now' : 'todo'}>
              {i < done ? (
                <>
                  <span aria-hidden="true">{flask.pours[i]}</span>
                  <span className="u-sr-only">{t.desk.poured(flask.pours[i])}</span>
                </>
              ) : (
                <span className="u-sr-only">{i === now && phase === 'pour' ? t.desk.pourOf(i + 1, size) : '—'}</span>
              )}
            </li>
          ))}
        </ul>
      </div>

      <dl className={css.readout}>
        <div>
          <dt>{t.desk.target}</dt>
          <dd>{t.desk.ml(flask.target)}</dd>
        </div>
        <div>
          <dt>{t.desk.level}</dt>
          <dd>{t.desk.ml(level)}</dd>
        </div>
        <div>
          <dt>{t.desk.left}</dt>
          <dd>{phase === 'ask' || phase === 'wrong' ? '—' : t.desk.missing(rest, left)}</dd>
        </div>
      </dl>

      {phase === 'pour' ? (
        <div className={css.pipettes} role="group" aria-label={t.desk.pipettes}>
          {DOSES.map((dose) => {
            const after = level + dose;
            const fits = reachable(flask.target - after, left - 1);

            return (
              <button
                key={dose}
                type="button"
                className={css.pipette}
                data-dose={dose}
                data-fits={guided ? fits : undefined}
                onClick={() => onPour(dose)}
                onKeyDown={noRepeat}
              >
                <span className={css.swatch}>
                  <Swatch dose={dose} uid={`${uid}-${dose}`} />
                </span>
                <span className={css['pipette-name']}>{t.desk.pour(dose)}</span>
                <span className={css['pipette-sub']}>{t.desk.would(after)}</span>
                {guided && (
                  <span className={css['pipette-hint']}>
                    <LabIcon name={fits ? 'check' : 'cross'} />
                    {fits ? t.desk.reaches : t.desk.stuck}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        phase !== 'mix' && <p className={css.study}>{t.desk.wait}</p>
      )}
    </section>
  );
};
