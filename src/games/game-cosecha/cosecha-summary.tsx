import { useId } from 'react';

import { useLang } from '@/hooks';

import { CosechaIcon } from './cosecha-icons';
import { i18n } from './lib/constant';

import type { CosechaRound, CosechaSummary as Summary } from './types/types';

import css from './game-cosecha.module.css';

interface Props {
  rounds: CosechaRound[];
  summary: Summary;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** Fin de la cosecha: la medalla, las cifras y todas las afirmaciones con su respuesta para repasar. */
export const CosechaSummary: React.FC<Props> = ({ rounds, summary, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang].summary;
  const truthLabel = i18n[lang].done.truth;
  const titleId = useId();
  const stats = [
    { label: t.score, value: summary.score },
    { label: t.grains, value: summary.total },
    { label: t.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.streak, value: summary.bestStreak },
    { label: t.attempts, value: summary.attempts },
    { label: t.tintos, value: summary.hintsUsed }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <CosechaIcon name="star" />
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
            <ul className={css.sorted}>
              {round.statements.map(({ id, text, truth, explanation }) => (
                <li key={id}>
                  <span className={css.truth} data-truth={truth}>
                    {truthLabel[`${truth}`]}
                  </span>
                  <span>
                    {text}
                    {explanation && <small dangerouslySetInnerHTML={{ __html: explanation }} />}
                  </span>
                </li>
              ))}
            </ul>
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
