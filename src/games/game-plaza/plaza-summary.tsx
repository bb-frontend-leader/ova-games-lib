import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { PlazaIcon } from './plaza-icons';
import { Produce } from './plaza-produce';

import type { PlazaRound, PlazaSummary as Summary } from './types/types';

import css from './game-plaza.module.css';

interface Props {
  rounds: PlazaRound[];
  summary: Summary;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** Cierre de la plaza: la medalla, las cifras y la clasificación correcta para repasar. */
export const PlazaSummary: React.FC<Props> = ({ rounds, summary, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang].summary;
  const titleId = useId();
  const stats = [
    { label: t.score, value: summary.score },
    { label: t.items, value: summary.total },
    { label: t.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.streak, value: summary.bestStreak },
    { label: t.attempts, value: summary.attempts },
    { label: t.napas, value: summary.napasUsed }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <PlazaIcon name="star" />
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
            <dl>
              {round.stalls.map((stall) => (
                <div key={stall.id} className={css['review-stall']}>
                  <dt>{stall.name}</dt>
                  {round.items
                    .filter((item) => item.stall === stall.id)
                    .map((item) => (
                      <dd key={item.id}>
                        <Produce item={item} className={css.mini} />
                        {item.label}
                      </dd>
                    ))}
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
