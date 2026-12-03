import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n, mishapsOf, routeText } from './lib/constant';
import { LETTERS, SCORE } from './lib/river';
import { RiverIcon } from './river-icons';

import type { RiverQuestion, State } from './types/types';

import css from './game-magdalena.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: RiverQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, cómo trazar la ruta y cómo salió el tramo. */
export const RiverCard: React.FC<Props> = ({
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

  const { phase, at, options, crossed, slip, last, tries, clear, towed, report } = state;
  const final = at === total - 1;
  const free = options.findIndex((_, i) => !crossed.includes(i));

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <RiverIcon name="arrow" />
      </button>
    </div>
  );

  const body = () => {
    if (phase === 'wrong' && slip !== null) {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="drop">
          <p id={titleId} className={css['verdict-title']}>
            <RiverIcon name="warn" />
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
      const kind = clear ? 'clear' : 'murky';

      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome={clear ? 'good' : 'plain'}>
            <p id={titleId} className={css['verdict-title']}>
              <RiverIcon name="wheel" />
              {t.right.title[kind]}
            </p>
            <p className={css['verdict-text']}>{t.right.got[kind]}</p>
            {action(t.right.next, onNext)}
          </div>
          {last && (
            <div className={css.praise}>
              <p>
                <RiverIcon name="check" />
                <strong>{t.correct}</strong>
                <span dangerouslySetInnerHTML={html(last.text)} />
                <span className={css.points}>+{last.points}</span>
              </p>
              {last.bonus > 0 && <p>{t.streak(last.bonus)}</p>}
              {towed && <p>{t.tug}</p>}
              {question.explanation && <p dangerouslySetInnerHTML={html(question.explanation)} />}
            </div>
          )}
        </>
      );
    }

    if (phase === 'plan' || phase === 'sail') {
      const planning = phase === 'plan';

      return (
        <div className={css.ask} data-prompt="">
          <h3 id={titleId}>{planning ? t.plan.title : t.sail.title}</h3>
          <p className={css.hint}>{planning ? t.plan.help : t.sail.text}</p>
          <p className={css.note}>{t.plan.rule}</p>
          {planning && <p className={css.hint}>{t.plan.keys}</p>}
        </div>
      );
    }

    if (phase === 'port' && report) {
      const mishaps = mishapsOf(t, report);
      const tone = report.perfect ? 'good' : report.grounded ? 'drop' : 'plain';

      return (
        <div className={css.verdict} data-verdict="" data-outcome={tone}>
          <p id={titleId} className={css['verdict-title']}>
            <RiverIcon name={report.perfect ? 'check' : report.grounded ? 'warn' : 'box'} />
            {report.perfect ? t.report.full : t.report.arrived(report.port)}
            <span className={css.points}>+{report.points}</span>
          </p>
          <ul className={css.report}>
            <li>
              <strong>{t.report.delivered(report.delivered, report.best)}</strong>
            </li>
            {mishaps.length ? mishaps.map((mishap) => <li key={mishap}>{mishap}</li>) : <li>{t.report.noGround}</li>}
            {!report.perfect && <li>{t.report.best(routeText(t, report.bestRoute))}</li>}
            {report.perfect && (
              <li>
                {t.report.bonus} +{SCORE.perfect}
              </li>
            )}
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
              <RiverIcon name="star" />
              {t.reward[tries[question.id] ? 'retry' : 'first']}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
