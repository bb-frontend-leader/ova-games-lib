import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { ANSWER_TO, LETTERS } from './lib/match';
import { YermisIcon } from './yermis-icons';

import type { State, YermisQuestion } from './types/types';

import css from './game-yermis.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: YermisQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, lo que pasó con el pelotazo y el grito de «Yermis». */
export const YermisCard: React.FC<Props> = ({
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

  const { phase, at, options, crossed, slip, last, shot } = state;
  const free = options.findIndex((_, i) => !crossed.includes(i));
  const final = at === total - 1;

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <YermisIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <YermisIcon name="check" />
        <strong>{t.correct}</strong>
        <span dangerouslySetInnerHTML={html(last.text)} />
        <span className={css.points}>+{last.points}</span>
      </p>
      {question.explanation && <p dangerouslySetInnerHTML={html(question.explanation)} />}
    </div>
  );

  const body = () => {
    if (phase === 'wrong' && slip !== null) {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="drop">
          <p id={titleId} className={css['verdict-title']}>
            <YermisIcon name="cap" />
            {t.wrong.title}
          </p>
          <p className={css.quote}>
            {t.wrong.chosen}: <span dangerouslySetInnerHTML={html(options[slip].text)} />
          </p>
          <p className={css['verdict-text']}>{t.wrong.back}</p>
          {action(t.wrong.next, onContinue)}
        </div>
      );
    }

    if (phase === 'dodge' || phase === 'throw') {
      return (
        <>
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{phase === 'dodge' ? t.dodge.title : t.flight}</h3>
            {phase === 'dodge' && <p className={css.hint}>{t.dodge.how}</p>}
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'result' && shot) {
      const title = !shot.safe ? t.result.hit : shot.move === 'catch' ? t.result.caught : t.result.safe;

      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome={shot.safe ? 'good' : 'hit'}>
            <p id={titleId} className={css['verdict-title']}>
              <YermisIcon name={shot.safe ? 'tower' : 'cross'} />
              {title}
              {shot.points > 0 && <span className={css.points}>+{shot.points}</span>}
            </p>
            {shot.safe ? (
              <p className={css['verdict-text']}>
                {t.result.stacked(shot.caps)}
                {shot.bonus > 0 && ` ${t.result.bonus(shot.bonus)}`}
              </p>
            ) : (
              <p className={css['verdict-text']}>
                {t.result.was(t.look[shot.look], t.result.verbs[ANSWER_TO[shot.look]])}{' '}
                {final ? t.result.lastLeft : t.result.left}
              </p>
            )}
            {action(final ? t.finish : t.next, onNext)}
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'yermis') {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="good">
          <p id={titleId} className={css['verdict-title']}>
            <YermisIcon name="tower" />
            {t.yermis.title}
          </p>
          <p className={css['verdict-text']}>{total === 1 ? t.yermis.one : t.yermis.text(total)}</p>
          {action(t.yermis.next, onNext)}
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
              <YermisIcon name="cap" />
              {t.prize}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
