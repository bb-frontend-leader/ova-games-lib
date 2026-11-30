import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { RoscoIcon } from './rosco-icons';

import type { RoscoSummary, RoscoWord } from './types/types';

import css from './game-rosco.module.css';

interface Props {
  summary: RoscoSummary;
  words: RoscoWord[];
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** Pantalla final: el nivel alcanzado, las cifras de la partida y todas las palabras para repasarlas. */
export const RoscoSummaryCard: React.FC<Props> = ({ summary, words, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang].summary;

  const rank = t.ranks[summary.rank];
  const stats = [
    { label: t.score, value: summary.score },
    { label: t.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.bestStreak, value: summary.bestStreak },
    { label: t.attempts, value: summary.attempts },
    { label: t.laps, value: summary.laps },
    { label: t.hintsUsed, value: summary.hintsUsed }
  ];

  return (
    <section className={css.card} data-summary aria-labelledby="rosco-summary-title">
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <RoscoIcon name="star" />
      </span>

      <p className={css['summary-kicker']}>{t.title}</p>

      <h3 id="rosco-summary-title" ref={headingRef} tabIndex={-1} className={css['guide-title']}>
        {rank.title}
      </h3>

      <p className={css['summary-text']}>{rank.text}</p>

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
        <dl>
          {words.map((word) => (
            <div key={word.id} className={css['review-item']}>
              <dt>
                <span className={css['review-letter']}>{word.letter}</span>
                {word.answer}
              </dt>
              <dd dangerouslySetInnerHTML={{ __html: word.definition }} />
            </div>
          ))}
        </dl>
      </details>

      <div className={css.actions}>
        <button type="button" className={css.btn} data-variant="ghost" onClick={onRestart}>
          {t.again}
        </button>
      </div>
    </section>
  );
};
