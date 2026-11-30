import { useId } from 'react';

import { useLang } from '@/hooks';

import { ChivaIcon } from './chiva-icons';
import { i18n } from './lib/constant';

import type { ChivaSummary as Summary, ChivaTrip } from './types/types';

import css from './game-chiva.module.css';

interface Props {
  trips: ChivaTrip[];
  summary: Summary;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** Fin del viaje: la medalla, las cifras y las secuencias correctas para repasar. */
export const ChivaSummary: React.FC<Props> = ({ trips, summary, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang].summary;
  const titleId = useId();
  const stats = [
    { label: t.score, value: summary.score },
    { label: t.towns, value: summary.total },
    { label: t.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.departures, value: summary.departures },
    { label: t.streak, value: summary.bestStreak },
    { label: t.helps, value: summary.helpsUsed }
  ];

  return (
    <section className={css.card} data-summary aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <ChivaIcon name="star" />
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
        {trips.map((trip) => (
          <div key={trip.id} className={css['review-item']}>
            <p className={css['review-town']}>
              <ChivaIcon name="pin" />
              {trip.town}
            </p>
            <p dangerouslySetInnerHTML={{ __html: trip.prompt }} />
            <ol>
              {trip.steps.map((step) => (
                <li key={step.id}>{step.text}</li>
              ))}
            </ol>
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
