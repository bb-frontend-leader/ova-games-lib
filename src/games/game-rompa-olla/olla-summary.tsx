import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { OllaIcon } from './olla-icons';

import type { OllaRound, OllaSummary as Summary } from './types/types';

import css from './game-rompa-olla.module.css';

interface Props {
  rounds: OllaRound[];
  summary: Summary;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** Fin de la fiesta: la medalla, las cifras y todas las preguntas con sus respuestas para repasar. */
export const OllaSummary: React.FC<Props> = ({ rounds, summary, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang].summary;
  const titleId = useId();
  const stats = [
    { label: t.score, value: summary.score },
    { label: t.candies, value: summary.candies },
    { label: t.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.run, value: summary.bestRun },
    { label: t.splashes, value: summary.splashes },
    { label: t.clean, value: `${summary.clean}/${rounds.length}` }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <OllaIcon name="trophy" />
      </span>

      <p className={css.kicker}>{t.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.text(summary.total)}</p>

      <dl className={css.stats}>
        {stats.map(({ label, value }) => (
          <div key={label} className={css.stat}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <details className={css.review}>
        <summary>{t.review}</summary>
        {rounds.map((round) => (
          <div key={round.id} className={css['review-round']}>
            <p className={css['review-title']}>{round.title}</p>
            <dl className={css.answered}>
              {round.questions.map(({ id, question, answers, explanation }) => (
                <div key={id}>
                  <dt dangerouslySetInnerHTML={{ __html: question }} />
                  {answers
                    .filter((answer) => answer.state === 'success')
                    .map(({ label }) => (
                      <dd key={label} dangerouslySetInnerHTML={{ __html: label }} />
                    ))}
                  {explanation && (
                    <dd>
                      <small dangerouslySetInnerHTML={{ __html: explanation }} />
                    </dd>
                  )}
                </div>
              ))}
            </dl>
          </div>
        ))}
      </details>

      <div className={css.actions}>
        <button type="button" className={css.btn} onClick={onRestart}>
          {t.again}
        </button>
      </div>
    </section>
  );
};
