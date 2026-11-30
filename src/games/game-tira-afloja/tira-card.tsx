import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { questionOf, slackOf } from './lib/rope';
import { TiraIcon } from './tira-icons';

import type { State, TiraRound } from './types/types';

import css from './game-tira-afloja.module.css';

interface Props {
  round: TiraRound;
  state: State;
  roundsTotal: number;
  canAdvice: boolean;
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onChoose: (answer: number) => void;
  onAdvice: () => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta con sus respuestas y lo que pasó con la cuerda. */
export const TiraCard: React.FC<Props> = ({
  round,
  state,
  roundsTotal,
  canAdvice,
  answerRef,
  actionRef,
  onChoose,
  onAdvice,
  onContinue,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();

  const { phase, queue, order, last, choice, hinted, discarded } = state;
  // Tras un acierto la pregunta ya salió de la cola: mientras se ve, se sigue mostrando la que se acaba de resolver
  const question = questionOf(round, phase === 'landed' ? last?.id : queue[0]);
  const lastQuestion = questionOf(round, last?.id);
  const isLast = state.at === roundsTotal - 1;
  const playing = phase === 'ask' || phase === 'pulling' || phase === 'landed';
  // La primera respuesta que se puede elegir recibe el foco
  const firstOpen = order.find((answer) => answer !== discarded);

  return (
    <section className={css.card} aria-labelledby={titleId}>
      <p className={css['card-head']}>
        <span className={css.tag}>
          <TiraIcon name="rope" />
          {round.title}
        </span>
        <span className={css.leg}>
          {t.round(state.at + 1, roundsTotal)} · {t.rival}: <strong>{round.rival}</strong>
        </span>
      </p>

      {phase === 'won' ? (
        <div className={css.verdict} data-ok="">
          <p id={titleId} className={css['verdict-title']}>
            <TiraIcon name="trophy" />
            {t.won.title(round.rival)}
            {last && <span className={css.points}>+{last.points + state.roundBonus}</span>}
          </p>
          {round.explanation && (
            <p className={css['verdict-text']} dangerouslySetInnerHTML={{ __html: round.explanation }} />
          )}
          {state.roundBonus > 0 && (
            <p className={css.perk}>
              <TiraIcon name="star" />
              {t.won.bonus(state.roundBonus)}
            </p>
          )}
          {/* Plegado: el panel queda bajo y la caída del rival sigue a la vista, también en celular */}
          <details className={css.review}>
            <summary>{t.won.review}</summary>
            <dl className={css.answered}>
              {round.questions.map(({ id, question: text, answers }) => (
                <div key={id}>
                  <dt dangerouslySetInnerHTML={{ __html: text }} />
                  <dd dangerouslySetInnerHTML={{ __html: answers.find((a) => a.state === 'success')?.label ?? '' }} />
                </div>
              ))}
            </dl>
          </details>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onNext}>
              {isLast ? t.won.finish : t.won.next}
              <TiraIcon name="arrow" />
            </button>
          </div>
        </div>
      ) : phase === 'wrong' && last && question ? (
        <div className={css.verdict} data-held={last.held ? '' : undefined}>
          <p id={titleId} className={css['verdict-title']}>
            <TiraIcon name={last.held ? 'shield' : 'cross'} />
            {t.wrong[state.mud ? 'mud' : last.held ? 'held' : 'pull'].title}
          </p>
          <p className={css.quote} dangerouslySetInnerHTML={{ __html: question.question }} />
          <p className={css['verdict-text']}>
            {t.answered}: <strong dangerouslySetInnerHTML={{ __html: question.answers[last.answer].label }} />
          </p>
          <p className={css['verdict-text']}>{t.wrong[state.mud ? 'mud' : last.held ? 'held' : 'pull'].text}</p>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onContinue}>
              {state.mud ? t.up : t.next}
              <TiraIcon name="arrow" />
            </button>
          </div>
        </div>
      ) : (
        playing &&
        question && (
          <>
            <h3
              key={`q-${question.id}`}
              id={titleId}
              className={css.question}
              dangerouslySetInnerHTML={{ __html: question.question }}
            />

            {hinted && question.hint && (
              <p className={css.hint}>
                <TiraIcon name="bulb" />
                <span>
                  <strong>{t.hint}: </strong>
                  <span dangerouslySetInnerHTML={{ __html: question.hint }} />
                </span>
              </p>
            )}

            <div className={css.answers} role="group" aria-label={t.choose}>
              {order.map((answer, i) => {
                const out = answer === discarded;
                const open = phase === 'ask' && !out;
                const picked = phase !== 'ask' && choice === answer;

                return (
                  // `aria-disabled` y no `disabled`: el foco no se pierde mientras se forcejea
                  <button
                    key={`${question.id}-${answer}`}
                    ref={answer === firstOpen ? answerRef : undefined}
                    type="button"
                    className={css.answer}
                    data-answer={answer}
                    data-state={picked ? (phase === 'landed' ? 'ok' : 'pulling') : undefined}
                    data-discarded={out || undefined}
                    aria-keyshortcuts={`${i + 1}`}
                    aria-disabled={!open || undefined}
                    onClick={open ? () => onChoose(answer) : undefined}
                    onKeyDown={(event) => event.repeat && event.preventDefault()}
                  >
                    <span className={css.key} aria-hidden="true">
                      {picked && phase === 'landed' ? <TiraIcon name="check" /> : i + 1}
                    </span>
                    <span dangerouslySetInnerHTML={{ __html: question.answers[answer].label }} />
                    {out && <span className={css.out}>{t.discarded}</span>}
                  </button>
                );
              })}
            </div>

            <div className={css.tools}>
              <p className={css.meter}>
                {phase === 'pulling' ? t.pulling : t.meter(queue.length, slackOf(round, state.rope, state.backup))}
              </p>
              <button
                type="button"
                className={css.btn}
                data-variant="ghost"
                data-action="advice"
                aria-disabled={!canAdvice || undefined}
                title={t.adviceHelp}
                onClick={canAdvice ? onAdvice : undefined}
              >
                <TiraIcon name="bulb" />
                {t.advice}
              </button>
            </div>

            {/* Lo que pasó con la pregunta anterior */}
            {last?.ok && lastQuestion && (
              <div className={css.banner}>
                <TiraIcon name="check" />
                <p>
                  <strong>
                    {t.ok}
                    {last.earned && ` ${t.earned}`}
                  </strong>
                  {lastQuestion.explanation && <span dangerouslySetInnerHTML={{ __html: lastQuestion.explanation }} />}
                </p>
                <span className={css.points}>+{last.points}</span>
              </div>
            )}
          </>
        )
      )}
    </section>
  );
};
