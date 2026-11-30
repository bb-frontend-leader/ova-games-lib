import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n, NAPA_MIN_STALLS } from './lib/constant';
import { itemOf, napaTarget, stallName } from './lib/market';
import { PlazaIcon } from './plaza-icons';
import { Produce } from './plaza-produce';

import type { PlazaRound, State } from './types/types';

import css from './game-plaza.module.css';

interface Props {
  round: PlazaRound;
  state: State;
  roundsTotal: number;
  tokenRef: React.Ref<HTMLDivElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onDragStart: (event: React.PointerEvent<HTMLDivElement>) => void;
  onNapa: () => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: el enunciado, el producto en la mano, la ñapa y lo que pasó con cada envío. */
export const PlazaCard: React.FC<Props> = ({
  round,
  state,
  roundsTotal,
  tokenRef,
  actionRef,
  onDragStart,
  onNapa,
  onContinue,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const promptId = useId();

  const { phase, queue, last, excluded, napas } = state;
  const item = itemOf(round, queue[0]);
  // En el aire se ve igual que en la mano (así no parpadea); `onNapa` solo actúa con el producto en la mano
  const canNapa = (phase === 'pick' || phase === 'flying') && napas > 0 && napaTarget(round, state) !== null;
  const showHint = !!item?.hint && !!excluded[item.id];
  const lastItem = last ? itemOf(round, last.item) : undefined;
  const isLast = state.at === roundsTotal - 1;

  return (
    <section className={css.card} aria-labelledby={promptId}>
      <p className={css['card-head']}>
        <span className={css.tag}>
          <PlazaIcon name="basket" />
          {round.title}
        </span>
        <span className={css.leg}>{t.round(state.at + 1, roundsTotal)}</span>
      </p>

      <h3 id={promptId} className={css.prompt} dangerouslySetInnerHTML={{ __html: round.prompt }} />

      {phase === 'round' ? (
        <div className={css.verdict} data-ok="">
          <p className={css['verdict-title']}>
            <PlazaIcon name="check" />
            {t.done.title}
            {last && <span className={css.points}>+{last.points + state.roundBonus}</span>}
          </p>
          {round.explanation && (
            <p className={css['verdict-text']} dangerouslySetInnerHTML={{ __html: round.explanation }} />
          )}
          {state.roundBonus > 0 && (
            <p className={css.perk}>
              <PlazaIcon name="star" />
              {t.done.bonus(state.roundBonus)}
            </p>
          )}
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onNext}>
              {isLast ? t.done.finish : t.done.next}
              <PlazaIcon name="arrow" />
            </button>
          </div>
        </div>
      ) : phase === 'wrong' && last && lastItem ? (
        <div className={css.verdict}>
          <p className={css['verdict-title']}>
            <PlazaIcon name="cross" />
            {t.wrong.title}
          </p>
          <p className={css['verdict-text']}>{t.wrong.text(lastItem.label, stallName(round, last.stall))}</p>
          {lastItem.hint && (
            <p className={css['verdict-text']}>
              <strong>{t.hint}: </strong>
              <span dangerouslySetInnerHTML={{ __html: lastItem.hint }} />
            </p>
          )}
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onContinue}>
              {t.wrong.next}
              <PlazaIcon name="arrow" />
            </button>
          </div>
        </div>
      ) : (
        item && (
          <>
            <div className={css.hand}>
              {/* Arrastrar es un atajo para ratón y pantalla táctil: con teclado se elige el puesto */}
              <div
                ref={tokenRef}
                className={css.token}
                data-token=""
                data-flying={phase === 'flying' ? '' : undefined}
                onPointerDown={onDragStart}
              >
                <Produce key={item.id} item={item} className={css.produce} />
              </div>
              <div className={css['hand-text']}>
                <p className={css['hand-kicker']}>{t.inHand}</p>
                <p className={css['hand-label']}>{item.label}</p>
                <p className={css.note}>{t.basket(queue.length)}</p>
              </div>
              {/* Con solo dos puestos la ñapa regalaría la respuesta: no se ofrece */}
              {round.stalls.length >= NAPA_MIN_STALLS && (
                <button
                  type="button"
                  className={css.btn}
                  data-variant="ghost"
                  data-action="napa"
                  aria-disabled={!canNapa || undefined}
                  title={t.napaHelp}
                  onClick={canNapa ? onNapa : undefined}
                >
                  <PlazaIcon name="gift" />
                  {t.napa}
                  <span className={css.count}>{napas}</span>
                </button>
              )}
            </div>

            {showHint && (
              <p className={css.hint}>
                <PlazaIcon name="bulb" />
                <span>
                  <strong>{t.hint}: </strong>
                  <span dangerouslySetInnerHTML={{ __html: item.hint ?? '' }} />
                </span>
              </p>
            )}

            {/* Lo que pasó con el envío anterior; antes del primero, cómo se juega */}
            {last?.ok && lastItem ? (
              <p className={css.banner} data-ok="">
                <PlazaIcon name="check" />
                <span>
                  {t.placed(lastItem.label, stallName(round, last.stall))}
                  {last.earned && <strong> {t.earned}</strong>}
                </span>
                <span className={css.points}>+{last.points}</span>
              </p>
            ) : (
              <p className={css.banner}>{t.how}</p>
            )}
          </>
        )
      )}
    </section>
  );
};
