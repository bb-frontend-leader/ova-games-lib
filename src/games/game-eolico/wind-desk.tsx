import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { forecast, shadeOf, totalOf } from './lib/wind';
import { WindIcon } from './wind-icons';

import type { Cell, Phase, Turbine, Wind } from './types/types';

import css from './game-eolico.module.css';

/** Una tecla sostenida no instala nada. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

interface Props {
  phase: Phase;
  sector: number;
  sectors: number;
  wind: Wind;
  cells: Cell[];
  turbines: Turbine[];
  goal: number;
  selected: number | null;
  big: boolean;
  /** Energía de todo el parque, para el final. */
  energy: number;
  onInstall: () => void;
}

/** Bajo el terreno: la meta del sector y las reglas, o el estudio de la casilla escogida. */
export const WindDesk: React.FC<Props> = ({
  phase,
  sector,
  sectors,
  wind,
  cells,
  turbines,
  goal,
  selected,
  big,
  energy,
  onInstall
}) => {
  const lang = useLang();
  const t = i18n[lang];

  if (phase === 'dusk' || phase === 'done') {
    return (
      <div className={css.desk} data-desk="">
        <p className={css.farm}>
          <WindIcon name="bolt" />
          <strong>{t.mw(energy)}</strong>
        </p>
      </div>
    );
  }

  // Mientras la torre sube, la energía que se muestra es la de antes
  const standing = phase === 'rise' ? turbines.slice(0, -1) : turbines;
  const total = totalOf(cells, standing, wind);
  const share = Math.min(1, total / goal) * 100;

  const study = () => {
    if (selected === null) return <p className={css.pick}>{t.desk.pick}</p>;

    const cell = cells[selected];
    const plan = forecast(cells, turbines, wind, selected, big);
    const shade = shadeOf(turbines, wind)[selected];

    return (
      <div className={css.study} data-study="">
        <p className={css.sum}>
          <b>{t.desk.here(cell.row + 1, cell.col + 1)}</b>
          <span>{t.desk.base(cell.wind)}</span>
          {big && <span data-tone="plus">{t.desk.big}</span>}
          {shade > 0 && <span data-tone="minus">{t.desk.shade(shade)}</span>}
        </p>
        <p className={css.makes}>{t.desk.makes(plan.power)}</p>
        {plan.victims.map(({ number, loss }) => (
          <p key={number} className={css.hurt}>
            <WindIcon name="warn" />
            {t.desk.hurts(number, loss)}
          </p>
        ))}
        <p className={css.gain} data-tone={plan.gain > 0 ? 'plus' : 'minus'}>
          {t.desk.gain(plan.gain)}
        </p>
      </div>
    );
  };

  return (
    <div className={css.desk} data-desk="">
      <div className={css.target}>
        <p className={css['target-name']}>
          <small>{t.desk.sector(sector + 1, sectors)}</small>
          <strong>{t.desk.goal(goal)}</strong>
        </p>
        <div className={css.track} aria-hidden="true">
          <span className={css.fill} data-met={total >= goal || undefined} style={{ width: `${share}%` }} />
        </div>
        <p className={css['target-value']}>
          <WindIcon name="bolt" />
          {total}/{goal}
        </p>
      </div>

      {phase === 'place' ? (
        <div className={css.panel}>
          {study()}
          <button
            type="button"
            className={css.install}
            data-install=""
            aria-disabled={selected === null || undefined}
            onClick={onInstall}
            onKeyDown={noRepeat}
          >
            <WindIcon name="turbine" />
            {t.desk.install}
          </button>
        </div>
      ) : phase === 'rise' ? (
        <p className={css.pick}>{t.desk.installing}</p>
      ) : (
        <ul className={css.rulebar}>
          <li>
            <span className={css['key-number']} aria-hidden="true">
              5
            </span>
            {t.desk.number}
          </li>
          <li>
            <span className={css['key-wake']} aria-hidden="true">
              −3
            </span>
            {t.desk.wake}
          </li>
        </ul>
      )}
    </div>
  );
};
