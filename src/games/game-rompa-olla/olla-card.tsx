import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { questionOf, sweetsOf } from './lib/party';
import { OllaIcon } from './olla-icons';

import type { OllaRound, State } from './types/types';

import css from './game-rompa-olla.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  round: OllaRound;
  state: State;
  roundsTotal: number;
  /** El primer botón de las ollas: ahí vuelve el foco. */
  potRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onPick: (slot: number) => void;
  onSmash: () => void;
  onPeek: () => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, una opción por olla y lo que cayó de las que se rompieron. */
export const OllaCard: React.FC<Props> = ({
  round,
  state,
  roundsTotal,
  potRef,
  actionRef,
  onPick,
  onSmash,
  onPeek,
  onContinue,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const hintId = useId();

  const { phase, queue, order, picked, last, peeking, peekUsed } = state;
  // Tras un acierto la pregunta ya salió de la cola: mientras se ve, se sigue mostrando la que se acaba de resolver
  const question = questionOf(round, phase === 'hit' || phase === 'wrong' ? last?.id : queue[0]);
  const isLast = state.at === roundsTotal - 1;
  const aiming = phase === 'aim';
  const canSmash = aiming && picked.length > 0;
  const canPeek = aiming && !peekUsed;

  const labels = (positions: number[]) =>
    positions.length ? (
      <ul>
        {positions.map((i) => (
          <li key={i} dangerouslySetInnerHTML={html(question?.answers[i].label ?? '')} />
        ))}
      </ul>
    ) : (
      <p>{t.wrong.none}</p>
    );

  const body = () => {
    if (phase === 'won') {
      return (
        <div className={css.verdict} data-ok="">
          <p id={titleId} className={css['verdict-title']}>
            <OllaIcon name="trophy" />
            {t.won.title}
            {last && <span className={css.points}>+{last.points + state.bonus}</span>}
          </p>
          <p className={css.perk}>
            <OllaIcon name="candy" />
            {state.bonus ? t.won.bonus(state.bonus) : t.won.noBonus}
          </p>
          {round.explanation && <p className={css['verdict-text']} dangerouslySetInnerHTML={html(round.explanation)} />}
          {/* Plegado: el panel queda bajo y la fiesta sigue a la vista */}
          <details className={css.review}>
            <summary>{t.won.review}</summary>
            <dl className={css.answered}>
              {round.questions.map(({ id, question: text, answers }) => (
                <div key={id}>
                  <dt dangerouslySetInnerHTML={html(text)} />
                  {answers
                    .filter((answer) => answer.state === 'success')
                    .map(({ label }) => (
                      <dd key={label} dangerouslySetInnerHTML={html(label)} />
                    ))}
                </div>
              ))}
            </dl>
          </details>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onNext} onKeyDown={noRepeat}>
              {isLast ? t.won.finish : t.won.next}
              <OllaIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    if (!question) return null;

    if ((phase === 'hit' || phase === 'wrong') && last) {
      const ok = phase === 'hit';

      return (
        <div className={css.verdict} data-ok={ok ? '' : undefined}>
          <p id={titleId} className={css['verdict-title']}>
            <OllaIcon name={ok ? 'candy' : 'drop'} />
            {ok ? t.hit.title : t.wrong.title(last.fails.length > 0)}
            {ok && <span className={css.points}>+{last.points}</span>}
          </p>
          <p className={css.quote} dangerouslySetInnerHTML={html(question.question)} />

          {ok ? (
            <>
              <div className={css.spilled} data-kind="candy">
                {labels(last.hits)}
              </div>
              {question.explanation && (
                <p className={css['verdict-text']} dangerouslySetInnerHTML={html(question.explanation)} />
              )}
            </>
          ) : (
            <>
              <div className={css.results}>
                <div className={css.spilled} data-kind="candy">
                  <p>
                    <OllaIcon name="candy" />
                    <strong>{t.wrong.sweets}</strong>
                  </p>
                  {labels(last.hits)}
                </div>
                <div className={css.spilled} data-kind="empty">
                  <p>
                    <OllaIcon name="drop" />
                    <strong>{t.wrong.empty}</strong>
                  </p>
                  {labels(last.fails)}
                </div>
              </div>
              {last.missed > 0 && <p className={css['verdict-text']}>{t.wrong.missed}</p>}
              <p className={css['verdict-text']}>{t.wrong.back}</p>
            </>
          )}

          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onContinue} onKeyDown={noRepeat}>
              {ok ? t.hit.next : t.wrong.next}
              <OllaIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    return (
      <>
        <h3
          key={`q-${question.id}-${state.turn}`}
          id={titleId}
          className={css.question}
          dangerouslySetInnerHTML={html(question.question)}
        />
        <p id={hintId} className={css.hint}>
          {peeking ? t.peeked(sweetsOf(question)) : t.several}
        </p>

        <div className={css.options} role="group" aria-label={t.answers} aria-describedby={hintId}>
          {order.map((answer, slot) => (
            // `aria-disabled` y no `disabled`: el foco no se pierde mientras caen los palazos
            <button
              key={`${question.id}-${answer}`}
              ref={slot === 0 ? potRef : undefined}
              type="button"
              className={css.option}
              data-slot={slot}
              data-answer={answer}
              aria-pressed={picked.includes(slot)}
              aria-keyshortcuts={`${slot + 1}`}
              aria-disabled={!aiming || undefined}
              onClick={aiming ? () => onPick(slot) : undefined}
              onKeyDown={noRepeat}
            >
              <span className={css.number} aria-hidden="true">
                {slot + 1}
              </span>
              <span className={css.label} dangerouslySetInnerHTML={html(question.answers[answer].label)} />
              <span className={css.box} aria-hidden="true">
                <OllaIcon name="check" />
              </span>
            </button>
          ))}
        </div>

        <div className={css.tools}>
          <p className={css.meter}>{phase === 'swinging' ? t.swinging : t.marked(picked.length)}</p>
          <button
            type="button"
            className={css.btn}
            data-variant="ghost"
            data-action="peek"
            aria-disabled={!canPeek || undefined}
            title={t.peekHelp}
            onClick={canPeek ? onPeek : undefined}
            onKeyDown={noRepeat}
          >
            <OllaIcon name="eye" />
            {t.peek}
          </button>
          <button
            type="button"
            className={css.btn}
            data-action="smash"
            aria-keyshortcuts={t.smashKey.toUpperCase()}
            aria-disabled={!canSmash || undefined}
            onClick={canSmash ? onSmash : undefined}
            onKeyDown={noRepeat}
          >
            <OllaIcon name="stick" />
            {t.smash(picked.length)}
          </button>
        </div>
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
