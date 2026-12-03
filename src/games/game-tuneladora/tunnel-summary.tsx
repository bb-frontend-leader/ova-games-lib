import { useId } from 'react';

import { useLang } from '@/hooks';

import { isHazard, MIDDLE, ROWS, STEPS } from './lib/bore';
import { i18n } from './lib/constant';
import { TunnelIcon } from './tunnel-icons';

import type { Dug, TunnelQuestion, TunnelSummary as Summary } from './types/types';

import css from './game-tuneladora.module.css';

const MAP = { width: 600, row: 34, sky: 30, edge: 16 };
/** Desde cuántos anillos el plano queda apretado. */
const CROWDED = 48;

/** El corte de toda la montaña con el recorrido del túnel. */
const Plan = ({ done }: { done: Dug[] }) => {
  const columns = done.length * STEPS;
  const step = (MAP.width - MAP.edge * 2) / Math.max(1, columns);
  const x = (col: number) => MAP.edge + col * step;
  const y = (row: number) => MAP.sky + MAP.row * (row + 0.5);
  const height = MAP.sky + MAP.row * ROWS;
  /** Con muchos anillos solo se marca lo que tocó la máquina, para que el recorrido se entienda. */
  const crowded = columns > CROWDED;
  /** Las marcas se achican cuando hay muchos anillos. */
  const size = Math.max(2.5, Math.min(9, step * 0.34));
  const points = [
    [x(0), y(MIDDLE)],
    ...done.flatMap(({ route }, i) => route.map((row, k) => [x(i * STEPS + k + 1), y(row)]))
  ];
  const end = points[points.length - 1];

  return (
    <svg className={css.chart} viewBox={`0 0 ${MAP.width} ${height}`} aria-hidden="true" focusable="false">
      <rect className={css['map-sky']} width={MAP.width} height={MAP.sky} />
      {Array.from({ length: ROWS }, (_, row) => (
        <rect
          key={row}
          className={css.layer}
          data-row={row}
          y={MAP.sky + row * MAP.row}
          width={MAP.width}
          height={MAP.row + 1}
        />
      ))}
      <path
        className={css['map-path']}
        d={`M0 ${y(MIDDLE)}L${points.join('L')}L${MAP.width} ${end[1]}`}
        strokeWidth={crowded ? 4 : 7}
      />
      {done.flatMap(({ stretch, route }, i) =>
        stretch.cells.flatMap((column, k) =>
          column.map((ground, row) => {
            if (ground === 'soil' || (crowded && route[k] !== row)) return null;

            const cx = x(i * STEPS + k + 1);
            const cy = y(row);
            const through = route[k] === row;

            return (
              <g key={`${i}-${k}-${row}`}>
                {ground === 'rock' && (
                  <rect className={css['map-rock']} x={cx - size} y={cy - size} width={size * 2} height={size * 2} />
                )}
                {ground === 'water' && <circle className={css['map-water']} cx={cx} cy={cy} r={size} />}
                {ground === 'sample' && (
                  <path
                    className={css['map-sample']}
                    data-taken={through || undefined}
                    d={`M${cx} ${cy - size * 1.3}l${size} ${size * 1.3}l${-size} ${size * 1.3}l${-size} ${-size * 1.3}Z`}
                  />
                )}
                {through && isHazard(ground) && <circle className={css['map-hit']} cx={cx} cy={cy} r={size * 1.6} />}
              </g>
            );
          })
        )
      )}
      {[points[0], end].map(([cx, cy]) => (
        <circle key={cx} className={css['map-end']} cx={cx} cy={cy} r="8" />
      ))}
    </svg>
  );
};

interface Props {
  questions: TunnelQuestion[];
  summary: Summary;
  done: Dug[];
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** El cierre: el rango, el recorrido del túnel, las cifras y las preguntas para repasar. */
export const TunnelSummary: React.FC<Props> = ({ questions, summary, done, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.clean, value: `${summary.clean}/${summary.total}` },
    { label: t.summary.samples, value: `${summary.samples}/${summary.found}` },
    { label: t.summary.rock, value: summary.rock },
    { label: t.summary.water, value: summary.water }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <TunnelIcon name="drill" />
      </span>

      <p className={css.kicker}>{t.summary.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.summary.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.summary.text(summary.length)}</p>

      <figure className={css.figure}>
        <figcaption>{t.summary.map}</figcaption>
        <Plan done={done} />
        <p className="u-sr-only">{t.summary.mapText(summary.clean, summary.total)}</p>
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
