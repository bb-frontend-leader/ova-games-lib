import { useId } from 'react';

import { useCanAnimate, useLang } from '@/hooks';

import { ArgollaIcon } from './argolla-icons';
import { i18n, RIBBONS, SCORE } from './lib/constant';
import { adviceFor, isSmooth, questionOf } from './lib/rides';

import type { ArgollaRound, State } from './types/types';

import css from './game-argollas.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

const ribbon = (slot: number) => ({ '--ribbon': RIBBONS[slot] }) as React.CSSProperties;

interface Props {
  round: ArgollaRound;
  state: State;
  roundsTotal: number;
  /** La primera argolla disponible: ahí vuelve el foco. */
  optionRef: React.Ref<HTMLButtonElement>;
  strikeRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (slot: number) => void;
  onAdvice: () => void;
  onStrike: () => void;
  onContinue: () => void;
  onNextRing: () => void;
  onNextRound: () => void;
}

/** La consola: la pregunta con sus argollas, el botón de ensartar y el resultado de cada carrera. */
export const ArgollaCard: React.FC<Props> = ({
  round,
  state,
  roundsTotal,
  optionRef,
  strikeRef,
  actionRef,
  onAnswer,
  onAdvice,
  onStrike,
  onContinue,
  onNextRing,
  onNextRound
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const titleId = useId();
  const hintId = useId();

  const { phase, queue, order, ruled, last, aim, press, smooth } = state;
  // Tras un acierto la pregunta ya salió de la cola: se sigue mostrando la que se resolvió
  const question = questionOf(round, phase === 'hit' || phase === 'won' ? last?.id : queue[0]);
  const isLast = state.at === roundsTotal - 1;

  /** La argolla elegida, con su número y su color. */
  const chosen = (slot: number, option: number, label: string) => (
    <div className={css.chosen} style={ribbon(slot)}>
      <span className={css.number} aria-hidden="true">
        {slot + 1}
      </span>
      <span className={css.label}>
        <strong>{label}</strong>
        <span dangerouslySetInnerHTML={html(question?.options[option].label ?? '')} />
      </span>
    </div>
  );

  const timing = last?.press && (
    <p className={css.perk} data-timing={last.press}>
      <ArgollaIcon name="target" />
      {last.press === 'clean' ? t.steadyBonus(SCORE.steady) : t.press[last.press]}
    </p>
  );

  const body = () => {
    if (phase === 'won') {
      return (
        <div className={css.verdict} data-ok="">
          <p id={titleId} className={css['verdict-title']}>
            <ArgollaIcon name="trophy" />
            {t.won.title}
            {last && <span className={css.points}>+{last.points + state.bonus}</span>}
          </p>
          {timing}
          {question?.explanation && (
            <p className={css['verdict-text']} dangerouslySetInnerHTML={html(question.explanation)} />
          )}
          <p className={css.perk}>
            <ArgollaIcon name="ring" />
            {state.bonus ? t.won.bonus(state.bonus) : t.won.noBonus}
          </p>
          {round.explanation && <p className={css['verdict-text']} dangerouslySetInnerHTML={html(round.explanation)} />}
          {/* Plegado: el panel queda bajo y la plaza sigue a la vista */}
          <details className={css.review}>
            <summary>{t.won.review}</summary>
            <dl className={css.answered}>
              {round.questions.map(({ id, question: text, options, explanation }) => (
                <div key={id}>
                  <dt dangerouslySetInnerHTML={html(text)} />
                  <dd dangerouslySetInnerHTML={html(options.find((o) => o.state === 'success')?.label ?? '')} />
                  {explanation && (
                    <dd>
                      <small dangerouslySetInnerHTML={html(explanation)} />
                    </dd>
                  )}
                </div>
              ))}
            </dl>
          </details>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onNextRound} onKeyDown={noRepeat}>
              {isLast ? t.won.finish : t.won.next}
              <ArgollaIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    if (!question) return null;

    if (phase === 'run' && aim !== null) {
      return (
        <>
          <div className={css.reins}>
            <button
              ref={strikeRef}
              type="button"
              className={css.strike}
              data-action="strike"
              aria-disabled={press !== null || undefined}
              aria-describedby={hintId}
              onClick={press === null ? onStrike : undefined}
              onKeyDown={noRepeat}
            >
              <ArgollaIcon name="lance" />
              {press === null ? t.strike : t.struck}
            </button>
            <p id={hintId} className={css.hint} data-press={press ?? undefined}>
              {press ? t.press[press] : t.cue}
            </p>
          </div>
          <h3 id={titleId} className={css.quote} dangerouslySetInnerHTML={html(question.question)} />
          {chosen(aim, order[aim], t.chosen)}
        </>
      );
    }

    if (phase === 'miss' && last && aim !== null) {
      return (
        <div className={css.verdict}>
          <p id={titleId} className={css['verdict-title']}>
            <ArgollaIcon name="cross" />
            {t.miss.title}
          </p>
          <p className={css.quote} dangerouslySetInnerHTML={html(question.question)} />
          {chosen(aim, last.option, t.chosen)}
          <p className={css['verdict-text']}>{t.miss.back}</p>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onContinue} onKeyDown={noRepeat}>
              {t.miss.next}
              <ArgollaIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    if (phase === 'hit' && last && aim !== null) {
      return (
        <div className={css.verdict} data-ok="">
          <p id={titleId} className={css['verdict-title']}>
            <ArgollaIcon name="check" />
            {t.hit.title}
            <span className={css.points}>+{last.points}</span>
          </p>
          {timing}
          {chosen(aim, last.option, t.chosen)}
          {question.explanation && (
            <p className={css['verdict-text']} dangerouslySetInnerHTML={html(question.explanation)} />
          )}
          {canAnimate && isSmooth(state.run) && (
            <p className={css.perk} data-smooth="">
              <ArgollaIcon name="flame" />
              {t.smooth}
            </p>
          )}
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onNextRing} onKeyDown={noRepeat}>
              {t.hit.next}
              <ArgollaIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    const canAdvise = !state.helpUsed && adviceFor(question, ruled) !== undefined;
    const firstFree = order.findIndex((option) => !ruled.includes(option));

    return (
      <>
        <h3
          key={`q-${question.id}-${state.turn}`}
          id={titleId}
          className={css.question}
          dangerouslySetInnerHTML={html(question.question)}
        />
        <p id={hintId} className={css.hint}>
          {smooth ? t.smooth : t.choose}
        </p>

        <div className={css.options} role="group" aria-label={t.options} aria-describedby={hintId}>
          {order.map((option, slot) => {
            const out = ruled.includes(option);

            return (
              <button
                key={`${question.id}-${option}`}
                ref={slot === firstFree ? optionRef : undefined}
                type="button"
                className={css.option}
                style={ribbon(slot)}
                data-slot={slot}
                data-option={option}
                data-ruled={out || undefined}
                aria-keyshortcuts={`${slot + 1}`}
                aria-disabled={out || undefined}
                onClick={out ? undefined : () => onAnswer(slot)}
                onKeyDown={noRepeat}
              >
                <span className={css.number} aria-hidden="true">
                  {slot + 1}
                </span>
                <span className={css.label}>
                  <span dangerouslySetInnerHTML={html(question.options[option].label)} />
                  {out && <small>{t.ruledOut}</small>}
                </span>
              </button>
            );
          })}
        </div>

        <div className={css.tools}>
          <button
            type="button"
            className={css.btn}
            data-variant="ghost"
            data-action="advice"
            aria-disabled={!canAdvise || undefined}
            title={t.adviceHelp}
            onClick={canAdvise ? onAdvice : undefined}
            onKeyDown={noRepeat}
          >
            <ArgollaIcon name="horn" />
            {t.advice}
          </button>
        </div>
      </>
    );
  };

  return (
    <section className={css.card} aria-labelledby={titleId}>
      <p className={css['card-head']}>
        <span className={css.tag}>{round.title}</span>
        <span className={css.counter}>{t.round(state.at + 1, roundsTotal)}</span>
      </p>

      {body()}
    </section>
  );
};
