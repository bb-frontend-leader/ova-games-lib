import { useId } from 'react';

import { useLang } from '@/hooks';

import { GolosaIcon } from './golosa-icons';
import { i18n } from './lib/constant';

import type { Golosa, GolosaSummary as Summary } from './types/types';

import css from './game-golosa.module.css';

interface Props {
  golosas: Golosa[];
  summary: Summary;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** Fin del recreo: la medalla, las cifras y todas las preguntas con su respuesta para repasar. */
export const GolosaSummary: React.FC<Props> = ({ golosas, summary, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    ...(summary.recallable ? [{ label: t.summary.memory, value: `${summary.remembered}/${summary.recallable}` }] : []),
    { label: t.summary.run, value: summary.bestRun },
    { label: t.summary.attempts, value: summary.attempts },
    { label: t.summary.clean, value: `${summary.clean}/${golosas.length}` }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <GolosaIcon name="trophy" />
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
        {golosas.map(({ id, questions }, at) => (
          <div key={id} className={css['review-round']}>
            {golosas.length > 1 && <p className={css['review-title']}>{t.round(at + 1, golosas.length)}</p>}
            <ol className={css.path}>
              {questions.map(({ id: key, question, answers, explanation }) => (
                <li key={key}>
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
          </div>
        ))}
      </details>

      <div className={css.actions}>
        <button type="button" className={css.btn} onClick={onRestart}>
          {t.summary.again}
        </button>
      </div>
    </section>
  );
};
