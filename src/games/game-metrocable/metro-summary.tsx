import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { cablePath, profileOf, SIZES, TOWER } from './lib/line';
import { MetroIcon } from './metro-icons';

import type { MetroQuestion, MetroSummary as Summary, Span } from './types/types';

import css from './game-metrocable.module.css';

/** El plano de toda la línea, de la salida a la llegada. */
const Route = ({ line }: { line: Span[] }) => {
  const end = line[line.length - 1].to;
  const left = line[0].from.x - 40;
  const right = end.x + 40;
  const points = line.flatMap((span) => [span.from, span.to]);
  const top =
    Math.min(
      ...points.map((p) => p.y - TOWER),
      ...line.flatMap((s) => s.obstacles.map((o) => o.y - SIZES[o.kind].height))
    ) - 24;
  const bottom = Math.max(...line.flatMap((span) => span.ground.map((p) => p.y))) + 40;
  const ridge = profileOf(line, null)
    .map(({ x, y }) => `${x} ${y}`)
    .join('L');

  return (
    <svg
      className={css.chart}
      viewBox={`${left} ${top} ${right - left} ${bottom - top}`}
      aria-hidden="true"
      focusable="false"
    >
      <path className={css['map-hill']} d={`M${ridge}V${bottom + 2000}H-700Z`} />
      {line.map(({ from, to, obstacles }, i) => (
        <g key={to.x}>
          {obstacles.map((o) => (
            <rect
              key={o.x}
              className={css['map-thing']}
              x={o.x - SIZES[o.kind].width / 2}
              y={o.y - SIZES[o.kind].height}
              width={SIZES[o.kind].width}
              height={SIZES[o.kind].height}
            />
          ))}
          {[from, ...(i === line.length - 1 ? [to] : [])].map((p) => (
            <path key={p.x} className={css['map-tower']} d={`M${p.x} ${p.y}V${p.y - TOWER}`} />
          ))}
          <path className={css['map-cable']} d={cablePath(from, to)} />
        </g>
      ))}
      {[line[0].from, end].map((p) => (
        <circle
          key={p.x}
          className={css['map-station']}
          cx={p.x}
          cy={p.y - TOWER}
          r={Math.max(8, (right - left) / 70)}
        />
      ))}
    </svg>
  );
};

interface Props {
  questions: MetroQuestion[];
  summary: Summary;
  line: Span[];
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** El cierre: el rango, el trazado de la línea, las cifras y las preguntas para repasar. */
export const MetroSummary: React.FC<Props> = ({ questions, summary, line, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.clean, value: `${summary.clean}/${summary.towers}` },
    { label: t.summary.eye, value: `${summary.eye}/${summary.towers}` },
    { label: t.summary.builds, value: summary.builds },
    { label: t.summary.surveys, value: summary.surveys }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <MetroIcon name="cabin" />
      </span>

      <p className={css.kicker}>{t.summary.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.summary.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.summary.text(summary.length, summary.rise)}</p>

      <figure className={css.figure}>
        <figcaption>{t.summary.map}</figcaption>
        <Route line={line} />
        <p className="u-sr-only">{t.summary.mapText(summary.towers)}</p>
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
