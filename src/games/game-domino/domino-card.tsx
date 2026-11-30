import { useId } from 'react';

import { useLang } from '@/hooks';

import { DominoIcon } from './domino-icons';
import { needOf, tileOf, whisperTargets } from './lib/chain';
import { i18n, PIP_COLORS } from './lib/constant';

import type { DominoRound, State } from './types/types';

import css from './game-domino.module.css';

interface Props {
  round: DominoRound;
  state: State;
  roundsTotal: number;
  actionRef: React.Ref<HTMLButtonElement>;
  onPlay: (tile: string) => void;
  onDragStart: (event: React.PointerEvent<HTMLButtonElement>) => void;
  onWhisper: () => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: el tema de la mesa, las fichas en la mano, el soplo y lo que pasó con cada jugada. */
export const DominoCard: React.FC<Props> = ({
  round,
  state,
  roundsTotal,
  actionRef,
  onPlay,
  onDragStart,
  onWhisper,
  onContinue,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const promptId = useId();

  const { phase, hand, end, last, excluded, whispers, chain } = state;
  const need = needOf(state, end);
  const lastPair = chain.find((pair) => pair.id === last?.pair);
  // En el aire se ve igual que antes (así no parpadea); `onWhisper` solo actúa cuando se puede jugar
  const canWhisper = (phase === 'pick' || phase === 'flying') && whispers > 0 && whisperTargets(state).length > 0;
  const isLast = state.at === roundsTotal - 1;

  return (
    <section className={css.card} aria-labelledby={promptId}>
      <p className={css['card-head']}>
        <span className={css.tag}>
          <DominoIcon name="link" />
          {round.title}
        </span>
        <span className={css.leg}>{t.round(state.at + 1, roundsTotal)}</span>
      </p>

      <h3 id={promptId} className={css.prompt} dangerouslySetInnerHTML={{ __html: round.prompt }} />

      {phase === 'round' ? (
        <div className={css.verdict} data-ok="">
          <p className={css['verdict-title']}>
            <DominoIcon name="star" />
            {t.done.title}
            {last && <span className={css.points}>+{last.points + state.roundBonus}</span>}
          </p>
          {round.explanation && (
            <p className={css['verdict-text']} dangerouslySetInnerHTML={{ __html: round.explanation }} />
          )}
          <ol className={css.links} aria-label={t.done.links}>
            {chain.map((pair, i) => (
              <li key={pair.id}>
                <span
                  className={css['link-number']}
                  style={{ '--pip': PIP_COLORS[i % PIP_COLORS.length] } as React.CSSProperties}
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <span>
                  <strong>{pair.term}:</strong> {pair.definition}
                </span>
              </li>
            ))}
          </ol>
          {state.roundBonus > 0 && (
            <p className={css.perk}>
              <DominoIcon name="check" />
              {t.done.bonus(state.roundBonus)}
            </p>
          )}
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onNext}>
              {isLast ? t.done.finish : t.done.next}
              <DominoIcon name="arrow" />
            </button>
          </div>
        </div>
      ) : phase === 'wrong' ? (
        <div className={css.verdict}>
          <p className={css['verdict-title']}>
            <DominoIcon name="cross" />
            {t.wrong.title}
          </p>
          <p className={css['verdict-text']}>{t.wrong.text}</p>
          {lastPair?.hint && (
            <p className={css['verdict-text']}>
              <strong>{t.hint}: </strong>
              <span dangerouslySetInnerHTML={{ __html: lastPair.hint }} />
            </p>
          )}
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onContinue}>
              {t.wrong.next}
              <DominoIcon name="arrow" />
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className={css['hand-head']}>
            {need && (
              <p className={css.ask}>
                {t.ask[end]}: <strong>«{need.text.replace(/\.$/, '')}»</strong>
              </p>
            )}
            <button
              type="button"
              className={css.btn}
              data-variant="ghost"
              data-action="whisper"
              aria-disabled={!canWhisper || undefined}
              title={t.whisperHelp}
              onClick={canWhisper ? onWhisper : undefined}
            >
              <DominoIcon name="whisper" />
              {t.whisper}
              <span className={css.count}>{whispers}</span>
            </button>
          </div>

          {/* La mitad que cuenta para el extremo en juego se resalta en todas las fichas */}
          <ul className={css.hand} data-end={end} aria-label={t.hand}>
            {hand.map((id) => {
              const tile = tileOf(state, id);
              const out = need ? excluded[need.pair.id]?.[id] : undefined;

              if (!tile) return null;

              const name = t.play[end](t.tile(tile.definition, tile.term));

              return (
                <li key={`${round.id}-${id}`}>
                  <button
                    type="button"
                    className={css.tile}
                    data-tile={id}
                    data-excluded={out}
                    data-flying={(phase === 'flying' && state.chosen === id) || undefined}
                    aria-label={out ? `${name} ${t.excluded[out]}` : name}
                    aria-disabled={phase !== 'pick' || !!out || undefined}
                    onClick={phase === 'pick' && !out ? () => onPlay(id) : undefined}
                    onPointerDown={phase === 'pick' && !out ? onDragStart : undefined}
                    // Dejar Enter presionado no debe ir jugando las fichas siguientes
                    onKeyDown={(event) => event.repeat && event.preventDefault()}
                  >
                    {(['definition', 'term'] as const).map((half) => (
                      <span
                        key={half}
                        className={css.half}
                        data-half={half}
                        data-cap={tile[half] === null || undefined}
                      >
                        <span className={css['half-kind']}>{tile[half] === null ? t.half.cap : t.half[half]}</span>
                        {tile[half] === null ? (
                          <DominoIcon name="star" className={css['cap-star']} />
                        ) : (
                          <span className={css['half-text']}>{tile[half]}</span>
                        )}
                      </span>
                    ))}
                    {out && (
                      <span className={css.out} aria-hidden="true">
                        <DominoIcon name={out === 'wrong' ? 'cross' : 'whisper'} />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Lo que pasó con la jugada anterior; antes de la primera, cómo se juega */}
          {last?.ok && lastPair ? (
            <p className={css.banner} data-ok="">
              <DominoIcon name="check" />
              <span>
                {t.joined(lastPair.term)}
                {last.earned && <strong> {t.earned}</strong>}
              </span>
              <span className={css.points}>+{last.points}</span>
            </p>
          ) : (
            <p className={css.banner}>{t.how}</p>
          )}
        </>
      )}
    </section>
  );
};
