import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { RiverIcon } from './river-icons';

import type { RiverQuestion, RiverSummary, Stop } from './types/types';

import css from './game-magdalena.module.css';

interface Props {
  questions: RiverQuestion[];
  summary: RiverSummary;
  stops: Stop[];
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** La bitácora: el rango, los puertos de cada viaje, las cifras y las preguntas. */
export const RiverLog: React.FC<Props> = ({ questions, summary, stops, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const voyages = [...new Set(stops.map((stop) => stop.voyage))];
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.cargo, value: `${summary.delivered}/${summary.cargo}` },
    { label: t.summary.perfect, value: `${summary.perfect}/${summary.total}` },
    { label: t.summary.grounded, value: summary.grounded }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <RiverIcon name="wheel" />
      </span>

      <p className={css.kicker}>{t.summary.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.summary.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.summary.text(summary.delivered, summary.cargo)}</p>

      <div className={css.figure}>
        <p className={css.caption}>{t.summary.log}</p>
        {voyages.map((voyage) => (
          <div key={voyage} className={css.voyage}>
            {voyages.length > 1 && <p>{t.summary.voyage(voyage + 1)}</p>}
            <ol className={css.ports}>
              {stops
                .filter((stop) => stop.voyage === voyage)
                .map((stop) => (
                  <li key={stop.port} data-result={stop.perfect ? 'full' : stop.grounded ? 'ground' : 'part'}>
                    <RiverIcon name={stop.perfect ? 'check' : stop.grounded ? 'warn' : 'box'} />
                    <span>{t.summary.stop(stop.port, stop.delivered, stop.best)}</span>
                  </li>
                ))}
            </ol>
          </div>
        ))}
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
