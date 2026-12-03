import { useLang } from '@/hooks';

import { DiveIcon } from './dive-icons';
import { Portrait } from './dive-pieces';
import { i18n } from './lib/constant';
import { ALBUM, BOTTOM, DEPTHS, DOWN, GAUGE, RESERVE, riskOf, SCORE, UP, wayOf } from './lib/dive';

import type { Move, Phase, Sighting, Species, Water } from './types/types';

import css from './game-buceo.module.css';

/** Una tecla sostenida no baja un nivel tras otro. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const percent = (air: number) => `${Math.max(0, Math.min(1, air / GAUGE)) * 100}%`;

interface Props {
  phase: Phase;
  air: number;
  depth: number;
  water: Water;
  seen: Sighting[];
  rescue: boolean;
  album: Species[];
  downRef: React.Ref<HTMLButtonElement>;
  upRef: React.Ref<HTMLButtonElement>;
  onMove: (move: Move) => void;
}

/** Bajo la escena: la bitácora de especies o, durante la inmersión, el manómetro y los mandos. */
export const DiveDesk: React.FC<Props> = ({
  phase,
  air,
  depth,
  water,
  seen,
  rescue,
  album,
  downRef,
  upRef,
  onMove
}) => {
  const lang = useLang();
  const t = i18n[lang];

  if (phase !== 'choose' && phase !== 'sink' && phase !== 'rise') {
    return (
      <div className={css.desk} data-desk="">
        <div className={css.log}>
          <p className={css['log-name']}>
            <small>{t.desk.log}</small>
            <strong>{t.desk.count(album.length)}</strong>
          </p>
          <ul className={css.shelf} aria-hidden="true">
            {ALBUM.map((species) => (
              <li key={species} data-found={album.includes(species) || undefined}>
                <Portrait species={species} hidden={!album.includes(species)} className={css.thumb} />
              </li>
            ))}
          </ul>
          <p className="u-sr-only">{album.map((species) => t.species[species]).join(', ')}</p>
        </div>
      </div>
    );
  }

  const busy = phase !== 'choose';
  const down = wayOf(depth, air, 'down');
  const up = wayOf(depth, air, 'up');
  const next = Math.min(BOTTOM, depth + 1);
  const danger = depth < BOTTOM ? riskOf(depth, air) : null;
  const arrival = air - UP[depth];
  const last = seen[seen.length - 1];

  const readout = () => {
    if (phase === 'sink') return t.desk.sinking;
    if (phase === 'rise') return rescue ? t.desk.sharing : depth > 1 ? t.desk.stopping : t.desk.rising;
    if (!depth || !last) return t.desk.start;

    return [t.desk.water[water], t.desk.photo(t.species[last.species], SCORE.level[last.level])]
      .filter(Boolean)
      .join(' ');
  };

  const moves = [
    {
      move: 'up' as const,
      ref: upRef,
      way: up,
      name: t.desk.up,
      // En una emergencia no hay cuentas: se sube con el aire de la pareja
      detail: rescue ? t.desk.shared : up === 'open' ? t.desk.upCost(arrival) : t.desk.ways.top,
      chip: !rescue && up === 'open' ? t.desk.keep[arrival >= RESERVE ? 'safe' : 'low'] : null,
      tone: arrival >= RESERVE ? 'safe' : 'low',
      key: 'ArrowUp'
    },
    {
      move: 'down' as const,
      ref: downRef,
      way: down,
      name: depth < BOTTOM ? t.desk.down(DEPTHS[next]) : t.desk.bottom,
      detail: down === 'open' ? t.desk.downCost(...DOWN[next]) : t.desk.ways[down],
      chip: down === 'open' && danger ? t.desk.safety(danger.safety, danger.risk) : null,
      tone: danger?.safety,
      key: 'ArrowDown'
    }
  ];

  return (
    <div className={css.desk} data-desk="">
      <div className={css.operate}>
        <div className={css.gauge}>
          <p className={css['gauge-value']}>
            <small>{t.desk.air}</small>
            <strong>{t.desk.bar(air)}</strong>
          </p>
          <div className={css.meter}>
            <div className={css.track} aria-hidden="true">
              <span className={css.fill} data-low={air < RESERVE || undefined} style={{ width: percent(air) }} />
              <span className={css.zone} style={{ width: percent(RESERVE) }} />
              {depth > 0 && <span className={css.need} style={{ left: percent(UP[depth]) }} />}
            </div>
            <p className={css.scale}>
              <span className={css['scale-reserve']}>{t.desk.reserve}</span>
              {depth > 0 && <span className={css['scale-need']}>{t.desk.toSurface(UP[depth])}</span>}
            </p>
          </div>
        </div>

        <p className={css.readout} data-tone={phase === 'choose' && water === 'current' && depth ? 'bad' : undefined}>
          {readout()}
        </p>

        <div className={css.moves} role="group" aria-label={t.desk.group}>
          {moves.map(({ move, ref, way, name, detail, chip, tone, key }) => (
            <button
              key={move}
              ref={ref}
              type="button"
              className={css.move}
              data-move={move}
              aria-keyshortcuts={key}
              aria-disabled={busy || way !== 'open' || undefined}
              data-closed={way !== 'open' || undefined}
              onClick={() => onMove(move)}
              onKeyDown={noRepeat}
            >
              <DiveIcon name={move} className={css.arrow} />
              <span className={css['move-name']}>{name}</span>
              <span className={css['move-detail']}>{detail}</span>
              {chip && (
                <span className={css.chip} data-tone={tone}>
                  {chip}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
