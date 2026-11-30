import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { LETTERS, SCORE } from './lib/top';
import { TrompoIcon } from './trompo-icons';

import type { State, TrompoQuestion } from './types/types';

import css from './game-trompo.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: TrompoQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, lo que toca hacer con el trompo y cómo salió. */
export const TrompoCard: React.FC<Props> = ({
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

  const { phase, at, options, crossed, slip, last, play } = state;
  const free = options.findIndex((_, i) => !crossed.includes(i));

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <TrompoIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <TrompoIcon name="check" />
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
            <TrompoIcon name="cross" />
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

    if (phase === 'ready' || phase === 'aim' || phase === 'throw' || phase === 'dance') {
      const title = {
        ready: t.ready.title,
        aim: t.aim.title,
        throw: t.aim.flight,
        dance: t.dance.title
      }[phase];

      return (
        <>
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{title}</h3>
            {phase === 'dance' && <p className={css.hint}>{t.dance.help}</p>}
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'result' && play) {
      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome={play.full ? 'good' : 'end'}>
            <p id={titleId} className={css['verdict-title']}>
              <TrompoIcon name={play.full ? 'cup' : 'top'} />
              {play.full ? t.result.full : t.result.end}
              <span className={css.points}>+{play.points}</span>
            </p>
            <p className={css['verdict-text']}>
              {t.throws[play.kind].replace(/!$|^¡/g, '')}. {t.result.tricks(play.done.length)}:{' '}
              {play.done.map((id) => t.tricks[id]).join(', ')}.{play.pleased && ` ${t.result.pleased}`}
              {play.full && ` ${t.result.bonus(SCORE.full)}`}
            </p>
            {action(at === total - 1 ? t.finish : t.next, onNext)}
          </div>
          {praise}
        </>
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
              <TrompoIcon name="top" />
              {t.prize}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
