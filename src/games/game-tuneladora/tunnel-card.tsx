import { useId } from 'react';

import { useLang } from '@/hooks';

import { LETTERS, RING, STEPS, tally } from './lib/bore';
import { i18n } from './lib/constant';
import { TunnelIcon } from './tunnel-icons';

import type { State, TunnelQuestion } from './types/types';

import css from './game-tuneladora.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: TunnelQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
  onFinish: () => void;
}

/** La consola: la pregunta, lo que muestra el radar y cómo salió cada tramo. */
export const TunnelCard: React.FC<Props> = ({
  question,
  state,
  total,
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

  const { phase, at, options, crossed, slip, last, tries, stretch, route, radar } = state;
  const final = at === total - 1;
  const free = options.findIndex((_, i) => !crossed.includes(i));

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <TunnelIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <TunnelIcon name="check" />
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
            <TunnelIcon name="warn" />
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
          <div className={css.verdict} data-verdict="" data-outcome={radar === 'full' ? 'good' : 'plain'}>
            <p id={titleId} className={css['verdict-title']}>
              <TunnelIcon name="radar" />
              {t.right.title[radar]}
            </p>
            <p className={css['verdict-text']}>
              {t.right.got[radar]} {stretch.exit !== null && <strong>{t.right.exit}</strong>}
            </p>
            {action(t.right.next, onNext)}
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'steer' || phase === 'move') {
      return (
        <>
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{t.steer.title}</h3>
            <p className={css.hint}>{stretch.exit === null ? t.steer.help : t.steer.helpExit}</p>
            <p className={css.note}>{t.steer.tip}</p>
          </div>
          {!route.length && praise}
        </>
      );
    }

    if (phase === 'dug') {
      const hits = tally(stretch, route);
      const clean = !(hits.rock + hits.water);

      return (
        <div className={css.verdict} data-verdict="" data-outcome={clean ? 'good' : 'plain'}>
          <p id={titleId} className={css['verdict-title']}>
            <TunnelIcon name={clean ? 'check' : 'drill'} />
            {clean ? t.dug.clean : t.dug.hit}
            <span className={css.points}>+{state.prize}</span>
          </p>
          <p className={css['verdict-text']}>
            <strong>{clean ? t.dug.cleanText : t.dug.hits(hits.rock, hits.water)}</strong> {t.dug.samples(hits.sample)}
          </p>
          <p className={css.fact}>{t.facts[at % t.facts.length]}</p>
          {action(final ? t.dug.out : t.dug.next, onNext)}
        </div>
      );
    }

    if (phase === 'drive') {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="good">
          <p id={titleId} className={css['verdict-title']}>
            <TunnelIcon name="portal" />
            {t.drive.title}
          </p>
          <p className={css['verdict-text']}>{state.arrived ? t.drive.arrived : t.drive.going}</p>
          <p className={css.fact}>{t.summary.text(total * STEPS * RING)}</p>
          {action(t.drive.report, onFinish)}
        </div>
      );
    }

    return (
      <>
        <div key={`q-${state.turn}`} className={css.ask} data-prompt="">
          <h3 id={titleId} dangerouslySetInnerHTML={html(question.question)} />
          <p className={css.hint}>{t.earn[tries[question.id] ? 'retry' : 'first']}</p>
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
              <TunnelIcon name="star" />
              {t.reward[tries[question.id] ? 'retry' : 'first']}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
