import { useId } from 'react';

import { useLang } from '@/hooks';

import { DominoIcon } from './domino-icons';
import { pairsOf } from './lib/chain';
import { i18n } from './lib/constant';

import type { DominoRound, DominoSummary as Summary } from './types/types';

import css from './game-domino.module.css';

interface Props {
  rounds: DominoRound[];
  summary: Summary;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** Fin de la partida: la medalla, las cifras y todas las uniones para repasar. */
export const DominoSummary: React.FC<Props> = ({ rounds, summary, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang].summary;
  const titleId = useId();
  const stats = [
    { label: t.score, value: summary.score },
    { label: t.links, value: summary.total },
    { label: t.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.streak, value: summary.bestStreak },
    { label: t.attempts, value: summary.attempts },
    { label: t.whispers, value: summary.hintsUsed }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <DominoIcon name="star" />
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
              {pairsOf(round).map((pair) => (
                <div key={pair.id} className={css['review-pair']}>
                  <dt>{pair.term}</dt>
                  <dd>{pair.definition}</dd>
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
