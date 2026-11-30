import { useId } from 'react';

import { useLang } from '@/hooks';

import { HidroIcon } from './hidro-icons';
import { DISTRICTS, i18n } from './lib/constant';
import { HINT_AFTER, LETTERS, passes, placeOf, WRONG_MAX } from './lib/dam';

import type { HidroQuestion, State } from './types/types';

import css from './game-hidroelectrica.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: HidroQuestion;
  state: State;
  total: number;
  sizes: number[];
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, qué hay que lograr en la represa y cómo salió la maniobra. */
export const HidroCard: React.FC<Props> = ({
  question,
  state,
  total,
  sizes,
  answerRef,
  actionRef,
  onAnswer,
  onContinue,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();

  const { phase, at, options, crossed, slip, last, tries, tried, hinted, outcome, forecast, level } = state;
  const { index, slot, size } = placeOf(sizes, at);
  const district = DISTRICTS[index];
  const free = options.findIndex((_, i) => !crossed.includes(i));

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <HidroIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <HidroIcon name="check" />
        <strong>{t.correct}</strong>
        <span dangerouslySetInnerHTML={html(last.text)} />
        <span className={css.points}>+{last.points}</span>
      </p>
      {last.bonus > 0 && <p>{t.streak(last.bonus)}</p>}
      {question.explanation && <p dangerouslySetInnerHTML={html(question.explanation)} />}
    </div>
  );

  const body = () => {
    if (phase === 'wrong' && slip !== null) {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="drop">
          <p id={titleId} className={css['verdict-title']}>
            <HidroIcon name="rain" />
            {t.wrong.title}
          </p>
          <p className={css.quote}>
            {t.wrong.chosen}: <span dangerouslySetInnerHTML={html(options[slip].text)} />
          </p>
          <p className={css['verdict-text']}>{level < WRONG_MAX ? t.wrong.rose(level) : t.wrong.still(level)}</p>
          {action(t.wrong.next, onContinue)}
        </div>
      );
    }

    if (phase === 'right') {
      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome="good">
            <p id={titleId} className={css['verdict-title']}>
              <HidroIcon name="bolt" />
              {t.right.title}
            </p>
            <p className={css['verdict-text']}>{t.right.got(district)}</p>
            {action(t.right.next, onNext)}
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'gates' || phase === 'flow') {
      return (
        <>
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{phase === 'flow' ? t.flowing : t.gates.title(district)}</h3>
            {phase === 'gates' && (
              <>
                <p className={css.hint}>{t.gates.help}</p>
                {tried > 0 && !hinted && <p className={css.note}>{t.gates.again}</p>}
              </>
            )}
          </div>
          {phase === 'gates' && !tried && praise}
        </>
      );
    }

    if (phase === 'failed' && outcome && forecast) {
      const lack = outcome.lack ? t.failed.lack(outcome.flow, forecast.demand) : '';
      const wrongLevel =
        outcome.mark === 'ok'
          ? ''
          : outcome.mark === 'spill'
            ? t.failed.spill()
            : t.failed[outcome.mark](outcome.after);

      return (
        <div className={css.verdict} data-verdict="" data-outcome="warn">
          <p id={titleId} className={css['verdict-title']}>
            <HidroIcon name="warn" />
            {t.failed.title[outcome.mark]}
          </p>
          <p className={css['verdict-text']}>
            {wrongLevel}{' '}
            {wrongLevel && lack ? `${t.failed.also} ${lack.charAt(0).toLowerCase()}${lack.slice(1)}` : lack}
          </p>
          <p className={css['verdict-text']}>{t.failed.back}</p>
          {tried >= HINT_AFTER && !hinted && <p className={css.note}>{t.failed.canHint}</p>}
          {action(t.failed.next, onContinue)}
        </div>
      );
    }

    if (phase === 'lit' && outcome && passes(outcome)) {
      const whole = slot === size - 1;

      return (
        <div className={css.verdict} data-verdict="" data-outcome="good">
          <p id={titleId} className={css['verdict-title']}>
            <HidroIcon name="house" />
            {whole ? t.lit.whole(district) : t.lit.sector(district)}
            <span className={css.points}>+{state.prize + state.bonus}</span>
          </p>
          <p className={css['verdict-text']}>
            <strong>{hinted ? t.lit.hinted : tried === 1 ? t.lit.first : t.lit.later(tried)}</strong>{' '}
            {state.bonus > 0 ? t.lit.exact(state.bonus) : t.lit.level(outcome.after)}
          </p>
          <p className={css.fact}>{t.facts[at % t.facts.length]}</p>
          {action(at === total - 1 ? t.lit.report : t.lit.next, onNext)}
        </div>
      );
    }

    return (
      <>
        <div key={`q-${state.turn}`} className={css.ask} data-prompt="">
          <h3 id={titleId} dangerouslySetInnerHTML={html(question.question)} />
          <p className={css.hint}>{t.earn}</p>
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
              <HidroIcon name="bolt" />
              {t.reward[tries[question.id] ? 'retry' : 'first']}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
