import { useId } from 'react';

import { useLang } from '@/hooks';

import { LabIcon } from './lab-icons';
import { i18n } from './lib/constant';

import type { LabQuestion, LabSummary, Trial } from './types/types';

import css from './game-laboratorio.module.css';

interface Props {
  questions: LabQuestion[];
  summary: LabSummary;
  trials: Trial[];
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** El cuaderno de laboratorio: el rango, los experimentos, las cifras y las preguntas. */
export const LabLog: React.FC<Props> = ({ questions, summary, trials, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.exact, value: `${summary.exact}/${summary.experiments}` },
    { label: t.summary.gap, value: `${summary.gap} mL` }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <LabIcon name="atom" />
      </span>

      <p className={css.kicker}>{t.summary.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.summary.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.summary.text(summary.exact, summary.experiments)}</p>

      <div className={css.figure}>
        <p className={css.caption}>{t.summary.log}</p>
        <ol className={css.ports}>
          {trials.map((trial) => (
            <li key={trial.experiment} data-result={trial.outcome === 'exact' ? 'full' : 'part'}>
              <LabIcon name={trial.outcome === 'exact' ? 'check' : 'warn'} />
              <span>{t.summary.trial(trial.experiment + 1, trial.level, trial.target)}</span>
            </li>
          ))}
        </ol>
      </div>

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
