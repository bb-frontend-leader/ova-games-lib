import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { LETTERS, meters, SPOTS, START } from './lib/line';
import { MetroIcon } from './metro-icons';

import type { Hit, MetroQuestion, State } from './types/types';

import css from './game-metrocable.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: MetroQuestion;
  state: State;
  total: number;
  /** Contra qué chocó la cabina en el último intento. */
  hit: Hit | null;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
  onFinish: () => void;
}

/** La consola: la pregunta, qué hay que lograr en la ladera y cómo salió la obra. */
export const MetroCard: React.FC<Props> = ({
  question,
  state,
  total,
  hit,
  answerRef,
  actionRef,
  onAnswer,
  onContinue,
  onNext,
  onFinish
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();

  const { phase, at, options, crossed, slip, last, tries, tried, spot, line } = state;
  const last_ = at === total - 1;
  const goal = last_ ? 'station' : 'tower';
  const free = options.findIndex((_, i) => !crossed.includes(i));

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <MetroIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <MetroIcon name="check" />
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
            <MetroIcon name="wind" />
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
      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome="good">
            <p id={titleId} className={css['verdict-title']}>
              <MetroIcon name="tower" />
              {t.right.title[goal]}
            </p>
            <p className={css['verdict-text']}>{t.right.got[goal]}</p>
            {action(t.right.next, onNext)}
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'site' || phase === 'build') {
      return (
        <>
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{phase === 'build' ? t.building : t.site.title[goal]}</h3>
            {phase === 'site' && (
              <>
                <p className={css.hint}>{t.site.help}</p>
                {!tried && <p className={css.note}>{t.site.tip}</p>}
              </>
            )}
          </div>
          {phase === 'site' && !tried && praise}
        </>
      );
    }

    if (phase === 'failed' && spot !== null) {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="warn">
          <p id={titleId} className={css['verdict-title']}>
            <MetroIcon name="warn" />
            {t.crashed[hit ?? 'hill']}
          </p>
          <p className={css['verdict-text']}>{t.failed.text(SPOTS[spot])}</p>
          {action(t.failed.next, onContinue)}
        </div>
      );
    }

    if (phase === 'placed') {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="good">
          <p id={titleId} className={css['verdict-title']}>
            <MetroIcon name="cabin" />
            {last_ ? t.placed.station : t.placed.tower(at + 1)}
            <span className={css.points}>+{state.prize + state.bonus}</span>
          </p>
          <p className={css['verdict-text']}>
            <strong>{tried === 1 ? t.placed.first : t.placed.later(tried)}</strong>{' '}
            {state.bonus > 0 && t.placed.eye(state.bonus)}
          </p>
          <p className={css.fact}>{t.facts[at % t.facts.length]}</p>
          {action(last_ ? t.placed.run : t.placed.next, onNext)}
        </div>
      );
    }

    if (phase === 'ride') {
      const end = line[line.length - 1].to;

      return (
        <div className={css.verdict} data-verdict="" data-outcome="good">
          <p id={titleId} className={css['verdict-title']}>
            <MetroIcon name="cabin" />
            {t.ride.title}
          </p>
          <p className={css['verdict-text']}>{state.arrived ? t.ride.arrived : t.ride.going}</p>
          <p className={css.fact}>{t.summary.text(meters(end.x - START.x), meters(START.y - end.y))}</p>
          {action(t.ride.report, onFinish)}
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
              <MetroIcon name="star" />
              {t.reward[tries[question.id] ? 'retry' : 'first']}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
