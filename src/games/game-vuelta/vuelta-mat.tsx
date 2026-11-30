import { useLang } from '@/hooks';

import { i18n, JERSEY, METERS } from './lib/constant';
import { costOf, MAX_ENERGY, MOVE_IDS, MOVES, standings } from './lib/race';
import { VueltaIcon } from './vuelta-icons';

import type { ByRider, MoveId, Phase, Segment } from './types/types';

import css from './game-vuelta.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

/** El perfil de la etapa: dónde se sube, dónde están los premios y por qué tramo se va. */
const Profile: React.FC<{ stage: Segment[]; at: number; over: boolean }> = ({ stage, at, over }) => {
  const lang = useLang();
  const t = i18n[lang];
  const heights = stage.reduce(
    (list, { terrain }) => [
      ...list,
      Math.max(0, list[list.length - 1] + (terrain === 'climb' ? 2 : terrain === 'descent' ? -3 : 0))
    ],
    [0]
  );
  const top = Math.max(4, ...heights);
  const x = (i: number) => 8 + (i * 584) / stage.length;
  const y = (i: number) => 52 - (heights[i] / top) * 34;
  const line = heights.map((_, i) => `${x(i)},${y(i)}`).join(' ');
  const here = over ? stage.length : at;
  const { terrain, prize } = stage[at];

  return (
    <div className={css.profile}>
      <svg viewBox="0 0 600 62" aria-hidden="true" focusable="false">
        {!over && <rect x={x(at)} y="2" width={584 / stage.length} height="58" rx="4" fill="#ffffff" opacity="0.2" />}
        <polygon points={`8,58 ${line} 592,58`} fill="#35b45a" />
        <polyline points={line} fill="none" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" />
        {stage.map(({ prize: flag }, i) =>
          flag ? (
            <g key={i} transform={`translate(${x(i + 1)} ${y(i + 1)})`}>
              <path d="M0 0v-15" stroke="#ffffff" strokeWidth="3" />
              <path
                d={flag === 'finish' ? 'M-1-15h-15v10h15Z' : 'm-1-15-13 5 13 5Z'}
                fill={flag === 'finish' ? '#ffffff' : '#ff6a5e'}
              />
              {flag === 'finish' && <path d="M-16-15h5v5h-5ZM-11-10h5v5h-5ZM-6-15h5v5h-5Z" fill="#14233b" />}
            </g>
          ) : null
        )}
        <circle cx={x(here)} cy={y(here)} r="7" fill="#ffd400" stroke="#14233b" strokeWidth="3" />
      </svg>
      <p className={css['profile-text']}>
        {t.profile(at + 1, stage.length, t.stretch(t.terrain[terrain], prize ? t.prize[prize] : undefined))}
      </p>
    </div>
  );
};

interface Props {
  phase: Phase;
  stage: Segment[];
  at: number;
  distance: ByRider<number>;
  moves: ByRider<MoveId>;
  energy: number;
  /** La jugada elegida, mientras se pedalea. */
  chosen?: MoveId;
  /** La primera jugada: ahí llega el foco. */
  firstRef: React.Ref<HTMLButtonElement>;
  onMove: (move: MoveId) => void;
}

/** Bajo la carretera: las jugadas cuando toca decidir; el resto del tiempo el perfil y la clasificación. */
export const VueltaMat: React.FC<Props> = ({ phase, stage, at, distance, moves, energy, chosen, firstRef, onMove }) => {
  const lang = useLang();
  const t = i18n[lang];

  if (phase === 'move' || phase === 'ride') {
    const open = phase === 'move';
    const { terrain } = stage[at];

    return (
      <div className={css.mat} data-mat="move">
        <div className={css.tank} aria-hidden="true">
          <VueltaIcon name="energy" />
          {Array.from({ length: MAX_ENERGY }, (_, i) => (
            <span key={i} data-full={i < energy || undefined} />
          ))}
        </div>
        <div className={css.moves} role="group" aria-label={t.move.moves}>
          {MOVE_IDS.map((move, i) => {
            const cost = costOf(move, terrain);
            const short = open && cost > energy;

            return (
              <button
                key={move}
                ref={i === 0 ? firstRef : undefined}
                type="button"
                className={css.move}
                data-move={move}
                data-picked={(!open && chosen === move) || undefined}
                data-short={short || undefined}
                aria-keyshortcuts={`${i + 1}`}
                aria-disabled={!open || short || undefined}
                onClick={open && !short ? () => onMove(move) : undefined}
                onKeyDown={noRepeat}
              >
                <span className={css.key} aria-hidden="true">
                  {i + 1}
                </span>
                <VueltaIcon name={move} className={css['move-icon']} />
                <span className={css['move-name']}>{t.move.names[move]}</span>
                <span className={css['move-gain']}>{t.move.gain(MOVES[move].gain * METERS)}</span>
                <span className={css['move-cost']}>
                  {short ? `${t.move.cost(cost)} · ${t.move.short}` : t.move.cost(cost)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const order = standings(distance, moves);

  return (
    <div className={css.mat} data-mat="race">
      <Profile stage={stage} at={at} over={phase === 'done'} />
      <ol className={css.table} aria-label={t.standings}>
        {order.map((rider, i) => {
          const gap = (distance[order[0]] - distance[rider]) * METERS;

          return (
            <li key={rider} data-me={rider === 'me' || undefined}>
              <b>{t.ordinal(i + 1)}</b>
              <span className={css.dot} style={{ background: JERSEY[rider] }} aria-hidden="true" />
              <span className={css.who}>{t.riders[rider]}</span>
              <span className={css.gap}>{i === 0 ? t.leader : gap ? t.behind(gap) : t.level}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
