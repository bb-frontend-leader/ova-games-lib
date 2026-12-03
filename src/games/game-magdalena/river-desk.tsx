import { useLang } from '@/hooks';

import { i18n, routeText } from './lib/constant';
import { RiverIcon } from './river-icons';
import { Art, Crate, Sand } from './river-pieces';

import type { Journey, Phase, Side, Stop } from './types/types';

import css from './game-magdalena.module.css';

/** Una tecla sostenida no zarpa ni salta nada. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

interface Props {
  phase: Phase;
  at: number;
  total: number;
  journey: Journey;
  /** Los tramos ya navegados. */
  stops: Stop[];
  tugs: number;
  route: (Side | null)[];
  skipRef: React.Ref<HTMLButtonElement>;
  onDepart: () => void;
  onSkip: () => void;
}

/** Bajo el río: por dónde va el viaje y el mando del vapor. */
export const RiverDesk: React.FC<Props> = ({
  phase,
  at,
  total,
  journey,
  stops,
  tugs,
  route,
  skipRef,
  onDepart,
  onSkip
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const { voyage, voyages, index, ports, from, port } = journey;
  /** Los tramos navegados de este viaje. */
  const sailed = stops.filter((stop) => stop.voyage === voyage);
  const complete = route.every((side) => side !== null);

  const body = () => {
    if (phase === 'plan') {
      return (
        <div className={css.panel}>
          <p className={css.study} data-study="">
            {route.map((side, i) => (
              <span key={i} data-set={side !== null || undefined}>
                <b>{t.arm.island(i + 1)}</b> {routeText(t, [side])}
              </span>
            ))}
          </p>
          <button
            type="button"
            className={css.helm}
            data-depart=""
            aria-disabled={!complete || undefined}
            onClick={onDepart}
            onKeyDown={noRepeat}
          >
            <RiverIcon name="wheel" />
            {t.desk.depart}
          </button>
        </div>
      );
    }

    if (phase === 'sail') {
      return (
        <div className={css.panel}>
          <p className={css.study}>{t.desk.sailing}</p>
          <button ref={skipRef} type="button" className={css.helm} data-skip="" onClick={onSkip} onKeyDown={noRepeat}>
            <RiverIcon name="skip" />
            {t.desk.skip}
          </button>
        </div>
      );
    }

    // Cómo salió el tramo lo cuenta la tarjeta
    if (phase === 'port' || phase === 'done') return null;

    const { legend } = t.desk;

    return (
      <ul className={css.legend}>
        <li>
          <Art className={css['legend-art']} box="-36 -26 72 52">
            <rect x="-34" y="-24" width="68" height="48" rx="18" fill="#175a6b" />
          </Art>
          <span>
            <b>{legend.deep}</b>
            <small>{legend.deepHint}</small>
          </span>
        </li>
        <li>
          <Art className={css['legend-art']} box="-36 -26 72 52">
            <rect x="-34" y="-24" width="68" height="48" rx="18" fill="#7a9c6c" />
            <g transform="scale(0.5)">
              <Sand depth={1} />
            </g>
          </Art>
          <span>
            <b>{legend.sand}</b>
            <small>{legend.sandHint}</small>
          </span>
        </li>
        <li>
          <Art className={css['legend-art']} box="-18 -18 36 36">
            <Crate />
          </Art>
          <span>
            <b>{legend.dock}</b>
            <small>{legend.dockHint}</small>
          </span>
        </li>
      </ul>
    );
  };

  return (
    <div className={css.desk} data-desk="">
      <div className={css.status}>
        <p className={css['status-name']}>
          <small>
            {t.desk.voyage(voyage + 1, voyages)} · {t.desk.stretch(at + 1, total)}
          </small>
          <strong>{t.desk.to(from, port)}</strong>
        </p>
        {/* Un punto por puerto del viaje */}
        <div className={css.stops} aria-hidden="true">
          {ports.map((name, i) => {
            const stop = sailed[i];

            return (
              <i
                key={name}
                data-now={(i === index && !stop) || undefined}
                data-result={stop ? (stop.perfect ? 'full' : stop.grounded ? 'ground' : 'part') : undefined}
              />
            );
          })}
        </div>
        <p className={css['status-note']}>{t.desk.tugs(tugs)}</p>
      </div>

      {body()}
    </div>
  );
};
