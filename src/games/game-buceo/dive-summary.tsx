import { useId } from 'react';

import { useLang } from '@/hooks';

import { DiveIcon } from './dive-icons';
import { Portrait } from './dive-pieces';
import { i18n } from './lib/constant';
import { ALBUM, DEPTHS } from './lib/dive';

import type { Dive, DiveQuestion, DiveSummary as Summary, Outcome, Species } from './types/types';

import css from './game-buceo.module.css';

const CHART = { width: 600, height: 240, left: 56, top: 26 };
const OUTCOMES: Outcome[] = ['safe', 'low', 'rescue'];

/** Cada inmersión como una bajada desde la superficie: su largo es la profundidad y su color, cómo terminó. */
const Profile = ({ dives }: { dives: Dive[] }) => {
  const deep = DEPTHS[DEPTHS.length - 1];
  const space = (CHART.width - CHART.left) / Math.max(1, dives.length);
  const bar = Math.max(3, Math.min(34, space * 0.6));
  const y = (meters: number) => CHART.top + ((CHART.height - CHART.top - 8) * meters) / deep;

  return (
    <svg className={css.chart} viewBox={`0 0 ${CHART.width} ${CHART.height}`} aria-hidden="true" focusable="false">
      <rect className={css['map-sky']} width={CHART.width} height={CHART.top} />
      <rect className={css['map-sea']} y={CHART.top} width={CHART.width} height={CHART.height - CHART.top} />
      {DEPTHS.slice(1).map((meters) => (
        <g key={meters}>
          <path className={css['map-line']} d={`M${CHART.left - 4} ${y(meters)}H${CHART.width}`} />
          <text className={css['map-depth']} x="6" y={y(meters) + 5}>
            {meters} m
          </text>
        </g>
      ))}
      {dives.map(({ depth, outcome }, i) => {
        const x = CHART.left + space * (i + 0.5) - bar / 2;

        return (
          <rect
            key={i}
            className={css['map-dive']}
            data-outcome={outcome}
            x={x}
            y={CHART.top}
            width={bar}
            height={y(DEPTHS[depth]) - CHART.top}
            rx={Math.min(8, bar / 2)}
          />
        );
      })}
    </svg>
  );
};

interface Props {
  questions: DiveQuestion[];
  summary: Summary;
  dives: Dive[];
  album: Species[];
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** El cierre: el rango, las especies registradas, el perfil de las inmersiones, las cifras y las preguntas. */
export const DiveSummary: React.FC<Props> = ({ questions, summary, dives, album, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.safe, value: `${summary.safe}/${summary.total}` },
    { label: t.summary.deepest, value: `${summary.deepest} m` },
    { label: t.summary.photos, value: summary.photos },
    { label: t.summary.rescues, value: summary.rescues }
  ];
  const low = summary.total - summary.safe - summary.rescues;

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <DiveIcon name="camera" />
      </span>

      <p className={css.kicker}>{t.summary.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.summary.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.summary.text(summary.species, summary.deepest)}</p>

      <div className={css.figure}>
        <p className={css.caption}>{t.summary.album}</p>
        <ul className={css.album}>
          {ALBUM.map((species) => {
            const found = album.includes(species);

            return (
              <li key={species} data-found={found || undefined}>
                <Portrait species={species} hidden={!found} className={css.portrait} />
                <span>{found ? t.species[species] : t.desk.unknown}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <figure className={css.figure}>
        <figcaption className={css.caption}>{t.summary.chart}</figcaption>
        <Profile dives={dives} />
        <ul className={css.legend} aria-hidden="true">
          {OUTCOMES.map((outcome) => (
            <li key={outcome} data-outcome={outcome}>
              {t.summary.legend[outcome]}
            </li>
          ))}
        </ul>
        <p className="u-sr-only">{t.summary.chartText(summary.safe, low, summary.rescues)}</p>
      </figure>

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
