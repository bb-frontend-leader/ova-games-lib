import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { COLS, HEALTH, pathOf, pointOf, ROWS } from './lib/net';
import { NetIcon } from './net-icons';
import { Boost, Guard } from './net-pieces';

import type { GuardQuestion, GuardSummary, Network } from './types/types';

import css from './game-guardianes.module.css';

const SIDE = 40;

/** El plano de una red: el camino y las defensas donde quedaron. */
const Plan = ({ network }: { network: Network }) => {
  const trace = pathOf(network.layout, network.flipped)
    .map((cell) => {
      const { row, col } = pointOf(cell);

      return `${(col + 0.5) * SIDE},${(row + 0.5) * SIDE}`;
    })
    .join(' ');

  return (
    <svg className={css.plan} viewBox={`0 0 ${COLS * SIDE} ${ROWS * SIDE}`} aria-hidden="true" focusable="false">
      <rect width={COLS * SIDE} height={ROWS * SIDE} rx="8" fill="#06352d" />
      <polyline points={trace} fill="none" stroke="#7cf5c8" strokeWidth="14" strokeLinejoin="round" />
      {network.defenses.map(({ cell, kind, strong }) => {
        const { row, col } = pointOf(cell);

        return (
          <g key={cell} transform={`translate(${(col + 0.5) * SIDE} ${(row + 0.5) * SIDE}) scale(0.44)`}>
            <Guard kind={kind} />
            {strong && <Boost />}
          </g>
        );
      })}
    </svg>
  );
};

interface Props {
  questions: GuardQuestion[];
  summary: GuardSummary;
  networks: Network[];
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** El informe: el rango, el plano de cada red, las cifras y las preguntas. */
export const NetReport: React.FC<Props> = ({ questions, summary, networks, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.stopped, value: `${summary.stopped}/${summary.intruders}` },
    { label: t.summary.networks, value: `${summary.safe}/${summary.networks}` },
    { label: t.summary.clean, value: `${summary.clean}/${summary.total}` },
    { label: t.summary.strong, value: summary.strong }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <NetIcon name="shield" />
      </span>

      <p className={css.kicker}>{t.summary.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.summary.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.summary.text(summary.stopped, summary.intruders)}</p>

      <div className={css.figure}>
        <p className={css.caption}>{t.summary.maps}</p>
        <ul className={css.plans}>
          {networks.map((network, i) => (
            <li key={i} data-safe={network.safe || undefined}>
              <Plan network={network} />
              <strong>{t.summary.map(i + 1, network.health)}</strong>
              <span>
                <NetIcon name={network.safe ? 'check' : 'warn'} />
                {network.safe ? t.summary.safe : t.summary.open}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <dl className={css.stats} data-health={HEALTH}>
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
