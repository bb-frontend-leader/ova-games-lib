import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { VaraIcon } from './vara-icons';
import { PrizeBadge } from './vara-prizes';

import type { VaraRound, VaraSummary as Summary } from './types/types';

import css from './game-vara-premios.module.css';

interface Props {
  rounds: VaraRound[];
  summary: Summary;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** Fin de la fiesta: la medalla, las cifras, el botín y todas las preguntas con su respuesta para repasar. */
export const VaraSummary: React.FC<Props> = ({ rounds, summary, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang].summary;
  const titleId = useId();
  const lootId = useId();
  const stats = [
    { label: t.score, value: summary.score },
    { label: t.questions, value: summary.total },
    { label: t.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.streak, value: summary.bestStreak },
    { label: t.slips, value: summary.slips },
    { label: t.lost, value: summary.lost }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <VaraIcon name="trophy" />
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

      {summary.prizes.length > 0 && (
        <>
          <p id={lootId} className={css.kicker}>
            {t.loot}
          </p>
          <ul className={css.haul} aria-labelledby={lootId}>
            {summary.prizes.map((prize) => (
              <li key={prize.id}>
                <PrizeBadge icon={prize.icon} className={css.badge} />
                {prize.label}
              </li>
            ))}
          </ul>
        </>
      )}

      <details className={css.review}>
        <summary>{t.review}</summary>
        {rounds.map((round) => (
          <div key={round.id} className={css['review-round']}>
            <p className={css['review-title']}>{round.title}</p>
            <dl className={css.answered}>
              {round.questions.map(({ id, question, answers, explanation }) => (
                <div key={id}>
                  <dt dangerouslySetInnerHTML={{ __html: question }} />
                  <dd>
                    <span
                      dangerouslySetInnerHTML={{ __html: answers.find((a) => a.state === 'success')?.label ?? '' }}
                    />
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
