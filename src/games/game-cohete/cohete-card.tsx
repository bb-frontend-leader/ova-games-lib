import { useId } from 'react';

import { useLang } from '@/hooks';

import { CoheteIcon } from './cohete-icons';
import { i18n } from './lib/constant';
import { LAUNCHES, LETTERS, statsOf } from './lib/rocket';

import type { CoheteQuestion, State } from './types/types';

import css from './game-cohete.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: CoheteQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
  onAdjust: () => void;
}

/** La consola: la pregunta, qué hacer con la pieza, cómo quedó el cohete y hasta dónde llegó. */
export const CoheteCard: React.FC<Props> = ({
  question,
  state,
  total,
  answerRef,
  actionRef,
  onAnswer,
  onContinue,
  onNext,
  onAdjust
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();

  const { phase, at, options, crossed, slip, last, placed, parts, booster, flight, launches, tries } = state;
  const free = options.findIndex((_, i) => !crossed.includes(i));
  /** La pieza que se gana con esta pregunta: nueva solo si todavía no se ha fallado. */
  const prize = tries[question.id] ? 'retry' : 'fine';
  const number = (value: number) => value.toLocaleString(t.locale);
  const stats = statsOf(parts, booster, total);
  const left = LAUNCHES - launches;

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <CoheteIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <CoheteIcon name="check" />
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
            <CoheteIcon name="cross" />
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

    if (phase === 'fit') {
      return (
        <>
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{t.fit.title}</h3>
            <p className={css.hint}>{t.fit.help}</p>
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'result' && placed) {
      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome="good">
            <p id={titleId} className={css['verdict-title']}>
              <CoheteIcon name="check" />
              {t.result[placed.kind]}
              {placed.points > 0 && <span className={css.points}>+{placed.points}</span>}
            </p>
            <p className={css['verdict-text']}>{t.result.numbers(number(stats.thrust), number(stats.capacity))}</p>
            {(placed.boosted || placed.bonus > 0) && (
              <p className={css.tip}>
                <CoheteIcon name="star" />
                {placed.boosted ? t.result.booster : t.result.bonus(placed.bonus)}
              </p>
            )}
            <p className={css.fact}>{t.facts[at % t.facts.length]}</p>
            {action(at === total - 1 ? t.toFuel : t.next, onNext)}
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'fuel' || phase === 'flight') {
      const grounded = phase === 'fuel' && flight && !flight.lifted;

      return (
        <>
          {grounded && (
            <div className={css.verdict} data-verdict="" data-outcome="warn">
              <p className={css['verdict-title']}>
                <CoheteIcon name="warn" />
                {t.fuel.grounded}
              </p>
              <p className={css['verdict-text']}>
                {t.fuel.groundedText(number(stats.dry + flight.fuel), number(stats.thrust))}
              </p>
            </div>
          )}
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{phase === 'flight' ? t.fuel.launching : t.fuel.title}</h3>
            {phase === 'fuel' && (
              <p className={css.hint}>
                {t.fuel.help} {t.fuel.attempts(left)}
              </p>
            )}
          </div>
        </>
      );
    }

    if (phase === 'landed' && flight) {
      const to = t.destinations[flight.destination];
      const moon = flight.destination === 5;
      const retry = flight.further && left > 0;
      const tip = moon
        ? t.landed.moon
        : flight.zone === 'lazy'
          ? t.landed.lazy
          : flight.further
            ? t.landed.further
            : t.landed.max;

      return (
        <div className={css.verdict} data-verdict="" data-outcome={flight.destination >= 3 ? 'good' : 'warn'}>
          <p id={titleId} className={css['verdict-title']}>
            <CoheteIcon name="rocket" />
            {to.to}
            {flight.points > 0 && <span className={css.points}>+{flight.points}</span>}
          </p>
          <p className={css['verdict-text']}>
            {tip} {retry && t.fuel.attempts(left)}
          </p>
          <div className={css.actions}>
            {retry && (
              <button ref={actionRef} type="button" className={css.btn} onClick={onAdjust} onKeyDown={noRepeat}>
                {t.landed.again}
                <CoheteIcon name="fuel" />
              </button>
            )}
            <button
              ref={retry ? undefined : actionRef}
              type="button"
              className={css.btn}
              data-variant={retry ? 'ghost' : undefined}
              data-report=""
              onClick={onNext}
              onKeyDown={noRepeat}
            >
              {t.landed.report}
              <CoheteIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    return (
      <>
        <div key={`q-${state.turn}`} className={css.ask} data-prompt="">
          <h3 id={titleId} dangerouslySetInnerHTML={html(question.question)} />
          <p className={css.hint}>{t.earn[prize]}</p>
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
            <span className={css.reward} data-quality={prize}>
              <CoheteIcon name={prize === 'fine' ? 'star' : 'warn'} />
              {t.qualities[prize]}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
