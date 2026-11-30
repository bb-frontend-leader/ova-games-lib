import { useId } from 'react';

import { useLang } from '@/hooks';

import { CarnavalIcon } from './carnaval-icons';
import { COLORS, i18n } from './lib/constant';
import { PARTS } from './lib/parade';

import type { CarnavalQuestion, CarnavalSummary as Summary } from './types/types';

import css from './game-carnaval.module.css';

interface Props {
  questions: CarnavalQuestion[];
  summary: Summary;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** El cierre: el premio del desfile, las cifras, cómo quedó la carroza y las preguntas para repasar. */
export const CarnavalSummary: React.FC<Props> = ({ questions, summary, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const floatId = useId();
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.wishes, value: `${summary.wishes}/${summary.strokes}` },
    { label: t.summary.glitter, value: summary.glitter },
    { label: t.summary.colors, value: summary.colors },
    { label: t.summary.attempts, value: summary.attempts }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <CarnavalIcon name="drum" />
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

      <div className={css.made}>
        <p id={floatId} className={css['made-title']}>
          {t.summary.float}
        </p>
        <ul aria-labelledby={floatId}>
          {PARTS.map((part) => {
            const coat = summary.paint[part];

            return (
              <li key={part}>
                <span
                  className={css.swatch}
                  data-bare={coat ? undefined : ''}
                  style={coat ? { background: COLORS[coat.color] } : undefined}
                  aria-hidden="true"
                >
                  {coat?.glitter && <CarnavalIcon name="sparkle" />}
                </span>
                {t.result.stroke(t.parts[part], coat ? t.colors[coat.color] : t.paint.bare)}
                {coat?.glitter && <span className="u-sr-only">, {t.paint.glitter}</span>}
              </li>
            );
          })}
        </ul>
      </div>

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
