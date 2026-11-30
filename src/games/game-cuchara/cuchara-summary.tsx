import { useId } from 'react';

import { useLang } from '@/hooks';

import { CucharaIcon } from './cuchara-icons';
import { i18n } from './lib/constant';

import type { CucharaRound, CucharaSummary as Summary } from './types/types';

import css from './game-cuchara.module.css';

interface Props {
  rounds: CucharaRound[];
  summary: Summary;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** Fin de la competencia: la medalla, las cifras y todas las afirmaciones con su respuesta para repasar. */
export const CucharaSummary: React.FC<Props> = ({ rounds, summary, headingRef, onRestart }) => {
  const lang = useLang();
  const all = i18n[lang];
  const t = all.summary;
  const titleId = useId();
  const stats = [
    { label: t.score, value: summary.score },
    { label: t.questions, value: summary.total },
    { label: t.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.streak, value: summary.bestStreak },
    { label: t.broken, value: summary.broken },
    { label: t.breaths, value: summary.breaths }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <CucharaIcon name="trophy" />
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
              {round.statements.map(({ id, statement, answer, explanation }) => (
                <div key={id}>
                  <dt dangerouslySetInnerHTML={{ __html: statement }} />
                  <dd>
                    {answer ? all.yes : all.no}
                    {explanation && <small dangerouslySetInnerHTML={{ __html: explanation }} />}
                  </dd>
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
