import { useId } from 'react';

import { useLang } from '@/hooks';

import { CarnavalIcon } from './carnaval-icons';
import { COLORS, i18n } from './lib/constant';
import { LETTERS, painted, PARTS, strokesFor } from './lib/parade';

import type { CarnavalQuestion, State } from './types/types';

import css from './game-carnaval.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: CarnavalQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, cómo pintar y lo que quedó pintado. */
export const CarnavalCard: React.FC<Props> = ({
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

  const { phase, at, options, crossed, slip, last, paint, turnStrokes } = state;
  const free = options.findIndex((_, i) => !crossed.includes(i));

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <CarnavalIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <CarnavalIcon name="check" />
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
        <div className={css.verdict} data-verdict="" data-outcome="spill">
          <p id={titleId} className={css['verdict-title']}>
            <CarnavalIcon name="drop" />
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

    if (phase === 'paint' || phase === 'brush') {
      return (
        <>
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{t.paint.title}</h3>
            <p className={css.hint}>{painted(paint) === PARTS.length ? t.paint.retouch : t.paint.how}</p>
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'result') {
      const gained = turnStrokes.reduce((sum, { points }) => sum + points, 0);

      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome="good">
            <p id={titleId} className={css['verdict-title']}>
              <CarnavalIcon name="brush" />
              {t.result.list}
              {gained > 0 && <span className={css.points}>+{gained}</span>}
            </p>
            <ul className={css.strokes}>
              {turnStrokes.map(({ part, color, wished, golden }, i) => (
                <li key={i}>
                  <span className={css.swatch} style={{ background: COLORS[color] }} aria-hidden="true" />
                  {t.result.stroke(t.parts[part], t.colors[color])}
                  {wished && (
                    <span className={css.bonus}>
                      <CarnavalIcon name="star" />
                      {t.result.wished}
                    </span>
                  )}
                  {golden && (
                    <span className={css.bonus}>
                      <CarnavalIcon name="sparkle" />
                      {t.result.glitter}
                    </span>
                  )}
                </li>
              ))}
            </ul>
            {action(at === total - 1 ? t.finish : t.next, onNext)}
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'parade') {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="good">
          <p id={titleId} className={css['verdict-title']}>
            <CarnavalIcon name="float" />
            {t.done}
          </p>
          <p className={css['verdict-text']}>{t.parade.text}</p>
          {action(t.parade.next, onNext)}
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
            <span className={css.tag}>{t.stretchOf(at + 1, total)}</span>
            <span className={css.reward}>
              <CarnavalIcon name="brush" />
              {t.prize(strokesFor(at, total))}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
