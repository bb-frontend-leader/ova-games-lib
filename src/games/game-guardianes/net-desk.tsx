import { useId } from 'react';

import { useLang } from '@/hooks';

import { blockedText, i18n } from './lib/constant';
import { coverOf, HEALTH, KINDS, pointOf, SAFE } from './lib/net';
import { NetIcon } from './net-icons';
import { Art, Guard } from './net-pieces';

import type { Defense, Kind, Phase } from './types/types';

import css from './game-guardianes.module.css';

/** Una tecla sostenida no instala ni salta nada. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

interface Props {
  phase: Phase;
  network: number;
  networks: number;
  wave: number;
  waves: number;
  path: number[];
  defenses: Defense[];
  health: number;
  kind: Kind;
  selected: number | null;
  skipRef: React.Ref<HTMLButtonElement>;
  onKind: (kind: Kind) => void;
  onInstall: () => void;
  onSkip: () => void;
}

/** Bajo el mapa: la protección del servidor y las defensas, o el control de la oleada. */
export const NetDesk: React.FC<Props> = ({
  phase,
  network,
  networks,
  wave,
  waves,
  path,
  defenses,
  health,
  kind,
  selected,
  skipRef,
  onKind,
  onInstall,
  onSkip
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const name = useId();

  /** Lo que se sabe de la casilla escogida y si allí se puede instalar. */
  const study = () => {
    if (selected === null) return { open: false, text: <>{t.desk.pick}</> };

    if (path.includes(selected)) {
      return { open: false, text: <strong data-tone="bad">{blockedText(t, path, selected)}</strong> };
    }

    const { row, col } = pointOf(selected);
    const reach = coverOf(path, selected).length;
    const taken = defenses.find((defense) => defense.cell === selected);

    return {
      open: !taken,
      text: (
        <>
          <b>{taken ? t.desk.taken(t.kinds[taken.kind].name) : t.desk.here(row + 1, col + 1)}</b>
          <strong data-tone={reach ? 'good' : 'bad'}>{t.desk.covers(reach)}</strong>
        </>
      )
    };
  };

  const body = () => {
    if (phase === 'place') {
      const { open, text } = study();

      return (
        <>
          <fieldset className={css.kinds}>
            <legend className="u-sr-only">{t.desk.choose}</legend>
            {KINDS.map((item, i) => (
              <label key={item} className={css.kind} data-kind={item} data-on={kind === item || undefined}>
                <input
                  type="radio"
                  className={css.radio}
                  name={name}
                  value={item}
                  checked={kind === item}
                  aria-keyshortcuts={String(i + 1)}
                  onChange={() => onKind(item)}
                />
                <Art className={css['kind-art']}>
                  <Guard kind={item} />
                </Art>
                <span className={css['kind-name']}>{t.kinds[item].name}</span>
                <span className={css['kind-vs']}>{t.kinds[item].vs}</span>
              </label>
            ))}
          </fieldset>
          <div className={css.panel}>
            <p className={css.study} data-study="">
              {text}
            </p>
            <button
              type="button"
              className={css.install}
              data-install=""
              aria-disabled={!open || undefined}
              onClick={onInstall}
              onKeyDown={noRepeat}
            >
              <NetIcon name="shield" />
              {t.desk.install}
            </button>
          </div>
        </>
      );
    }

    if (phase === 'wave') {
      return (
        <div className={css.panel}>
          <p className={css.study}>{t.desk.running}</p>
          <button
            ref={skipRef}
            type="button"
            className={css.install}
            data-skip=""
            onClick={onSkip}
            onKeyDown={noRepeat}
          >
            <NetIcon name="skip" />
            {t.desk.skip}
          </button>
        </div>
      );
    }

    // Cómo salió la oleada lo cuenta la tarjeta: aquí basta con la protección
    if (phase === 'report' || phase === 'done') return null;

    return (
      <ul className={css.legend}>
        {KINDS.map((item) => (
          <li key={item}>
            <Art className={css['kind-art']}>
              <Guard kind={item} />
            </Art>
            <span>
              <b>{t.kinds[item].name}</b>
              <small>{t.kinds[item].vs}</small>
            </span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className={css.desk} data-desk="">
      <div className={css.status}>
        <p className={css['status-name']}>
          <small>{t.desk.network(network + 1, networks)}</small>
          <strong>{t.desk.wave(wave + 1, waves)}</strong>
        </p>
        <div className={css.shields} aria-hidden="true">
          {Array.from({ length: HEALTH }, (_, i) => (
            <i key={i} data-on={i < health || undefined} data-line={i === SAFE - 1 || undefined} />
          ))}
        </div>
        <p className={css['status-note']}>{t.desk.safe}</p>
      </div>

      {body()}
    </div>
  );
};
