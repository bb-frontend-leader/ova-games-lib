import { useId } from 'react';

import { useLang } from '@/hooks';

import { AvesIcon } from './aves-icons';
import { LETTERS, SCORE, stampOf } from './lib/birds';
import { i18n } from './lib/constant';

import type { AvesQuestion, State } from './types/types';

import css from './game-aves.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: AvesQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, lo que toca hacer con la cámara y cómo salió la foto. */
export const AvesCard: React.FC<Props> = ({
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

  const { phase, at, options, crossed, slip, last, spots, guide, pick, shot } = state;
  const free = options.findIndex((_, i) => !crossed.includes(i));
  const aimed = pick === null ? null : spots[pick];

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <AvesIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <AvesIcon name="check" />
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
            <AvesIcon name="cross" />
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

    if (phase === 'search' || phase === 'focus') {
      return (
        <>
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{t[phase].title}</h3>
            <p className={css.hint}>{t[phase].help}</p>
            {phase === 'search' && guide !== null && (
              <p className={css.tip}>
                <AvesIcon name="guide" />
                {t.search.guide(guide + 1)}
              </p>
            )}
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'result' && aimed && shot) {
      const stamp = stampOf(aimed, shot);
      const good = stamp === 'fresh' || stamp === 'again';
      const text = [
        t.result.was(aimed.kind === 'bird' ? t.birds[aimed.id].name : t.decoys[aimed.id].name),
        aimed.kind === 'decoy' ? '' : shot.quality === 'blurry' ? t.result.lost : t.result[shot.quality],
        shot.fresh ? t.result.bonus(SCORE.fresh) : '',
        shot.complete ? t.result.album(SCORE.album) : ''
      ];

      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome={good ? 'good' : 'end'}>
            <p id={titleId} className={css['verdict-title']}>
              <AvesIcon name={good ? 'camera' : 'cross'} />
              {t.result[stamp]}
              <span className={css.points}>+{shot.points}</span>
            </p>
            <p className={css['verdict-text']}>{text.filter(Boolean).join(' ')}</p>
            {aimed.kind === 'bird' && <p className={css.fact}>{t.birds[aimed.id].fact}</p>}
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
              <AvesIcon name="camera" />
              {t.prize}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
