import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { LETTERS, SCORE } from './lib/wind';
import { WindIcon } from './wind-icons';

import type { State, WindQuestion } from './types/types';

import css from './game-eolico.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: WindQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
  onFinish: () => void;
}

/** La libreta de obra: la pregunta, las instrucciones para ubicar el molino y cómo quedó. */
export const WindCard: React.FC<Props> = ({
  question,
  state,
  total,
  answerRef,
  actionRef,
  onAnswer,
  onContinue,
  onNext,
  onFinish
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();

  const { phase, at, options, crossed, slip, last, tries, big, build, sector } = state;
  const final = at === total - 1;
  const free = options.findIndex((_, i) => !crossed.includes(i));

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <WindIcon name="arrow" />
      </button>
    </div>
  );

  const body = () => {
    if (phase === 'wrong' && slip !== null) {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="drop">
          <p id={titleId} className={css['verdict-title']}>
            <WindIcon name="wind" />
            {t.wrong.title}
          </p>
          <p className={css.quote}>
            {t.wrong.chosen}: <span dangerouslySetInnerHTML={html(options[slip].text)} />
          </p>
          <p className={css['verdict-text']}>{t.wrong.text}</p>
          {action(t.wrong.next, onContinue)}
        </div>
      );
    }

    if (phase === 'right') {
      const size = big ? 'big' : 'mid';

      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome={big ? 'good' : 'plain'}>
            <p id={titleId} className={css['verdict-title']}>
              <WindIcon name="turbine" />
              {t.right.title[size]}
            </p>
            <p className={css['verdict-text']}>{t.right.got[size]}</p>
            {action(t.right.next, onNext)}
          </div>
          {last && (
            <div className={css.praise}>
              <p>
                <WindIcon name="check" />
                <strong>{t.correct}</strong>
                <span dangerouslySetInnerHTML={html(last.text)} />
                <span className={css.points}>+{last.points}</span>
              </p>
              {last.bonus > 0 && <p>{t.streak(last.bonus)}</p>}
              {question.explanation && <p dangerouslySetInnerHTML={html(question.explanation)} />}
            </div>
          )}
        </>
      );
    }

    if (phase === 'place' || phase === 'rise') {
      return (
        <div className={css.ask} data-prompt="">
          <h3 id={titleId}>{t.place.title}</h3>
          <p className={css.hint}>{t.place.help}</p>
          <p className={css.note}>{t.desk.wake}</p>
          <p className={css.hint}>{t.place.keys}</p>
        </div>
      );
    }

    if (phase === 'built' && build) {
      const done = build.sector;
      const none = build.gain <= 0;
      const tone = none ? 'drop' : build.best ? 'good' : 'plain';

      return (
        <div className={css.verdict} data-verdict="" data-outcome={tone}>
          <p id={titleId} className={css['verdict-title']}>
            <WindIcon name={none ? 'warn' : 'check'} />
            {t.built[none ? 'worse' : build.best ? 'best' : 'done']}
            <span className={css.points}>+{build.points}</span>
          </p>
          <ul className={css.report}>
            <li>{t.built.power(build.power)}</li>
            {build.loss > 0 && <li>{t.built.lost(build.loss)}</li>}
            {build.victims.map(({ number, loss }) => (
              <li key={number}>{t.built.victim(number, loss)}</li>
            ))}
            <li>
              <strong>{t.built.gain(build.gain)}</strong>
            </li>
          </ul>
          <p className={css['verdict-text']}>
            {build.best ? (
              <strong>
                {t.built.bonus} +{SCORE.best}
              </strong>
            ) : (
              t.built.other
            )}
          </p>

          {done && (
            <div className={css.goal} data-met={done.met || undefined}>
              <p>
                <WindIcon name="flag" />
                <strong>{done.met ? t.sector.met : t.sector.short(done.goal - done.total)}</strong>
                {done.met && (
                  <span className={css.points}>
                    {t.sector.bonus} +{SCORE.goal}
                  </span>
                )}
              </p>
              <p>{t.sector.total(done.total, done.goal)}</p>
            </div>
          )}

          <p className={css.fact}>{t.facts[at % t.facts.length]}</p>
          {action(final ? t.sector.light : done ? t.sector.goTo(sector + 2) : t.sector.next, onNext)}
        </div>
      );
    }

    if (phase === 'dusk') {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="good">
          <p id={titleId} className={css['verdict-title']}>
            <WindIcon name="bolt" />
            {t.dusk.title}
          </p>
          <p className={css['verdict-text']}>{state.lit ? t.dusk.arrived : t.dusk.going}</p>
          <p className={css.fact}>
            {t.summary.text(
              state.sectors.reduce((sum, item) => sum + item.turbines.length, 0),
              state.sectors.reduce((sum, item) => sum + item.total, 0)
            )}
          </p>
          {action(t.dusk.report, onFinish)}
        </div>
      );
    }

    return (
      <>
        <div key={`q-${state.turn}`} className={css.ask} data-prompt="">
          <h3 id={titleId} dangerouslySetInnerHTML={html(question.question)} />
          <p className={css.hint}>{t.earn[tries[question.id] ? 'retry' : 'first']}</p>
        </div>
        <div className={css.answers} role="group" aria-label={t.answers}>
          {options.map((option, i) => {
            const out = crossed.includes(i);

            return (
              <button
                key={`${question.id}-${i}`}
                ref={i === free ? answerRef : undefined}
                type="button"
                className={css.answer}
                data-answer={i}
                data-crossed={out || undefined}
                aria-keyshortcuts={`${i + 1} ${LETTERS[i]}`}
                aria-disabled={out || undefined}
                onClick={out ? undefined : () => onAnswer(i)}
                onKeyDown={noRepeat}
              >
                <span className={css.letter} aria-hidden="true">
                  <b>{LETTERS[i]}</b>
                </span>
                <span dangerouslySetInnerHTML={html(option.text)} />
                {out && <span className="u-sr-only">, {t.crossed}</span>}
              </button>
            );
          })}
        </div>
      </>
    );
  };

  return (
    <section className={css.card} aria-labelledby={titleId}>
      {(phase === 'ask' || phase === 'wrong') && (
        <>
          <p className={css['card-head']}>
            <span className={css.tag}>{t.questionOf(at + 1, total)}</span>
            <span className={css.reward}>
              <WindIcon name="star" />
              {t.reward[tries[question.id] ? 'retry' : 'first']}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
