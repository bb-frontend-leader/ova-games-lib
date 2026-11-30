import { useLang } from '@/hooks';

import { BunueloIcon } from './bunuelo-icons';
import { i18n } from './lib/constant';

import type { Batch, Heat, Mode, Phase } from './types/types';

import css from './game-bunuelos.module.css';

/** Una tecla sostenida no repite la acción. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const MODES: Mode[] = ['fire', 'calm'];

interface Props {
  phase: Phase;
  mode: Mode;
  /** El fogón vivo necesita movimiento. */
  canCook: boolean;
  heat: Heat;
  oil: boolean;
  batch: Batch | null;
  paused: boolean;
  ending: boolean;
  /** Buñuelos en su punto y tandas perfectas de toda la partida. */
  buns: number;
  perfect: number;
  startRef: React.Ref<HTMLButtonElement>;
  waitRef: React.Ref<HTMLButtonElement>;
  onMode: (mode: Mode) => void;
  onStart: () => void;
  onPause: () => void;
  onWait: () => void;
}

/** Bajo la cocina: cómo fritar, la pausa o la espera y, el resto del tiempo, cómo va la bandeja. */
export const BunueloMat: React.FC<Props> = ({
  phase,
  mode,
  canCook,
  heat,
  oil,
  batch,
  paused,
  ending,
  buns,
  perfect,
  startRef,
  waitRef,
  onMode,
  onStart,
  onPause,
  onWait
}) => {
  const lang = useLang();
  const t = i18n[lang];

  if (phase === 'ready') {
    return (
      <div className={css.mat} data-mat="ready">
        {canCook && (
          <div className={css.modes} role="group" aria-label={t.ready.mode}>
            {MODES.map((id) => (
              <button
                key={id}
                type="button"
                className={css.mode}
                data-mode={id}
                aria-pressed={id === mode}
                onClick={() => onMode(id)}
                onKeyDown={noRepeat}
              >
                {id === mode && <BunueloIcon name="check" />}
                {t.modes[id]}
              </button>
            ))}
          </div>
        )}
        <p className={css.help}>{t.ready.how[mode]}</p>

        <button ref={startRef} type="button" className={css.big} data-start="" onClick={onStart} onKeyDown={noRepeat}>
          <BunueloIcon name="bun" />
          {t.ready.start}
        </button>

        <p className={css.chips}>
          {/* Sin afán el calor no cambia nada */}
          {mode === 'fire' && (
            <span className={css.chip} data-kind={heat}>
              <BunueloIcon name="fire" />
              {t.heats[heat]}
            </span>
          )}
          {oil && (
            <span className={css.chip} data-kind="oil">
              <BunueloIcon name="oil" />
              {t.ready.oil}
            </span>
          )}
        </p>
      </div>
    );
  }

  if (phase === 'fry' && batch) {
    const calm = batch.mode === 'calm';

    return (
      <div className={css.mat} data-mat="fry">
        <p className={css.help}>{t.fry.help}</p>

        {calm ? (
          <>
            <button
              ref={waitRef}
              type="button"
              className={css.big}
              data-wait=""
              aria-disabled={ending || undefined}
              onClick={ending ? undefined : onWait}
              onKeyDown={noRepeat}
            >
              <BunueloIcon name="clock" />
              {t.fry.wait}
            </button>
            <p className={css.progress}>{t.fry.moment(batch.step + 1)}</p>
          </>
        ) : (
          <button
            type="button"
            className={css.pause}
            data-pause=""
            aria-disabled={ending || undefined}
            onClick={ending ? undefined : onPause}
            onKeyDown={noRepeat}
          >
            <BunueloIcon name={paused ? 'play' : 'pause'} />
            {paused ? t.fry.resume : t.fry.pause}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={css.mat} data-mat="progress">
      <p className={css.progress}>{t.progress(buns, perfect)}</p>
    </div>
  );
};
