import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { ZancoIcon } from './zanco-icons';

import type { ZancosRound, ZancosSummary } from './types/types';

import css from './game-zancos.module.css';

interface Props {
  rounds: ZancosRound[];
  summary: ZancosSummary;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** Fin del recorrido: la medalla, las cifras y todas las parejas para repasar. */
export const ZancoSummary: React.FC<Props> = ({ rounds, summary, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang].summary;
  const titleId = useId();
  const stats = [
    { label: t.score, value: summary.score },
    { label: t.pairs, value: summary.total },
    { label: t.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.run, value: summary.bestRun },
    { label: t.falls, value: summary.falls },
    { label: t.steady, value: `${summary.steady}/${rounds.length}` }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <ZancoIcon name="trophy" />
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
              {round.pairs.map(({ id, left, right, explanation }) => (
                <div key={id}>
                  <dt dangerouslySetInnerHTML={{ __html: left }} />
                  <dd>
                    <span dangerouslySetInnerHTML={{ __html: right }} />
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
