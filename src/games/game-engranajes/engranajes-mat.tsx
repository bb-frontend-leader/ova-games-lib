import { useLang } from '@/hooks';

import { GearIcon } from './engranajes-icons';
import { type GearKind, TrayGear } from './engranajes-pieces';
import { i18n } from './lib/constant';
import { teethOf } from './lib/geometry';

import type { Machine, Phase, Spin } from './types/types';

import css from './game-engranajes.module.css';

const SPINS: Spin[] = [1, -1];

/** Una tecla sostenida no pone otro engranaje ni responde dos veces. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

interface Props {
  phase: Phase;
  machine: Machine;
  index: number;
  count: number;
  /** Engranajes puestos en esta máquina. */
  placed: GearKind[];
  reward: GearKind;
  tried: number[];
  /** El sentido que se predijo. */
  guess: Spin | null;
  gearRef: React.Ref<HTMLButtonElement>;
  spinRef: React.Ref<HTMLButtonElement>;
  onChoose: (cm: number) => void;
  onGuess: (spin: Spin) => void;
}

/**
 * Lo que hay bajo la escena: la placa de la máquina en la que se trabaja, la bandeja de engranajes con la cuenta que
 * hay que hacer, o los dos sentidos de giro para predecir.
 */
export const EngranajesMat: React.FC<Props> = ({
  phase,
  machine,
  index,
  count,
  placed,
  reward,
  tried,
  guess,
  gearRef,
  spinRef,
  onChoose,
  onGuess
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const total = machine.trays.length;
  const name = t.machines[machine.theme].name;

  // Tras un error, o con la máquina andando, solo queda la escena: así se ve junto a los botones
  if (phase === 'wrong' || phase === 'ran' || phase === 'done') return null;

  if (phase === 'fit' && placed.length < total) {
    const at = placed.length + 1;
    const previous = machine.radii[at - 1];
    const distance = previous + machine.radii[at];
    const first = machine.trays[at - 1].find((cm) => !tried.includes(cm));
    const term = (label: string, value: string, ask = false) => (
      <span className={css.term} data-ask={ask || undefined}>
        <small>{label}</small>
        <b>{value}</b>
      </span>
    );

    return (
      <div className={css.mat} data-mat="">
        <div className={css.guide}>
          <p className="u-sr-only">{t.fit.formula(previous, distance)}</p>
          <div className={css.formula} aria-hidden="true">
            {term(t.fit.previous, t.cm(previous))}
            <i>+</i>
            {term(t.fit.yours, '?', true)}
            <i>=</i>
            {term(t.fit.distance, t.cm(distance))}
          </div>
          <div className={css.tray} role="group" aria-label={t.fit.group}>
            {machine.trays[at - 1].map((cm) => {
              const out = tried.includes(cm);

              return (
                <button
                  key={cm}
                  ref={cm === first ? gearRef : undefined}
                  type="button"
                  className={css.choice}
                  data-size={cm}
                  aria-disabled={out || undefined}
                  onClick={out ? undefined : () => onChoose(cm)}
                  onKeyDown={noRepeat}
                >
                  <TrayGear cm={cm} kind={reward} />
                  <strong>{t.radius(cm)}</strong>
                  <span>{t.teeth(teethOf(cm))}</span>
                  {out && <span className="u-sr-only">, {t.fit.tried}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Con el motor andando los botones siguen ahí: se ve lo que se predijo y el foco no se pierde
  if (phase === 'predict' || phase === 'run') {
    const running = phase === 'run';

    return (
      <div className={css.mat} data-mat="">
        <div className={css.guide}>
          <p className={css.chain}>{t.predict.chain(total, t.spinsLower[machine.motor])}</p>
          <div className={css.spins} role="group" aria-label={t.predict.group}>
            {SPINS.map((spin) => (
              <button
                key={spin}
                ref={spin === 1 ? spinRef : undefined}
                type="button"
                className={css.spin}
                data-spin-guess={spin}
                aria-pressed={running ? guess === spin : undefined}
                aria-disabled={running || undefined}
                onClick={running ? undefined : () => onGuess(spin)}
                onKeyDown={noRepeat}
              >
                <GearIcon name={spin === 1 ? 'cw' : 'ccw'} />
                {t.spins[spin]}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={css.mat} data-mat="">
      <div className={css.plaque}>
        <p className={css['plaque-name']}>
          <small>{t.mat.machine(index + 1, count)}</small>
          <strong>{name}</strong>
        </p>
        <span className={css.pips} aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={css.pip} data-kind={placed[i]}>
              <GearIcon name="gear" />
            </span>
          ))}
        </span>
        <span className="u-sr-only">{t.scene.pins(placed.length, total)}</span>
      </div>
    </div>
  );
};
