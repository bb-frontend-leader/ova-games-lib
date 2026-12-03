import { useLang } from '@/hooks';

import { MOVES, rowOf, STEPS, wayOf } from './lib/bore';
import { i18n } from './lib/constant';
import { TunnelIcon } from './tunnel-icons';

import type { Move, Phase, Radar, Stretch } from './types/types';

import css from './game-tuneladora.module.css';

/** Hasta cuántos tramos se dibujan como puntos; con más, una barra. */
const DOTS = 16;
const ARROWS = { '-1': 'up', '0': 'ahead', '1': 'down' } as const;
const KEYS = { '-1': 'ArrowUp', '0': 'ArrowRight', '1': 'ArrowDown' } as const;

/** Una tecla sostenida no excava un anillo tras otro. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

interface Props {
  phase: Phase;
  at: number;
  total: number;
  /** Tramos ya terminados. */
  built: number;
  stretch: Stretch;
  route: number[];
  radar: Radar;
  /** El primer movimiento posible: ahí va el foco. */
  steerRef: React.Ref<HTMLButtonElement>;
  onSteer: (move: Move) => void;
}

/** Bajo la escena: el avance de la obra o, mientras se excava, los mandos de la máquina. */
export const TunnelDesk: React.FC<Props> = ({ phase, at, total, built, stretch, route, radar, steerRef, onSteer }) => {
  const lang = useLang();
  const t = i18n[lang];

  if (phase !== 'steer' && phase !== 'move') {
    const current = Math.min(total, at + 1);

    return (
      <div className={css.desk} data-desk="">
        <div className={css.status}>
          <p className={css['status-name']}>
            <small>{t.status.label}</small>
            <strong>{t.status.stretch(current, total)}</strong>
          </p>
          <div className={css.road} aria-hidden="true">
            <span>{t.status.from}</span>
            {total <= DOTS ? (
              <ol className={css.stops}>
                {Array.from({ length: total }, (_, i) => (
                  <li key={i} data-state={i < built ? 'done' : i === at ? 'now' : 'next'} />
                ))}
              </ol>
            ) : (
              <span className={css.bar}>
                <span style={{ width: `${(built / total) * 100}%` }} />
              </span>
            )}
            <span>{t.status.to}</span>
          </div>
          <p className="u-sr-only">{t.status.built(built, total)}</p>
        </div>
      </div>
    );
  }

  const moving = phase === 'move';
  const open = (move: Move) => wayOf(stretch, route, move) === 'open';
  const first = ([0, -1, 1] as Move[]).find(open) ?? 0;
  const row = rowOf(stretch, route);
  /** El anillo recién excavado (mientras la máquina avanza todavía no se cuenta). */
  const bored = moving ? route.length - 1 : route.length;
  const last = bored ? stretch.cells[bored - 1][route[bored - 1]] : null;

  return (
    <div className={css.desk} data-desk="">
      <div className={css.operate}>
        <div className={css.meter}>
          <p className={css.ring}>{t.steer.ring(Math.min(STEPS, route.length + (moving ? 0 : 1)))}</p>
          <ol className={css.pips} aria-hidden="true">
            {Array.from({ length: STEPS }, (_, step) => (
              <li
                key={step}
                data-ground={step < bored ? stretch.cells[step][route[step]] : undefined}
                data-now={step === bored || undefined}
              />
            ))}
          </ol>
          <p className={css.radar} data-radar={radar}>
            <TunnelIcon name="radar" />
            {t.steer.radar[radar]}
          </p>
        </div>

        <p className={css.readout} data-ground={moving ? undefined : (last ?? undefined)}>
          {moving ? t.steer.boring : last ? t.bored[last] : t.steer[stretch.exit === null ? 'start' : 'startExit']}
        </p>

        <div className={css.moves} role="group" aria-label={t.steer.group}>
          {MOVES.map((move) => {
            const way = wayOf(stretch, route, move);
            const ground = way === 'open' ? stretch.cells[route.length][row + move] : null;
            const goal = ground && route.length === STEPS - 1 && stretch.exit === row + move;
            const what = goal ? t.steer.exit : ground ? t.ground[ground] : t.steer.ways[way as 'edge'];
            const long = ground ? what : t.steer.waysLong[way as 'edge'];

            return (
              <button
                key={move}
                ref={move === first ? steerRef : undefined}
                type="button"
                className={css.move}
                data-move={move}
                aria-label={`${t.steer.moves[`${move}`]}: ${long}`}
                aria-keyshortcuts={KEYS[`${move}`]}
                aria-disabled={moving || way !== 'open' || undefined}
                data-closed={way !== 'open' || undefined}
                onClick={() => onSteer(move)}
                onKeyDown={noRepeat}
              >
                <TunnelIcon name={ARROWS[`${move}`]} className={css.arrow} />
                <span className={css['move-name']}>{t.steer.moves[`${move}`]}</span>
                <span className={css.chip} data-ground={goal ? 'exit' : (ground ?? 'closed')}>
                  {what}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
