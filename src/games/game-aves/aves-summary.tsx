import { useId } from 'react';

import { useLang } from '@/hooks';

import { AvesIcon } from './aves-icons';
import { Portrait } from './aves-mat';
import { BIRD_IDS } from './lib/birds';
import { i18n } from './lib/constant';

import type { AvesQuestion, AvesSummary as Summary } from './types/types';

import css from './game-aves.module.css';

interface Props {
  questions: AvesQuestion[];
  summary: Summary;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** El cierre: el premio de la caminata, las cifras, el álbum y las preguntas para repasar. */
export const AvesSummary: React.FC<Props> = ({ questions, summary, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const galleryId = useId();
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.birds, value: `${summary.album.length}/${BIRD_IDS.length}` },
    { label: t.summary.sharp, value: summary.sharp },
    { label: t.summary.photos, value: summary.photos },
    { label: t.summary.attempts, value: summary.attempts }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <AvesIcon name="cup" />
      </span>

      <p className={css.kicker}>{t.summary.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.summary.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.summary.text(summary.total)}</p>

      <dl className={css.stats}>
        {stats.map(({ label, value }) => (
          <div key={label} className={css.stat}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <p id={galleryId} className={css['gallery-title']}>
        {t.summary.gallery}
      </p>
      {summary.album.length ? (
        <ul className={css.gallery} aria-labelledby={galleryId}>
          {summary.album.map((id) => (
            <li key={id}>
              <Portrait id={id} />
              <span>{t.birds[id].name}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={css['summary-text']}>{t.summary.empty}</p>
      )}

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
