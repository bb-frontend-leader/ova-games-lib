import { useId } from 'react';

import { useLang } from '@/hooks';

import { VEHICLES } from './lib/bridge';
import { i18n } from './lib/constant';
import { nodesOf, SCENES } from './lib/geometry';
import { PuenteIcon } from './puente-icons';
import { Bridge, Landscape } from './puente-pieces';

import type { Pieces, PuenteQuestion, PuenteSummary as Summary, Slot } from './types/types';

import css from './game-puente.module.css';

interface Props {
  questions: PuenteQuestion[];
  summary: Summary;
  panels: number;
  slots: Slot[];
  pieces: Pieces;
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** El cierre: el premio de la obra, el puente que quedó, las cifras y las preguntas para repasar. */
export const PuenteSummary: React.FC<Props> = ({
  questions,
  summary,
  panels,
  slots,
  pieces,
  headingRef,
  onRestart
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const scene = SCENES.narrow;
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.vehicles, value: `${summary.passed}/${VEHICLES.length}` },
    { label: t.summary.capacity, value: t.test.weight(summary.capacity.toLocaleString(t.locale)) },
    { label: t.summary.steel, value: summary.steel },
    { label: t.summary.wood, value: summary.wood }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <PuenteIcon name="cup" />
      </span>

      <p className={css.kicker}>{t.summary.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.summary.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.summary.text(summary.total)}</p>

      {/* El plano del puente que se entregó */}
      <svg
        className={css.showcase}
        viewBox={`0 ${scene.deck - scene.rise - 30} ${scene.width} ${scene.rise + 76}`}
        role="img"
        aria-label={t.summary.bridge(summary.steel, summary.wood)}
        focusable="false"
      >
        <Landscape scene={scene} />
        <Bridge nodes={nodesOf(scene, panels)} slots={slots} pieces={pieces} />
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
