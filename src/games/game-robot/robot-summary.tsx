import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { RobotIcon } from './robot-icons';
import { MiniMap } from './robot-pieces';

import type { Cell, Mission, RobotQuestion, RobotSummary as Summary } from './types/types';

import css from './game-robot.module.css';

interface Props {
  questions: RobotQuestion[];
  summary: Summary;
  missions: Mission[];
  routes: Cell[][];
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** El cierre: el rango, los recorridos del robot, las cifras y las preguntas para repasar. */
export const RobotSummary: React.FC<Props> = ({ questions, summary, missions, routes, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.clean, value: `${summary.clean}/${summary.missions}` },
    { label: t.summary.runs, value: summary.runs },
    { label: t.summary.gold, value: summary.gold },
    { label: t.summary.hints, value: summary.hints }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <RobotIcon name="chip" />
      </span>

      <p className={css.kicker}>{t.summary.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.summary.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.summary.text(summary.total, summary.missions)}</p>

      <ul className={css.gallery} aria-label={t.summary.gallery}>
        {missions.map((mission, i) => (
          <li key={i}>
            <MiniMap mission={mission} route={routes[i] ?? []} />
            <span>{t.missions[mission.theme].name}</span>
          </li>
        ))}
      </ul>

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
