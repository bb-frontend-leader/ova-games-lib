import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { SilletaIcon } from './silleta-icons';

import type { SilletaRound, SilletaSummary as Summary } from './types/types';

import css from './game-silleta.module.css';

interface Props {
  rounds: SilletaRound[];
  summary: Summary;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** Fin del desfile: la medalla, las cifras y todos los conceptos con su grupo para repasar. */
export const SilletaSummary: React.FC<Props> = ({ rounds, summary, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang].summary;
  const titleId = useId();
  const stats = [
    { label: t.score, value: summary.score },
    { label: t.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.patches, value: `${summary.patches}/${summary.groups}` },
    { label: t.run, value: summary.bestRun },
    { label: t.attempts, value: summary.attempts },
    { label: t.clean, value: `${summary.clean}/${rounds.length}` }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <SilletaIcon name="trophy" />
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
              {round.items.map(({ id, label, group, explanation }) => (
                <div key={id}>
                  <dt dangerouslySetInnerHTML={{ __html: label }} />
                  <dd
                    dangerouslySetInnerHTML={{ __html: round.groups.find((entry) => entry.id === group)?.label ?? '' }}
                  />
                  {explanation && (
                    <dd>
                      <small dangerouslySetInnerHTML={{ __html: explanation }} />
                    </dd>
                  )}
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
