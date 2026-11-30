import { useLang } from '@/hooks';

import { CocaIcon } from './coca-icons';
import { i18n } from './lib/constant';
import { bonusFor, oddsOf, TRICK_IDS, TRICKS } from './lib/swing';

import type { Mode, Phase, TrickId } from './types/types';

import css from './game-coca.module.css';

/** Una tecla sostenida no repite el lanzamiento. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const MODES: Mode[] = ['rhythm', 'calm'];

interface Props {
  phase: Phase;
  mode: Mode;
  /** Solo se puede jugar con ritmo si hay movimiento. */
  canSwing: boolean;
  trick: TrickId;
  beat: number;
  steady: boolean;
  streak: number;
  catches: number;
  throws: number;
  /** La primera jugada: ahí llega el foco. */
  trickRef: React.Ref<HTMLButtonElement>;
  pullRef: React.Ref<HTMLButtonElement>;
  /** El aviso de que la bola va en el aire. */
  flyRef: React.Ref<HTMLParagraphElement>;
  onMode: (mode: Mode) => void;
  onTrick: (trick: TrickId) => void;
  onPull: () => void;
  onStop: () => void;
}

/** Bajo el patio: las jugadas, el botón para jalar y, el resto del tiempo, cómo va el recreo. */
export const CocaMat: React.FC<Props> = ({
  phase,
  mode,
  canSwing,
  trick,
  beat,
  steady,
  streak,
  catches,
  throws,
  trickRef,
  pullRef,
  flyRef,
  onMode,
  onTrick,
  onPull,
  onStop
}) => {
  const lang = useLang();
  const t = i18n[lang];

  if (phase === 'aim') {
    return (
      <div className={css.mat} data-mat="aim">
        {canSwing && (
          <div className={css.modes} role="group" aria-label={t.aim.mode}>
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
                {id === mode && <CocaIcon name="check" />}
                {t.modes[id]}
              </button>
            ))}
          </div>
        )}
        <p className={css.help}>{t.modeHelp[mode]}</p>

        <div className={css.tricks} role="group" aria-label={t.aim.tricks}>
          {TRICK_IDS.map((id, i) => (
            <button
              key={id}
              ref={i === 0 ? trickRef : undefined}
              type="button"
              className={css.trick}
              data-trick={id}
              onClick={() => onTrick(id)}
              onKeyDown={noRepeat}
            >
              <span className={css['trick-name']}>{t.tricks[id]}</span>
              <span className="u-sr-only">, </span>
              <span className={css['trick-info']}>
                {mode === 'rhythm' ? t.aim.beats(TRICKS[id].beats) : t.aim.odds(Math.round(oddsOf(id, steady) * 100))}
              </span>
              <span className="u-sr-only">, </span>
              <span className={css.points}>{t.aim.points(TRICKS[id].points + bonusFor(streak))}</span>
            </button>
          ))}
        </div>

        {(steady || streak > 0) && (
          <p className={css.orders}>
            {steady && (
              <span className={css.order} data-kind="steady">
                <CocaIcon name="hand" />
                {t.aim.steady}
              </span>
            )}
            {streak > 0 && (
              <span className={css.order} data-kind="streak">
                <CocaIcon name="run" />
                {t.aim.streak(bonusFor(streak))}
              </span>
            )}
          </p>
        )}
      </div>
    );
  }

  if (phase === 'swing') {
    const { beats } = TRICKS[trick];

    return (
      <div className={css.mat} data-mat="swing">
        <p className={css.beats}>
          <span>{t.swing.beat(beat + 1, beats)}</span>
          <span className={css.dots} aria-hidden="true">
            {Array.from({ length: beats }, (_, i) => (
              <span key={i} data-full={i < beat ? '' : undefined} />
            ))}
          </span>
        </p>
        <button
          ref={pullRef}
          type="button"
          className={css.pull}
          data-pull=""
          // Cuenta el instante en que se presiona, no cuando se suelta
          onPointerDown={(event) => event.button === 0 && onPull()}
          onKeyDown={(event) => {
            if (event.key !== ' ' && event.key !== 'Enter') return;

            event.preventDefault();
            if (!event.repeat) onPull();
          }}
          onKeyUp={(event) => event.key === ' ' && event.preventDefault()}
          // Un lector de pantalla puede activar sin puntero ni tecla
          onClick={(event) => event.detail === 0 && onPull()}
        >
          {t.swing.pull}
        </button>
        <button type="button" className={css.stop} data-stop="" onClick={onStop} onKeyDown={noRepeat}>
          {t.swing.stop}
        </button>
      </div>
    );
  }

  return (
    <div className={css.mat} data-mat="progress">
      {phase === 'flight' ? (
        <p ref={flyRef} tabIndex={-1} className={css.progress}>
          {t.flight.title}
        </p>
      ) : (
        <p className={css.progress}>{t.progress(catches, throws)}</p>
      )}
    </div>
  );
};
