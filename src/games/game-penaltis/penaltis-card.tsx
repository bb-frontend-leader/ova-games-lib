import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { LETTERS } from './lib/shootout';
import { PenaltisIcon } from './penaltis-icons';

import type { State, Tanda } from './types/types';

import css from './game-penaltis.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  tanda: Tanda;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, la indicación para cobrar y cómo terminó cada disparo. */
export const PenaltisCard: React.FC<Props> = ({
  tanda,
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

  const { phase, kick, options, crossed, slip, last, shot, goals, stops, bonus } = state;
  const question = tanda.questions[kick];
  const over = kick === tanda.questions.length - 1;
  const free = options.findIndex((_, i) => !crossed.includes(i));

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <PenaltisIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: sigue a la vista mientras se cobra. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <PenaltisIcon name="check" />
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
        <div className={css.verdict} data-outcome="saved">
          <p id={titleId} className={css['verdict-title']}>
            <PenaltisIcon name="cross" />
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

    if (phase === 'aim' || phase === 'shot') {
      return (
        <>
          {praise}
          <div key="aim" className={css.ask} data-prompt="">
            <p className={css.where}>{t.aim.kicker}</p>
            <h3 id={titleId}>{phase === 'shot' ? t.kicking : t.aim.question}</h3>
            {state.golden ? (
              <p className={css.golden}>
                <PenaltisIcon name="star" />
                {t.aim.golden}
              </p>
            ) : (
              <>
                <p className={css.tell}>{t.lean[state.lean]}</p>
                <p className={css.hint}>{t.aim.hint}</p>
              </>
            )}
          </div>
        </>
      );
    }

    if (phase === 'result' && shot) {
      const outcome = t.result[shot.outcome];
      const icon = ({ goal: 'ball', saved: 'cross', post: 'post' } as const)[shot.outcome];
      const label = !over ? t.next : state.at === total - 1 ? t.finish : t.nextTanda;

      return (
        <>
          {praise}
          <div className={css.verdict} data-outcome={shot.outcome}>
            <p id={titleId} className={css['verdict-title']}>
              <PenaltisIcon name={icon} />
              {outcome.title}
              {state.goalPoints > 0 && <span className={css.points}>+{state.goalPoints}</span>}
            </p>
            <p className={css['verdict-text']}>{outcome.text}</p>
            {over && (
              <p className={css.final}>
                <PenaltisIcon name="whistle" />
                <span>
                  {t.tanda.title(goals, stops)}{' '}
                  {bonus ? t.tanda.win(bonus) : goals === stops ? t.tanda.tie : t.tanda.lose}
                </span>
              </p>
            )}
            {action(label, onNext)}
          </div>
        </>
      );
    }

    return (
      <>
        <div key={`q-${state.turn}`} className={css.ask} data-prompt="">
          <p className={css.where}>{t.kickOf(kick + 1, tanda.questions.length)}</p>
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
      <p className={css['card-head']}>
        <span className={css.tag}>{total > 1 ? t.round(state.at + 1, total) : t.title}</span>
      </p>

      {body()}
    </section>
  );
};
