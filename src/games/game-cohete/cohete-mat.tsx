import { useId } from 'react';

import { useLang } from '@/hooks';

import { CoheteIcon } from './cohete-icons';
import { PartPicture } from './cohete-pieces';
import { i18n } from './lib/constant';
import { balanceOf, FUEL_STEP, ratioOf, ratioText, specOf, zoneOf } from './lib/rocket';

import type { Kind, Phase, Stats } from './types/types';

import css from './game-cohete.module.css';

const KINDS: Kind[] = ['engine', 'tank'];

/** Los extremos del medidor, en veces el peso. */
const LOW = 0.5;
const HIGH = 2.5;
const along = (ratio: number) => `${Math.max(0, Math.min(1, (ratio - LOW) / (HIGH - LOW))) * 100}%`;

/** Una tecla sostenida no elige otra pieza ni lanza dos veces. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

interface GaugeProps {
  stats: Stats;
  fuel: number;
  title: string;
  /** Cómo está: define el color y el aviso. */
  state: string;
  verdict: string;
}

/** El cálculo a la vista: empuje entre peso, con la zona en la que cae. */
const Gauge = ({ stats, fuel, title, state, verdict }: GaugeProps) => {
  const lang = useLang();
  const t = i18n[lang];
  const ratio = ratioOf(stats, fuel);
  const number = (value: number) => value.toLocaleString(t.locale);

  return (
    <div className={css.gauge} data-state={state} data-gauge="">
      <p className={css['gauge-title']}>{title}</p>
      <p className={css['gauge-sum']}>
        {t.gauge.sum(number(stats.thrust), number(stats.dry + fuel))} ={' '}
        <strong data-ratio="">{t.gauge.times(ratioText(ratio, t.locale))}</strong>
      </p>
      <div className={css.meter} aria-hidden="true">
        <span className={css.needle} style={{ left: along(ratio) }} />
        <span className={css.tick} style={{ left: along(1) }}>
          1
        </span>
        <span className={css.tick} style={{ left: along(1.3) }}>
          {number(1.3)}
        </span>
      </div>
      <p className={css['gauge-state']}>
        <CoheteIcon name={state === 'none' || state === 'short' || state === 'lazy' ? 'warn' : 'check'} />
        {verdict}
      </p>
    </div>
  );
};

interface Props {
  phase: Phase;
  stats: Stats;
  total: number;
  /** La pieza ganada es nueva (o reparada). */
  fine: boolean;
  fuel: number;
  partRef: React.Ref<HTMLButtonElement>;
  fuelRef: React.Ref<HTMLInputElement>;
  onChoose: (kind: Kind) => void;
  onFuel: (fuel: number) => void;
  onLaunch: () => void;
}

/**
 * Lo que hay bajo la escena: mientras se arma el cohete, su equilibrio con los tanques llenos (y la elección de la
 * pieza); al final, la carga de combustible y el botón de lanzamiento.
 */
export const CoheteMat: React.FC<Props> = ({
  phase,
  stats,
  total,
  fine,
  fuel,
  partRef,
  fuelRef,
  onChoose,
  onFuel,
  onLaunch
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const amountId = useId();
  const number = (value: number) => value.toLocaleString(t.locale);

  // Tras un error, o ya en el destino, solo queda la escena: así se ve junto a los botones
  if (phase === 'wrong' || phase === 'landed' || phase === 'done') return null;

  if (phase === 'fuel' || phase === 'flight') {
    const zone = zoneOf(ratioOf(stats, fuel));
    const flying = phase === 'flight';
    const text = ratioText(ratioOf(stats, fuel), t.locale);
    // Con los tanques vacíos no hay nada que lanzar, por mucho que empujen los motores
    const verdict = fuel ? t.gauge.zones[zone] : t.gauge.empty;
    const step = (by: number) => {
      const off = flying || (by < 0 ? fuel <= 0 : fuel >= stats.capacity);

      return (
        <button
          type="button"
          className={css.step}
          data-step={by}
          aria-disabled={off || undefined}
          onClick={off ? undefined : () => onFuel(fuel + by)}
        >
          {by > 0 ? '+' : '−'}
          {Math.abs(by)}
          <span className="u-sr-only"> t: {by > 0 ? t.fuel.more : t.fuel.less}</span>
        </button>
      );
    };

    return (
      <div className={css.mat} data-mat="">
        <div className={css.guide}>
          <p id={amountId} className={css.amount}>
            <CoheteIcon name="fuel" />
            {t.fuel.title2}: <strong>{t.fuel.amount(number(fuel), number(stats.capacity))}</strong>
          </p>
          <div className={css.load}>
            {step(-FUEL_STEP)}
            <input
              ref={fuelRef}
              type="range"
              className={css.range}
              min={0}
              max={stats.capacity}
              step={1}
              value={fuel}
              disabled={flying}
              aria-label={t.fuel.label}
              aria-valuetext={`${t.tons(number(fuel))}. ${t.gauge.times(text)}. ${verdict}`}
              style={{ '--fill': `${stats.capacity ? (fuel / stats.capacity) * 100 : 0}%` } as React.CSSProperties}
              onChange={(event) => onFuel(Number(event.target.value))}
            />
            {step(FUEL_STEP)}
          </div>
          <Gauge stats={stats} fuel={fuel} title={t.gauge.now} state={fuel ? zone : 'short'} verdict={verdict} />
          <button
            type="button"
            className={css.big}
            data-launch=""
            aria-disabled={flying || !fuel || undefined}
            onClick={onLaunch}
            onKeyDown={noRepeat}
          >
            {flying ? t.fuel.launching : fuel ? t.fuel.launch : t.fuel.empty}
            {!flying && fuel > 0 && <CoheteIcon name="rocket" />}
          </button>
        </div>
      </div>
    );
  }

  const balance = balanceOf(stats);

  return (
    <div className={css.mat} data-mat="">
      <div className={css.guide}>
        {phase === 'fit' && (
          <div className={css.choices} role="group" aria-label={t.fit.group}>
            {KINDS.map((kind, i) => {
              const spec = specOf(kind, fine, total);

              return (
                <button
                  key={kind}
                  ref={i === 0 ? partRef : undefined}
                  type="button"
                  className={css.choice}
                  data-part={kind}
                  data-fine={fine}
                  onClick={() => onChoose(kind)}
                  onKeyDown={noRepeat}
                >
                  <PartPicture kind={kind} />
                  <strong>{t.kinds[kind]}</strong>
                  <span>{t.fit[kind](number(kind === 'engine' ? spec.thrust : spec.capacity), number(spec.dry))}</span>
                </button>
              );
            })}
          </div>
        )}
        <Gauge
          stats={stats}
          fuel={stats.capacity}
          title={t.gauge.full}
          state={balance}
          verdict={t.gauge.balance[balance]}
        />
      </div>
    </div>
  );
};
