import { useId } from 'react';

import { useLang } from '@/hooks';

import { LazoIcon } from './lazo-icons';
import { i18n } from './lib/constant';
import { GOAL } from './lib/rope';

import type { LazoQuestion, LazoSummary as Summary } from './types/types';

import css from './game-lazo.module.css';

interface Props {
  questions: LazoQuestion[];
  summary: Summary;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** El cierre: el premio del recreo, las cifras y las preguntas para repasar. */
export const LazoSummary: React.FC<Props> = ({ questions, summary, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.jumps, value: `${summary.jumps}/${summary.rounds * GOAL}` },
    { label: t.summary.completed, value: summary.completed },
    { label: t.summary.run, value: summary.bestRun },
    { label: t.summary.attempts, value: summary.attempts }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <LazoIcon name="cup" />
      </span>

      <p className={css.kicker}>{t.summary.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.summary.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.summary.text(summary.total)}</p>

      <dl className={css.stats}>
        {stats.map(({ label, value }) => (
          <div key={label} className={css.stat}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <details className={css.review}>
        <summary>{t.summary.review}</summary>
        <ol className={css.path}>
          {questions.map(({ id, question, answers, explanation }) => (
            <li key={id}>
              <span dangerouslySetInnerHTML={{ __html: question }} />
              <b
                dangerouslySetInnerHTML={{
                  __html: answers
                    .filter(({ state }) => state === 'success')
                    .map(({ label }) => label)
                    .join(' / ')
                }}
              />
              {explanation && <small dangerouslySetInnerHTML={{ __html: explanation }} />}
            </li>
          ))}
        </ol>
      </details>

      <div className={css.actions}>
        <button type="button" className={css.btn} onClick={onRestart}>
          {t.summary.again}
        </button>
      </div>
    </section>
  );
};
