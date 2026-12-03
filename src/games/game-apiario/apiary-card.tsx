import { useId } from 'react';

import { useLang } from '@/hooks';

import { ApiaryIcon } from './apiary-icons';
import { i18n } from './lib/constant';
import { CELLS, LETTERS, SCORE } from './lib/hive';

import type { ApiaryQuestion, State } from './types/types';

import css from './game-apiario.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: ApiaryQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, cómo poner la abeja y lo que cosechó. */
export const ApiaryCard: React.FC<Props> = ({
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

  const { phase, at, options, crossed, slip, last, tries, clear, veiled, harvest, report } = state;
  const final = at === total - 1;
  const free = options.findIndex((_, i) => !crossed.includes(i));
  const retried = Boolean(tries[question.id]);

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <ApiaryIcon name="arrow" />
      </button>
    </div>
  );

  const body = () => {
    if (phase === 'wrong' && slip !== null) {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="drop">
          <p id={titleId} className={css['verdict-title']}>
            <ApiaryIcon name="warn" />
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

    if (phase === 'plan') {
      return (
        <>
          {last && (
            <div className={css.praise}>
              <p>
                <ApiaryIcon name="check" />
                <strong>{t.correct}</strong>
                <span dangerouslySetInnerHTML={html(last.text)} />
                <span className={css.points}>+{last.points}</span>
              </p>
              {last.bonus > 0 && <p>{t.streak(last.bonus)}</p>}
              {question.explanation && <p dangerouslySetInnerHTML={html(question.explanation)} />}
            </div>
          )}
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{t.plan.title}</h3>
            <p className={css.hint}>{clear ? t.plan.clear : t.plan.veiled(veiled.length)}</p>
            <p className={css.hint}>{t.plan.help}</p>
            <p className={css.note}>{t.plan.rule}</p>
            <p className={css.hint}>{t.plan.keys}</p>
          </div>
        </>
      );
    }

    if (phase === 'harvest' && harvest) {
      const drops = harvest.drops;
      const points = drops * SCORE.drop + (report?.points ?? 0);
      const tone = report ? (report.perfect ? 'good' : 'plain') : drops ? 'plain' : 'drop';
      const place = (cell: number) => t.cell.name(CELLS[cell].row + 1, CELLS[cell].col + 1);

      return (
        <div className={css.verdict} data-verdict="" data-outcome={tone}>
          <p id={titleId} className={css['verdict-title']}>
            <ApiaryIcon name={report ? (report.perfect ? 'check' : 'hive') : 'drop'} />
            {report ? t.report.panal : t.report.got(drops)}
            <span className={css.points}>+{points}</span>
          </p>
          <ul className={css.report}>
            {report && (
              <li>
                <strong>{t.report.honey(report.honey, report.best)}</strong>
              </li>
            )}
            {report && <li>{t.report.got(drops)}.</li>}
            {!report && !drops && <li>{t.report.empty}</li>}
            {report?.perfect && (
              <li>
                {t.report.perfect} {t.report.bonus} +{SCORE.perfect}
              </li>
            )}
            {report && !report.perfect && <li>{t.report.best(report.bestCells.map(place).join(' · '))}</li>}
          </ul>
          <p className={css.fact}>{t.facts[at % t.facts.length]}</p>
          {action(final ? t.report.summary : t.report.next, onNext)}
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
              <ApiaryIcon name="star" />
              {t.reward[retried ? 'retry' : 'first']}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
