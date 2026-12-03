import { useId } from 'react';

import { useLang } from '@/hooks';

import { damageText, i18n } from './lib/constant';
import { countOf, LETTERS, SCORE } from './lib/net';
import { NetIcon } from './net-icons';
import { Art, Intrude } from './net-pieces';

import type { Enemy, GuardQuestion, State } from './types/types';

import css from './game-guardianes.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: GuardQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, qué trae la oleada y cómo salió. */
export const NetCard: React.FC<Props> = ({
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

  const { phase, at, options, crossed, slip, last, tries, strong, report, network, wave } = state;
  const final = at === total - 1;
  const free = options.findIndex((_, i) => !crossed.includes(i));

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <NetIcon name="arrow" />
      </button>
    </div>
  );

  /** Quiénes vienen en la oleada y cómo es cada uno. */
  const intel = (list: Enemy[]) => (
    <ul className={css.intel}>
      {countOf(list).map(({ enemy, count }) => (
        <li key={enemy}>
          <Art className={css['intel-art']}>
            <Intrude enemy={enemy} />
          </Art>
          <span>
            <b>{t.enemies[enemy].count(count)}</b> {t.enemies[enemy].about}
          </span>
        </li>
      ))}
    </ul>
  );

  const body = () => {
    if (phase === 'wrong' && slip !== null) {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="drop">
          <p id={titleId} className={css['verdict-title']}>
            <NetIcon name="warn" />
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
      const size = strong ? 'strong' : 'plain';

      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome={strong ? 'good' : 'plain'}>
            <p id={titleId} className={css['verdict-title']}>
              <NetIcon name="shield" />
              {t.right.title[size]}
            </p>
            <p className={css['verdict-text']}>{t.right.got[size]}</p>
            {action(t.right.next, onNext)}
          </div>
          {last && (
            <div className={css.praise}>
              <p>
                <NetIcon name="check" />
                <strong>{t.correct}</strong>
                <span dangerouslySetInnerHTML={html(last.text)} />
                <span className={css.points}>+{last.points}</span>
              </p>
              {last.bonus > 0 && <p>{t.streak(last.bonus)}</p>}
              {state.repaired > 0 && <p>{t.repaired(state.repaired)}</p>}
              {question.explanation && <p dangerouslySetInnerHTML={html(question.explanation)} />}
            </div>
          )}
        </>
      );
    }

    if (phase === 'place') {
      return (
        <div className={css.ask} data-prompt="">
          <h3 id={titleId}>{t.place.title}</h3>
          <p className={css.hint}>{t.place.help}</p>
          <p className={css.note}>{t.place.boost}</p>
          {intel(state.waves[wave])}
          <p className={css.hint}>{t.place.keys}</p>
        </div>
      );
    }

    if (phase === 'wave') {
      return (
        <div className={css.ask} data-prompt="">
          <h3 id={titleId}>{t.wave.title}</h3>
          <p className={css.hint}>{t.wave.text}</p>
          {intel(state.waves[wave])}
        </div>
      );
    }

    if (phase === 'report' && report) {
      const done = report.network;
      const tone = report.clean ? 'good' : done?.safe ? 'plain' : 'drop';

      return (
        <div className={css.verdict} data-verdict="" data-outcome={tone}>
          <p id={titleId} className={css['verdict-title']}>
            <NetIcon name={report.clean ? 'check' : 'warn'} />
            {report.clean ? t.report.clean : t.report.passed(report.passed.length)}
            <span className={css.points}>+{report.points}</span>
          </p>
          <ul className={css.report}>
            <li>{t.report.stopped(report.stopped, report.intruders.length)}</li>
            <li>
              <strong>{damageText(t, report, state.health)}</strong>
            </li>
            {report.clean && (
              <li>
                {t.report.bonus} +{SCORE.clean}
              </li>
            )}
          </ul>

          {done && (
            <div className={css.goal} data-safe={done.safe || undefined}>
              <p>
                <NetIcon name="shield" />
                <strong>{done.safe ? t.report.safe : t.report.open}</strong>
                {done.safe && <span className={css.points}>+{SCORE.safe}</span>}
              </p>
              <p>{t.report.network(done.health)}</p>
            </div>
          )}

          <p className={css.fact}>{t.facts[at % t.facts.length]}</p>
          {action(final ? t.report.summary : done ? t.report.goTo(network + 2) : t.report.next, onNext)}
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
              <NetIcon name="star" />
              {t.reward[tries[question.id] ? 'retry' : 'first']}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
