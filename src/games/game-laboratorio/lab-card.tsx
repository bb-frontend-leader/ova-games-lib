import { useId } from 'react';

import { useLang } from '@/hooks';

import { LabIcon } from './lab-icons';
import { i18n } from './lib/constant';
import { LETTERS, levelOf, NEAR, SCORE } from './lib/lab';

import type { LabQuestion, State } from './types/types';

import css from './game-laboratorio.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: LabQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, qué hacer con las pipetas y lo que pasó en el matraz. */
export const LabCard: React.FC<Props> = ({
  question,
  state,
  total,
  answerRef,
  actionRef,
  onAnswer,
  onContinue,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();

  const { phase, at, options, crossed, slip, last, tries, guided, flask, poured, reaction } = state;
  const final = at === total - 1;
  const free = options.findIndex((_, i) => !crossed.includes(i));
  const retried = Boolean(tries[question.id]);

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <LabIcon name="arrow" />
      </button>
    </div>
  );

  const body = () => {
    if (phase === 'wrong' && slip !== null) {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="drop">
          <p id={titleId} className={css['verdict-title']}>
            <LabIcon name="warn" />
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

    if (phase === 'pour') {
      return (
        <>
          {last && (
            <div className={css.praise}>
              <p>
                <LabIcon name="check" />
                <strong>{t.correct}</strong>
                <span dangerouslySetInnerHTML={html(last.text)} />
                <span className={css.points}>+{last.points}</span>
              </p>
              {last.bonus > 0 && <p>{t.streak(last.bonus)}</p>}
              {question.explanation && <p dangerouslySetInnerHTML={html(question.explanation)} />}
            </div>
          )}
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{t.pour.title}</h3>
            <p className={css.hint}>{guided ? t.pour.guided : t.pour.unguided}</p>
            <p className={css.hint}>{t.pour.help}</p>
            <p className={css.note}>{t.pour.rule}</p>
            <p className={css.hint}>{t.pour.keys}</p>
          </div>
        </>
      );
    }

    if (phase === 'mix' && poured) {
      const level = levelOf(flask.pours);
      const rest = flask.target - level;
      const left = flask.size - flask.pours.length;
      const outcome = reaction?.outcome;
      const tone = outcome ? (outcome === 'exact' ? 'good' : 'drop') : 'plain';
      const progress =
        rest > 0 ? t.report.nextPour(rest, left) : rest === 0 ? t.report.onMark(left) : t.report.past(-rest);

      return (
        <div className={css.verdict} data-verdict="" data-outcome={tone}>
          <p id={titleId} className={css['verdict-title']}>
            <LabIcon name={outcome ? (outcome === 'exact' ? 'check' : 'warn') : 'drop'} />
            {outcome ? t.report.outcome[outcome].title : t.report.title(poured.dose)}
            {reaction && <span className={css.points}>+{reaction.points}</span>}
          </p>
          {reaction && <p className={css['verdict-text']}>{t.report.outcome[reaction.outcome].text(reaction.gap)}</p>}
          <ul className={css.report}>
            <li>{t.report.poured(poured.dose, poured.from, poured.to)}</li>
            {!reaction && <li>{progress}</li>}
            {reaction && reaction.outcome !== 'exact' && reaction.gap <= NEAR && <li>{t.report.near}</li>}
            {reaction?.outcome === 'exact' && (
              <li>
                {t.report.bonus} +{SCORE.exact}
              </li>
            )}
          </ul>
          <p className={css.fact}>{t.facts[at % t.facts.length]}</p>
          {action(final ? t.report.summary : reaction ? t.report.nextExperiment : t.report.next, onNext)}
        </div>
      );
    }

    return (
      <>
        <div key={`q-${state.turn}`} className={css.ask} data-prompt="">
          <h3 id={titleId} dangerouslySetInnerHTML={html(question.question)} />
          <p className={css.hint}>{t.earn[retried ? 'retry' : 'first']}</p>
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
                  {LETTERS[i]}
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
              <LabIcon name="star" />
              {t.reward[retried ? 'retry' : 'first']}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
