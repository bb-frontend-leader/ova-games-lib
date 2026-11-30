import { useId } from 'react';

import { useLang } from '@/hooks';

import { HidroIcon } from './hidro-icons';
import { i18n } from './lib/constant';
import { BAND, flowOf, GATES, HINT_AFTER, judge, markOf, passes } from './lib/dam';

import type { Forecast, Outcome, Phase } from './types/types';

import css from './game-hidroelectrica.module.css';

/** Una tecla sostenida no abre y cierra una compuerta ni suelta el agua dos veces. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

interface Props {
  phase: Phase;
  district: string;
  /** Cuál de las preguntas del barrio es y cuántas tiene. */
  slot: number;
  size: number;
  level: number;
  forecast: Forecast | null;
  open: boolean[];
  tried: number;
  hinted: boolean;
  outcome: Outcome | null;
  /** La primera compuerta: ahí va el foco al operar. */
  gateRef: React.Ref<HTMLButtonElement>;
  onToggle: (gate: number) => void;
  onHint: () => void;
  onRelease: () => void;
}

/**
 * Lo que hay bajo la escena: el barrio en turno mientras se pregunta y, al operar, las condiciones, la cuenta del
 * embalse, las compuertas y el botón que suelta el agua.
 */
export const HidroDesk: React.FC<Props> = ({
  phase,
  district,
  slot,
  size,
  level,
  forecast,
  open,
  tried,
  hinted,
  outcome,
  gateRef,
  onToggle,
  onHint,
  onRelease
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const equationId = useId();
  const statusId = useId();

  // Tras un error o al encender el barrio solo queda la escena: así se ve junto a los botones
  if (phase === 'wrong' || phase === 'lit' || phase === 'done') return null;

  if (phase === 'ask' || phase === 'right' || !forecast) {
    return (
      <div className={css.desk} data-desk="">
        <div className={css.status}>
          <p className={css['status-name']}>
            <small>{t.status.district}</small>
            <strong>{district}</strong>
          </p>
          <p className={css['status-chips']}>
            <span className={css.chip}>
              <HidroIcon name="house" />
              {t.status.sector(slot + 1, size)}
            </span>
            <span className={css.chip} data-tone="band">
              <HidroIcon name="target" />
              {t.status.band}
            </span>
          </p>
        </div>
      </div>
    );
  }

  const operating = phase === 'gates';
  const failed = phase === 'failed' && outcome;
  const flow = failed ? outcome.flow : flowOf(open);
  const preview = hinted && operating ? judge(level, forecast, flow) : null;
  /** El resultado de la cuenta: solo tras soltar el agua o con la pista. */
  const result = failed ? outcome.after : preview ? preview.after : null;
  const canHint = tried >= HINT_AFTER && !hinted;
  const usable = operating && flow > 0;

  const terms = [
    { id: 'now', label: t.gates.now, value: String(level), sign: '' },
    { id: 'rain', label: t.gates.plus, value: String(forecast.rain), sign: '+' },
    { id: 'out', label: t.gates.minus, value: String(flow), sign: '−' },
    { id: 'result', label: t.gates.result, value: result === null ? '?' : String(result), sign: '=' }
  ];

  return (
    <div className={css.desk} data-desk="">
      <div className={css.operate}>
        <ul className={css.conditions}>
          <li data-kind="rain">
            <HidroIcon name="rain" />
            <span>{t.gates.rain}</span>
            <strong>+{forecast.rain}</strong>
          </li>
          <li data-kind="demand">
            <HidroIcon name="bolt" />
            <span>{t.gates.demand}</span>
            <strong>
              {forecast.demand} <small>{t.gates.energy}</small>
            </strong>
          </li>
          <li data-kind="band">
            <HidroIcon name="target" />
            <span>{t.gates.band}</span>
            <strong>
              {BAND.low}–{BAND.high}
              <span className="u-sr-only"> ({t.gates.range})</span>
            </strong>
          </li>
        </ul>

        <p id={equationId} className="u-sr-only">
          {t.gates.equation}
        </p>
        <ul className={css.equation} aria-labelledby={equationId}>
          {terms.map(({ id, label, value, sign }) => (
            <li key={id} data-term={id} data-mark={id === 'result' && result !== null ? markOf(result) : undefined}>
              {sign && (
                <i className={css.sign} aria-hidden="true">
                  {sign}
                </i>
              )}
              <span className={css.term}>
                <small>{label}</small>
                <b>
                  {id === 'result' && result === null ? (
                    <>
                      <span aria-hidden="true">?</span>
                      <span className="u-sr-only">{t.gates.unknown}</span>
                    </>
                  ) : (
                    value
                  )}
                </b>
              </span>
            </li>
          ))}
        </ul>

        {phase !== 'failed' && (
          <>
            <div className={css.gates} role="group" aria-label={t.gates.group}>
              {GATES.map((water, i) => (
                <button
                  key={water}
                  ref={i === 0 ? gateRef : undefined}
                  type="button"
                  className={css.lever}
                  data-lever={i}
                  aria-pressed={open[i]}
                  aria-keyshortcuts={String(i + 1)}
                  aria-disabled={!operating || undefined}
                  onClick={operating ? () => onToggle(i) : undefined}
                  onKeyDown={noRepeat}
                >
                  <span className={css.slide} aria-hidden="true">
                    <span />
                  </span>
                  <span className={css['lever-name']}>{t.gates.gate(water)}</span>
                  <small aria-hidden="true">{open[i] ? t.gates.open : t.gates.closed}</small>
                </button>
              ))}
            </div>

            <div className={css.controls}>
              {canHint && (
                <button
                  type="button"
                  className={css.tool}
                  data-action="hint"
                  aria-disabled={!operating || undefined}
                  onClick={operating ? onHint : undefined}
                  onKeyDown={noRepeat}
                >
                  <HidroIcon name="hint" />
                  {t.gates.hint}
                </button>
              )}
              <button
                type="button"
                className={css.play}
                data-action="release"
                aria-describedby={statusId}
                aria-disabled={!usable || undefined}
                onClick={usable ? onRelease : undefined}
                onKeyDown={noRepeat}
              >
                <HidroIcon name="drop" />
                {t.gates.release}
              </button>
            </div>

            <p id={statusId} className={css.readout} data-ok={preview ? passes(preview) : undefined}>
              {preview
                ? `${t.live.preview(preview.after, preview.lack ? `${t.marks[preview.mark]}, ${t.gates.short}` : t.marks[preview.mark])} ${t.gates.hintOn}`
                : flow
                  ? t.gates.ready(flow)
                  : t.gates.needOne}
            </p>
          </>
        )}
      </div>
    </div>
  );
};
