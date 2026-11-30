import { useId } from 'react';

import { useLang } from '@/hooks';

import { CoheteIcon } from './cohete-icons';
import { Postcard } from './cohete-pieces';
import { i18n } from './lib/constant';
import { metricsOf, SCENES } from './lib/geometry';
import { statsOf } from './lib/rocket';

import type { CoheteQuestion, CoheteSummary as Summary, Part } from './types/types';

import css from './game-cohete.module.css';

interface Props {
  questions: CoheteQuestion[];
  summary: Summary;
  parts: Part[];
  booster: boolean;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** El cierre: el rango de la misión, el cohete donde llegó, las cifras y las preguntas para repasar. */
export const CoheteSummary: React.FC<Props> = ({ questions, summary, parts, booster, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const scene = SCENES.narrow;
  const destination = t.destinations[summary.destination];
  const { capacity } = statsOf(parts, booster, summary.total);
  const number = (value: number) => value.toLocaleString(t.locale);
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.destination, value: destination.short },
    { label: t.summary.fuel, value: t.tons(number(summary.fuel)) },
    { label: t.summary.engines, value: summary.engines },
    { label: t.summary.tanks, value: summary.tanks }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <CoheteIcon name="rocket" />
      </span>

      <p className={css.kicker}>{t.summary.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.summary.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.summary.text(summary.total)}</p>

      {/* La foto de la misión */}
      <svg
        className={css.showcase}
        viewBox={`0 0 ${scene.width} ${scene.height}`}
        role="img"
        aria-label={t.summary.rocket(destination.name, summary.engines, summary.tanks)}
        focusable="false"
      >
        <Postcard
          scene={scene}
          metrics={metricsOf(scene, parts, booster, summary.total)}
          destination={summary.destination}
          fill={capacity ? summary.fuel / capacity : 0}
        />
      </svg>

      <dl className={css.stats}>
        {stats.map(({ label, value }) => (
          <div key={label} className={css.stat}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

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
