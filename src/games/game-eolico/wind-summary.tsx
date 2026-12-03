import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { COLS, ROWS, shadeOf } from './lib/wind';
import { WindIcon } from './wind-icons';
import { Tower } from './wind-pieces';

import type { Block, Sector, WindQuestion, WindSummary as Summary } from './types/types';

import css from './game-eolico.module.css';

const SIZE = 40;
const BLOCK_COLORS: Record<Block, string> = { home: '#b9783f', pond: '#3f9fc4', lagoon: '#ee7fa8' };

/** El plano de un sector: las estelas rayadas, lo que no se podía usar y los molinos donde quedaron. */
const Plan = ({ sector }: { sector: Sector }) => {
  const id = useId();
  const shade = shadeOf(sector.turbines, sector.wind);

  return (
    <svg
      className={css.plan}
      viewBox={`0 0 ${COLS * SIZE} ${ROWS * SIZE}`}
      data-wind={sector.wind}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="3" height="8" fill="#a3164f" />
        </pattern>
      </defs>
      {sector.cells.map(({ id: at, row, col, block }) => (
        <g key={at} transform={`translate(${col * SIZE} ${row * SIZE})`}>
          <rect width={SIZE - 2} height={SIZE - 2} x="1" y="1" rx="4" fill={block ? BLOCK_COLORS[block] : '#f6e3b4'} />
          {!block && shade[at] > 0 && (
            <rect width={SIZE - 2} height={SIZE - 2} x="1" y="1" rx="4" fill={`url(#${id})`} opacity="0.6" />
          )}
        </g>
      ))}
      {sector.turbines.map(({ cell, big }) => (
        <g
          key={cell}
          transform={`translate(${(cell % COLS) * SIZE + SIZE / 2} ${Math.floor(cell / COLS) * SIZE + SIZE - 3}) scale(0.7)`}
        >
          <Tower big={big} />
        </g>
      ))}
    </svg>
  );
};

interface Props {
  questions: WindQuestion[];
  summary: Summary;
  sectors: Sector[];
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** El informe: el rango, el plano de cada sector con su meta, las cifras y las preguntas. */
export const WindReport: React.FC<Props> = ({ questions, summary, sectors, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const turbines = sectors.reduce((sum, sector) => sum + sector.turbines.length, 0);
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.energy, value: t.mw(summary.energy) },
    { label: t.summary.goals, value: `${summary.met}/${summary.sectors}` },
    { label: t.summary.best, value: `${summary.best}/${summary.total}` },
    { label: t.summary.big, value: summary.big }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <WindIcon name="turbine" />
      </span>

      <p className={css.kicker}>{t.summary.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.summary.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.summary.text(turbines, summary.energy)}</p>

      <div className={css.figure}>
        <p className={css.caption}>{t.summary.maps}</p>
        <ul className={css.plans}>
          {sectors.map((sector, i) => (
            <li key={i} data-met={sector.met || undefined}>
              <Plan sector={sector} />
              <strong>{t.summary.map(i + 1, sector.total, sector.goal)}</strong>
              <span data-wind={sector.wind}>
                <WindIcon name="arrow" />
                {t.wind[sector.wind].name}
              </span>
              <span>
                <WindIcon name={sector.met ? 'check' : 'warn'} />
                {sector.met ? t.summary.met : t.summary.notMet}
              </span>
            </li>
          ))}
        </ul>
      </div>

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
