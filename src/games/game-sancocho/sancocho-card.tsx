import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { LETTERS, stageOf } from './lib/kitchen';
import { SancochoIcon } from './sancocho-icons';

import type { SancochoQuestion, State } from './types/types';

import css from './game-sancocho.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: SancochoQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, qué toca echar ahora y cómo cayó cada ingrediente. */
export const SancochoCard: React.FC<Props> = ({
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

  const { phase, at, options, crossed, slip, last, serving, fire, fireMoved } = state;
  const free = options.findIndex((_, i) => !crossed.includes(i));

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <SancochoIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <SancochoIcon name="check" />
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
        <div className={css.verdict} data-verdict="" data-outcome="low">
          <p id={titleId} className={css['verdict-title']}>
            <SancochoIcon name="cross" />
            {fireMoved ? t.wrong.title : t.wrong.low}
          </p>
          <p className={css.quote}>
            {t.wrong.chosen}: <span dangerouslySetInnerHTML={html(options[slip].text)} />
          </p>
          <p className={css['verdict-text']}>{t.wrong.back}</p>
          {action(t.wrong.next, onContinue)}
        </div>
      );
    }

    if (phase === 'pick' || phase === 'toss') {
      return (
        <>
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{phase === 'pick' ? t.pick.title : t.pick.tossing}</h3>
            <p className={css.moment}>
              <SancochoIcon name="clock" />
              {t.pick.stage[stageOf(at, total)]}
            </p>
            {fireMoved && (
              <p className={css.fanned}>
                <SancochoIcon name="flame" />
                {t.pick.fanned}
              </p>
            )}
            {phase === 'pick' && <p className={css.hint}>{t.pick.hint}</p>}
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'result' && serving) {
      const { timing, ingredient, firePoints, bonus } = serving;

      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome={timing}>
            <p id={titleId} className={css['verdict-title']}>
              <SancochoIcon name={timing === 'point' ? 'pot' : 'clock'} />
              {t.result.banner[timing]}
              <span className={css.points}>+{firePoints + bonus}</span>
            </p>
            <p className={css['verdict-text']}>
              {t.result.text[timing](t.ingredients[ingredient].the)} {t.result.fire(t.fire[fire], firePoints)}
              {bonus > 0 && ` ${t.result.bonus(bonus)}`}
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
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
