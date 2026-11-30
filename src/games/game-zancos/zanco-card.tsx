import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n, KEYS } from './lib/constant';
import { pairOf } from './lib/walk';
import { ZancoIcon } from './zanco-icons';

import type { Side, State, ZancosRound } from './types/types';

import css from './game-zancos.module.css';

const SIDES: Side[] = ['left', 'right'];

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  round: ZancosRound;
  state: State;
  roundsTotal: number;
  /** La primera tarjeta sin unir del pie izquierdo: ahí vuelve el foco. */
  cardRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onPick: (side: Side, id: string) => void;
  onHand: () => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: las dos columnas de tarjetas (un pie cada una) y lo que pasó en la calle. */
export const ZancoCard: React.FC<Props> = ({
  round,
  state,
  roundsTotal,
  cardRef,
  actionRef,
  onPick,
  onHand,
  onContinue,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const columnId = useId();

  const { phase, picked, solved, last, hinted, helped } = state;
  const isLast = state.at === roundsTotal - 1;
  const lastPair = pairOf(round, last?.left);
  const first = state.leftOrder.find((id) => !solved.includes(id));
  const canHand = phase === 'pick' && !helped;

  const column = (side: Side) => {
    const order = side === 'left' ? state.leftOrder : state.rightOrder;
    const heading = (side === 'left' ? round.leftTitle : round.rightTitle) ?? t.sides[side];

    return (
      <div key={side} className={css.column} data-side={side} role="group" aria-labelledby={`${columnId}-${side}`}>
        <p id={`${columnId}-${side}`} className={css['column-title']} dangerouslySetInnerHTML={html(heading)} />

        {order.map((id, i) => {
          const pair = pairOf(round, id);
          const step = solved.indexOf(id) + 1;
          const key = KEYS[side][i];
          const marked = side === 'right' && hinted === id && !step;

          if (!pair) return null;

          return (
            // `aria-disabled` y no `disabled`: las tarjetas unidas se pueden seguir leyendo con el teclado
            <button
              key={id}
              ref={side === 'left' && id === first ? cardRef : undefined}
              type="button"
              className={css.pair}
              data-side={side}
              data-id={id}
              data-solved={step ? '' : undefined}
              data-hinted={marked || undefined}
              aria-pressed={step ? undefined : picked?.side === side && picked.id === id}
              aria-keyshortcuts={step ? undefined : key.toUpperCase()}
              aria-disabled={step ? true : undefined}
              onClick={step ? undefined : () => onPick(side, id)}
              onKeyDown={noRepeat}
            >
              <span className={css.badge} aria-hidden="true">
                {step ? (
                  <>
                    <ZancoIcon name="check" />
                    {step}
                  </>
                ) : (
                  key.toUpperCase()
                )}
              </span>
              <span className={css.label} dangerouslySetInnerHTML={html(pair[side])} />
              {step > 0 && <span className="u-sr-only">{t.solved(step)}</span>}
              {marked && (
                <>
                  <ZancoIcon name="hand" className={css.pointer} />
                  <span className="u-sr-only">{t.hinted}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  const body = () => {
    if (phase === 'won') {
      return (
        <div className={css.verdict} data-ok="">
          <p id={titleId} className={css['verdict-title']}>
            <ZancoIcon name="trophy" />
            {t.won.title}
            {last && <span className={css.points}>+{last.points + state.bonus}</span>}
          </p>
          <p className={css.perk}>
            <ZancoIcon name="balance" />
            {state.bonus ? t.won.bonus(state.bonus) : t.won.noBonus}
          </p>
          {round.explanation && <p className={css['verdict-text']} dangerouslySetInnerHTML={html(round.explanation)} />}
          {/* Plegado: el panel queda bajo y la llegada sigue a la vista */}
          <details className={css.review}>
            <summary>{t.won.review}</summary>
            <dl className={css.answered}>
              {round.pairs.map(({ id, left, right }) => (
                <div key={id}>
                  <dt dangerouslySetInnerHTML={html(left)} />
                  <dd dangerouslySetInnerHTML={html(right)} />
                </div>
              ))}
            </dl>
          </details>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onNext} onKeyDown={noRepeat}>
              {isLast ? t.won.finish : t.won.next}
              <ZancoIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    if ((phase === 'wrong' || phase === 'fallen') && last) {
      const fallen = phase === 'fallen';

      return (
        <div className={css.verdict} data-fell={fallen ? '' : undefined}>
          <p id={titleId} className={css['verdict-title']}>
            <ZancoIcon name="cross" />
            {fallen ? t.wrong.fallenTitle : t.wrong.title}
          </p>
          <p className={css['verdict-text']}>
            {t.wrong.tried} <strong dangerouslySetInnerHTML={html(lastPair?.left ?? '')} /> {t.wrong.and}{' '}
            <strong dangerouslySetInnerHTML={html(pairOf(round, last.right)?.right ?? '')} />. {t.wrong.noMatch}
          </p>
          <p className={css['verdict-text']}>{fallen ? t.wrong.fallen : t.wrong.left(state.balance)}</p>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onContinue} onKeyDown={noRepeat}>
              {fallen ? t.wrong.mount : t.wrong.next}
              <ZancoIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    return (
      <>
        <h3 id={titleId} className={css.prompt} dangerouslySetInnerHTML={html(round.prompt)} />

        <div className={css.columns}>{SIDES.map(column)}</div>

        <div className={css.tools}>
          <p className={css.meter}>{picked ? t.picked(picked.side) : t.start}</p>
          <button
            type="button"
            className={css.btn}
            data-variant="ghost"
            data-action="hand"
            aria-disabled={!canHand || undefined}
            title={t.handHelp}
            onClick={canHand ? onHand : undefined}
            onKeyDown={noRepeat}
          >
            <ZancoIcon name="hand" />
            {t.hand}
          </button>
        </div>

        {/* La última pareja que se unió. Va al final para no mover las tarjetas */}
        {last?.ok && lastPair && (
          <div key={last.left} className={css.banner}>
            <ZancoIcon name="check" />
            <p>
              <strong>
                {t.ok}
                {last.recovered && ` ${t.recovered}`}
              </strong>
              {lastPair.explanation && <span dangerouslySetInnerHTML={html(lastPair.explanation)} />}
            </p>
            <span className={css.points}>+{last.points}</span>
          </div>
        )}
      </>
    );
  };

  return (
    <section className={css.card} aria-labelledby={titleId}>
      <p className={css['card-head']}>
        <span className={css.tag}>{round.title}</span>
        <span className={css.leg}>{t.round(state.at + 1, roundsTotal)}</span>
      </p>

      {body()}
    </section>
  );
};
