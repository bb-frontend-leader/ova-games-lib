import { useId } from 'react';

import { useLang } from '@/hooks';

import { CocaIcon } from './coca-icons';
import { i18n } from './lib/constant';
import { LETTERS } from './lib/swing';

import type { CocaQuestion, State } from './types/types';

import css from './game-coca.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: CocaQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, cómo lanzar y lo que pasó con la bola. */
export const CocaCard: React.FC<Props> = ({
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

  const { phase, at, options, crossed, slip, last, shot, trick } = state;
  const free = options.findIndex((_, i) => !crossed.includes(i));

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <CocaIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <CocaIcon name="check" />
        <strong>{t.correct}</strong>
        <span dangerouslySetInnerHTML={html(last.text)} />
        <span className={css.points}>+{last.points}</span>
      </p>
      {question.explanation && <p dangerouslySetInnerHTML={html(question.explanation)} />}
    </div>
  );

  /** Un encabezado y una instrucción. */
  const prompt = (title: string, hint?: string) => (
    <div className={css.ask} data-prompt="">
      <h3 id={titleId}>{title}</h3>
      {hint && <p className={css.hint}>{hint}</p>}
    </div>
  );

  const body = () => {
    if (phase === 'wrong' && slip !== null) {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="tangle">
          <p id={titleId} className={css['verdict-title']}>
            <CocaIcon name="knot" />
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

    if (phase === 'aim') {
      return (
        <>
          {prompt(t.aim.title, t.aim.how)}
          {praise}
        </>
      );
    }

    if (phase === 'swing' || phase === 'flight') {
      return (
        <>
          {phase === 'swing' ? prompt(t.swing.title(t.tricks[trick]), t.swing.how) : prompt(t.tricks[trick])}
          {praise}
        </>
      );
    }

    if (phase === 'result' && shot) {
      const name = t.tricks[shot.trick];
      const title = shot.caught
        ? shot.trick === 'world'
          ? t.result.world
          : t.result.caught
        : shot.mode === 'rhythm'
          ? t.result.early
          : t.result.missed;

      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome={shot.caught ? 'good' : 'miss'}>
            <p id={titleId} className={css['verdict-title']}>
              <CocaIcon name={shot.caught ? 'cup' : 'cross'} />
              {title}
              {shot.points > 0 && <span className={css.points}>+{shot.points}</span>}
            </p>
            <p className={css['verdict-text']}>
              {shot.caught ? t.result.caughtText(name) : t.result.missedText(name)}
              {shot.bonus > 0 && ` ${t.result.bonus(shot.bonus)}`}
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
              <CocaIcon name="throw" />
              {t.prize}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
