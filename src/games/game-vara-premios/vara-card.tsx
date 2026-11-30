import { useId } from 'react';

import { useLang } from '@/hooks';

import { questionOf } from './lib/climb';
import { CARRY_FACTOR, i18n } from './lib/constant';
import { VaraIcon } from './vara-icons';
import { PrizeBadge } from './vara-prizes';

import type { State, VaraPrize, VaraRound } from './types/types';

import css from './game-vara-premios.module.css';

interface Props {
  round: VaraRound;
  prizes: VaraPrize[];
  state: State;
  roundsTotal: number;
  canSawdust: boolean;
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onChoose: (answer: number) => void;
  onSawdust: () => void;
  onDecide: (how: 'bank' | 'carry') => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, la decisión sobre cada premio y lo que pasó en la vara. */
export const VaraCard: React.FC<Props> = ({
  round,
  prizes,
  state,
  roundsTotal,
  canSawdust,
  answerRef,
  actionRef,
  onChoose,
  onSawdust,
  onDecide,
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
  const playing = phase === 'ask' || phase === 'climbing' || phase === 'landed';
  // La primera respuesta que se puede elegir recibe el foco
  const firstOpen = order.find((answer) => answer !== discarded);
  const solved = round.questions.length - queue.length;
  const nextPrize = prizes.find((prize) => prize.level > solved);
  const offer = prizes.find((prize) => prize.id === state.offer);
  const loot = state.loot.filter((item) => item.id.startsWith(`${round.id}/`));

  const verdict = () => {
    if (phase === 'won') {
      return (
        <div className={css.verdict} data-ok="">
          <p id={titleId} className={css['verdict-title']}>
            <VaraIcon name="trophy" />
            {t.won.title}
          </p>
          {loot.length > 0 ? (
            <ul className={css.loot} aria-label={t.won.prizes}>
              {loot.map((item) => (
                <li key={item.id}>
                  <PrizeBadge icon={item.icon} className={css.badge} />
                  <span>
                    <strong>{item.label}</strong>
                    <small>{t.won.how[item.how]}</small>
                  </span>
                  <span className={css.points}>+{item.points}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={css['verdict-text']}>{t.won.none}</p>
          )}
          {round.explanation && (
            <p className={css['verdict-text']} dangerouslySetInnerHTML={{ __html: round.explanation }} />
          )}
          {/* Plegado: el panel queda bajo y la cima sigue a la vista */}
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
              <VaraIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    if (phase === 'prize' && offer) {
      const options = [
        { how: 'bank' as const, icon: 'down' as const, title: t.offer.bank, text: t.offer.bankText(offer.points) },
        {
          how: 'carry' as const,
          icon: 'bag' as const,
          title: t.offer.carry,
          text: t.offer.carryText(offer.points * CARRY_FACTOR)
        }
      ];

      return (
        <div className={css.offer}>
          <PrizeBadge icon={offer.icon} className={css['offer-badge']} />
          <h3 id={titleId} className={css['offer-title']}>
            {t.offer.title(offer.label)}
          </h3>
          <p className={css['offer-text']}>
            {last && `+${last.points} · `}
            {t.offer.text}
          </p>
          <div className={css.options}>
            {options.map(({ how, icon, title, text }, i) => (
              <button
                key={how}
                ref={i === 0 ? actionRef : undefined}
                type="button"
                className={css.option}
                data-choice={how}
                aria-keyshortcuts={`${i + 1}`}
                onClick={() => onDecide(how)}
                onKeyDown={(event) => event.repeat && event.preventDefault()}
              >
                <VaraIcon name={icon} />
                <strong>{title}</strong>
                <span>{text}</span>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (phase === 'wrong' && last && question) {
      const dropped = prizes.filter((prize) => last.dropped.includes(prize.id)).map((prize) => prize.label);

      return (
        <div className={css.verdict}>
          <p id={titleId} className={css['verdict-title']}>
            <VaraIcon name="cross" />
            {t.wrong.title}
          </p>
          <p className={css.quote} dangerouslySetInnerHTML={{ __html: question.question }} />
          <p className={css['verdict-text']}>
            {t.answered}: <strong dangerouslySetInnerHTML={{ __html: question.answers[last.answer].label }} />
          </p>
          <p className={css['verdict-text']}>{dropped.length ? t.wrong.dropped(dropped.join(', ')) : t.wrong.safe}</p>
          <p className={css['verdict-text']}>{t.wrong.text}</p>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onContinue}>
              {t.next}
              <VaraIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <section className={css.card} aria-labelledby={titleId}>
      <p className={css['card-head']}>
        <span className={css.tag}>{round.title}</span>
        <span className={css.leg}>{t.round(state.at + 1, roundsTotal)}</span>
      </p>

      {playing && question ? (
        <>
          <h3
            key={`q-${question.id}`}
            id={titleId}
            className={css.question}
            dangerouslySetInnerHTML={{ __html: question.question }}
          />

          {hinted && question.hint && (
            <p className={css.hint}>
              <VaraIcon name="sawdust" />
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
                // `aria-disabled` y no `disabled`: el foco no se pierde mientras se trepa
                <button
                  key={`${question.id}-${answer}`}
                  ref={answer === firstOpen ? answerRef : undefined}
                  type="button"
                  className={css.answer}
                  data-answer={answer}
                  data-state={picked ? (phase === 'landed' ? 'ok' : 'climbing') : undefined}
                  data-discarded={out || undefined}
                  aria-keyshortcuts={`${i + 1}`}
                  aria-disabled={!open || undefined}
                  onClick={open ? () => onChoose(answer) : undefined}
                  onKeyDown={(event) => event.repeat && event.preventDefault()}
                >
                  <span className={css.key} aria-hidden="true">
                    {picked && phase === 'landed' ? <VaraIcon name="check" /> : i + 1}
                  </span>
                  <span dangerouslySetInnerHTML={{ __html: question.answers[answer].label }} />
                  {out && <span className={css.out}>{t.discarded}</span>}
                </button>
              );
            })}
          </div>

          <div className={css.tools}>
            <p className={css.meter}>
              {phase === 'climbing'
                ? t.climbing
                : state.slipped
                  ? t.meter.slipped
                  : nextPrize && t.meter.prize(nextPrize.label, nextPrize.level - solved)}
            </p>
            <button
              type="button"
              className={css.btn}
              data-variant="ghost"
              data-action="sawdust"
              aria-disabled={!canSawdust || undefined}
              title={t.sawdustHelp}
              onClick={canSawdust ? onSawdust : undefined}
            >
              <VaraIcon name="sawdust" />
              {t.sawdust} ({state.sawdust})
            </button>
          </div>

          {/* Lo que pasó con la pregunta anterior */}
          {last?.ok && lastQuestion && (
            <div className={css.banner}>
              <VaraIcon name="check" />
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
      ) : (
        verdict()
      )}
    </section>
  );
};
