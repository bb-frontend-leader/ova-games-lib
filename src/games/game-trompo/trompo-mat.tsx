import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { canDo, MAX_SPIN, SCORE, TRICK_IDS, TRICKS, WAX } from './lib/top';
import { TrompoGauge } from './trompo-gauge';
import { TrompoIcon } from './trompo-icons';

import type { Mode, Phase, TrickId } from './types/types';

import css from './game-trompo.module.css';

/** Una tecla sostenida no repite la acción. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const MODES: Mode[] = ['pulse', 'calm'];

interface Props {
  phase: Phase;
  mode: Mode;
  /** Solo se puede medir el pulso si hay movimiento. */
  canSwing: boolean;
  wax: boolean;
  request: TrickId;
  /** Cuándo se empezó a enrollar la pita. */
  aim: number | null;
  sweep: number;
  spin: number;
  done: TrickId[];
  /** Trucos y funciones completas de toda la partida. */
  tricks: number;
  full: number;
  startRef: React.Ref<HTMLButtonElement>;
  throwRef: React.Ref<HTMLButtonElement>;
  /** El aviso de que el trompo va en el aire. */
  flyRef: React.Ref<HTMLParagraphElement>;
  /** El primer truco que se puede hacer: ahí va el foco. */
  trickRef: React.Ref<HTMLButtonElement>;
  onMode: (mode: Mode) => void;
  onStart: () => void;
  onThrow: () => void;
  onStop: () => void;
  onTrick: (id: TrickId) => void;
}

/** Bajo el patio: cómo lanzar, los trucos y, el resto del tiempo, cómo va la partida. */
export const TrompoMat: React.FC<Props> = ({
  phase,
  mode,
  canSwing,
  wax,
  request,
  aim,
  sweep,
  spin,
  done,
  tricks,
  full,
  startRef,
  throwRef,
  flyRef,
  trickRef,
  onMode,
  onStart,
  onThrow,
  onStop,
  onTrick
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const asked = (
    <span className={css.chip} data-kind="request">
      <TrompoIcon name="group" />
      {t.ready.request(t.tricks[request], SCORE.request)}
    </span>
  );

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
                {id === mode && <TrompoIcon name="check" />}
                {t.modes[id]}
              </button>
            ))}
          </div>
        )}
        <p className={css.help}>{t.ready.how[mode]}</p>

        <button ref={startRef} type="button" className={css.big} data-start="" onClick={onStart} onKeyDown={noRepeat}>
          <TrompoIcon name="top" />
          {t.ready.start[mode]}
        </button>

        <p className={css.chips}>
          {asked}
          {wax && (
            <span className={css.chip} data-kind="wax">
              <TrompoIcon name="wax" />
              {t.ready.wax(WAX)}
            </span>
          )}
        </p>
      </div>
    );
  }

  if (phase === 'aim' && aim !== null) {
    return (
      <div className={css.mat} data-mat="aim">
        <TrompoGauge start={aim} sweep={sweep} />
        <button
          ref={throwRef}
          type="button"
          className={css.big}
          data-throw=""
          // Cuenta el instante en que se presiona, no cuando se suelta
          onPointerDown={(event) => event.button === 0 && onThrow()}
          onKeyDown={(event) => {
            if (event.key !== ' ' && event.key !== 'Enter') return;

            event.preventDefault();
            if (!event.repeat) onThrow();
          }}
          onKeyUp={(event) => event.key === ' ' && event.preventDefault()}
          // Un lector de pantalla puede activar sin puntero ni tecla
          onClick={(event) => event.detail === 0 && onThrow()}
        >
          <TrompoIcon name="top" />
          {t.aim.throw}
        </button>
        <button type="button" className={css.stop} data-stop="" onClick={onStop} onKeyDown={noRepeat}>
          {t.aim.stop}
        </button>
      </div>
    );
  }

  if (phase === 'throw') {
    return (
      <div className={css.mat} data-mat="throw">
        <p ref={flyRef} tabIndex={-1} className={css.progress}>
          {t.aim.flight}
        </p>
      </div>
    );
  }

  if (phase === 'dance') {
    const first = TRICK_IDS.find((id) => canDo(id, spin, done));

    return (
      <div className={css.mat} data-mat="dance">
        <p className={css.meter}>
          <TrompoIcon name="spin" />
          <span>
            {t.dance.spin}: {spin}
          </span>
          <span className={css.bar} aria-hidden="true">
            <span style={{ width: `${(spin / MAX_SPIN) * 100}%` }} />
          </span>
        </p>

        <div className={css.tricks} role="group" aria-label={t.dance.group}>
          {TRICK_IDS.map((id, i) => {
            const made = done.includes(id);
            const able = canDo(id, spin, done);
            const { needs, cost, points } = TRICKS[id];

            return (
              <button
                key={id}
                ref={id === first ? trickRef : undefined}
                type="button"
                className={css.trick}
                data-trick={id}
                data-state={made ? 'done' : able ? 'able' : 'short'}
                aria-keyshortcuts={String(i + 1)}
                aria-disabled={!able || undefined}
                onClick={able ? () => onTrick(id) : undefined}
                onKeyDown={noRepeat}
              >
                <span className={css['trick-name']}>
                  <span aria-hidden="true">{made ? <TrompoIcon name="check" /> : i + 1}</span>
                  {t.tricks[id]}
                </span>
                <span className={css['trick-points']}>+{points}</span>
                <span className={css['trick-note']}>
                  {made ? t.dance.done : able ? t.dance.needs(needs, cost) : t.dance.short(needs)}
                </span>
                {id === request && !made && <span className={css['trick-ask']}>{t.dance.request(SCORE.request)}</span>}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className={css.mat} data-mat="progress">
      <p className={css.progress}>{t.progress(tricks, full)}</p>
    </div>
  );
};
