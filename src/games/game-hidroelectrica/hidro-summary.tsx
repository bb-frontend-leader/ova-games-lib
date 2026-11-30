import { useId } from 'react';

import { useLang } from '@/hooks';

import { HidroIcon } from './hidro-icons';
import { i18n } from './lib/constant';
import { BAND, SCALE } from './lib/dam';

import type { HidroQuestion, HidroSummary as Summary } from './types/types';

import css from './game-hidroelectrica.module.css';

/** La gráfica, en unidades del dibujo. */
const CHART = { width: 360, height: 200, left: 28, right: 12, top: 12, bottom: 38 };
/** Con más maniobras que estas ya no caben los números de cada punto. */
const LABELS = 14;

const Chart = ({ history, axis }: { history: number[]; axis: string }) => {
  const { width, height, left, right, top, bottom } = CHART;
  const floor = height - bottom;
  const y = (level: number) => floor - ((floor - top) * level) / SCALE;
  const x = (i: number) => left + 14 + ((width - left - right - 28) * i) / Math.max(1, history.length - 1);
  const every = Math.ceil(history.length / LABELS);

  return (
    <svg className={css.chart} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
      <rect
        className={css['chart-band']}
        x={left}
        y={y(BAND.high)}
        width={width - left - right}
        height={y(BAND.low) - y(BAND.high)}
      />
      {[0, BAND.low, BAND.high, SCALE].map((level) => (
        <g key={level}>
          <path className={css['chart-grid']} d={`M${left} ${y(level)}H${width - right}`} />
          <text className={css['chart-scale']} x={left - 7} y={y(level) + 4}>
            {level}
          </text>
        </g>
      ))}
      <path className={css['chart-ideal']} d={`M${left} ${y(BAND.ideal)}H${width - right}`} />
      <polyline className={css['chart-line']} points={history.map((level, i) => `${x(i)},${y(level)}`).join(' ')} />
      {history.map((level, i) => (
        <g key={i}>
          <circle
            className={css['chart-dot']}
            data-exact={level === BAND.ideal || undefined}
            cx={x(i)}
            cy={y(level)}
            r={every > 1 ? 3 : 5}
          />
          {i % every === 0 && (
            <text className={css['chart-turn']} x={x(i)} y={floor + 16}>
              {i + 1}
            </text>
          )}
        </g>
      ))}
      <text className={css['chart-axis']} x={(left + width - right) / 2} y={height - 7}>
        {axis}
      </text>
    </svg>
  );
};

interface Props {
  questions: HidroQuestion[];
  summary: Summary;
  history: number[];
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** El cierre: el rango, cómo se movió el embalse, las cifras y las preguntas para repasar. */
export const HidroSummary: React.FC<Props> = ({ questions, summary, history, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.clean, value: `${summary.clean}/${history.length}` },
    { label: t.summary.exact, value: summary.exact },
    { label: t.summary.releases, value: summary.releases },
    { label: t.summary.hints, value: summary.hints }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <HidroIcon name="bolt" />
      </span>

      <p className={css.kicker}>{t.summary.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.summary.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.summary.text(summary.districts)}</p>

      <figure className={css.figure}>
        <figcaption>{t.summary.chart}</figcaption>
        <Chart history={history} axis={t.summary.chartAxis} />
        <p className="u-sr-only">{t.summary.chartText(history.join(', '))}</p>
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
