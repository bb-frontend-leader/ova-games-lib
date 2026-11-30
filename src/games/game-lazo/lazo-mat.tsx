import { useLang } from '@/hooks';

import { LazoIcon } from './lazo-icons';
import { i18n } from './lib/constant';
import { bonusFor, GOAL, hitsOf } from './lib/rope';

import type { Mode, Phase, Speed } from './types/types';

import css from './game-lazo.module.css';

/** Una tecla sostenida no repite la acción. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const MODES: Mode[] = ['rhythm', 'calm'];

interface Props {
  phase: Phase;
  mode: Mode;
  /** Solo se puede jugar con ritmo si hay movimiento. */
  canSwing: boolean;
  speed: Speed;
  spare: boolean;
  /** Tandas completas seguidas. */
  streak: number;
  marks: boolean[];
  /** La tanda en curso salta sola. */
  auto: boolean;
  jumps: number;
  completed: number;
  startRef: React.Ref<HTMLButtonElement>;
  leapRef: React.Ref<HTMLButtonElement>;
  /** El aviso de que la tanda va sola. */
  flyRef: React.Ref<HTMLParagraphElement>;
  onMode: (mode: Mode) => void;
  onStart: () => void;
  onLeap: () => void;
  onStop: () => void;
}

/** Bajo el parque: cómo saltar, el botón para saltar y, el resto del tiempo, cómo va el recreo. */
export const LazoMat: React.FC<Props> = ({
  phase,
  mode,
  canSwing,
  speed,
  spare,
  streak,
  marks,
  auto,
  jumps,
  completed,
  startRef,
  leapRef,
  flyRef,
  onMode,
  onStart,
  onLeap,
  onStop
}) => {
  const lang = useLang();
  const t = i18n[lang];

  if (phase === 'ready') {
    return (
      <div className={css.mat} data-mat="ready">
        {canSwing && (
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
                {id === mode && <LazoIcon name="check" />}
                {t.modes[id]}
              </button>
            ))}
          </div>
        )}
        <p className={css.help}>{t.ready.how[mode]}</p>

        <button ref={startRef} type="button" className={css.big} data-start="" onClick={onStart} onKeyDown={noRepeat}>
          <LazoIcon name="rope" />
          {t.ready.start[mode]}
        </button>

        <p className={css.chips}>
          {mode === 'rhythm' && (
            <span className={css.chip} data-kind="speed">
              <LazoIcon name="speed" />
              {t.speeds[speed]}
            </span>
          )}
          {spare && (
            <span className={css.chip} data-kind="spare">
              <LazoIcon name="spare" />
              {t.ready.spare}
            </span>
          )}
          {streak > 0 && (
            <span className={css.chip} data-kind="streak">
              <LazoIcon name="run" />
              {t.ready.streak(bonusFor(streak))}
            </span>
          )}
        </p>
      </div>
    );
  }

  if (phase === 'jump') {
    const hits = hitsOf(marks);

    return (
      <div className={css.mat} data-mat={auto ? 'auto' : 'jump'}>
        <p className={css.count}>
          <span>{t.jump.count(hits, GOAL)}</span>
          <span className={css.dots} aria-hidden="true">
            {Array.from({ length: GOAL }, (_, i) => (
              <span key={i} data-full={i < hits ? '' : undefined} />
            ))}
          </span>
        </p>
        {auto ? (
          <p ref={flyRef} tabIndex={-1} className={css.progress}>
            {t.jump.flight}
          </p>
        ) : (
          <>
            <button
              ref={leapRef}
              type="button"
              className={css.big}
              data-leap=""
              // Cuenta el instante en que se presiona, no cuando se suelta
              onPointerDown={(event) => event.button === 0 && onLeap()}
              onKeyDown={(event) => {
                if (event.key !== ' ' && event.key !== 'Enter') return;

                event.preventDefault();
                if (!event.repeat) onLeap();
              }}
              onKeyUp={(event) => event.key === ' ' && event.preventDefault()}
              // Un lector de pantalla puede activar sin puntero ni tecla
              onClick={(event) => event.detail === 0 && onLeap()}
            >
              <LazoIcon name="jump" />
              {t.jump.leap}
            </button>
            <button type="button" className={css.stop} data-stop="" onClick={onStop} onKeyDown={noRepeat}>
              {t.jump.stop}
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={css.mat} data-mat="progress">
      <p className={css.progress}>{t.progress(jumps, completed)}</p>
    </div>
  );
};
