import { useId } from 'react';

import { useLang } from '@/hooks';

import { ApiaryIcon } from './apiary-icons';
import { i18n } from './lib/constant';

import type { ApiaryQuestion, ApiarySummary, Stop } from './types/types';

import css from './game-apiario.module.css';

interface Props {
  questions: ApiaryQuestion[];
  summary: ApiarySummary;
  stops: Stop[];
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** El cuaderno del apiario: el rango, los panales, las cifras y las preguntas. */
export const ApiaryLog: React.FC<Props> = ({ questions, summary, stops, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.honey, value: `${summary.honey}/${summary.best}` },
    { label: t.summary.perfect, value: `${summary.perfect}/${summary.panals}` }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <ApiaryIcon name="bee" />
      </span>

      <p className={css.kicker}>{t.summary.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.summary.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.summary.text(summary.honey, summary.best)}</p>

      <div className={css.figure}>
        <p className={css.caption}>{t.summary.log}</p>
        <ol className={css.ports}>
          {stops.map((stop) => (
            <li key={stop.panal} data-result={stop.perfect ? 'full' : 'part'}>
              <ApiaryIcon name={stop.perfect ? 'check' : 'hive'} />
              <span>{t.summary.panal(stop.panal + 1, stop.honey, stop.best)}</span>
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
