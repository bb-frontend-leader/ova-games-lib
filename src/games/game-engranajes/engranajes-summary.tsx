import { useId } from 'react';

import { useLang } from '@/hooks';

import { GearIcon } from './engranajes-icons';
import { MachinePhoto } from './engranajes-pieces';
import { i18n } from './lib/constant';

import type { EngranajesQuestion, EngranajesSummary as Summary, Machine } from './types/types';

import css from './game-engranajes.module.css';

interface Props {
  questions: EngranajesQuestion[];
  summary: Summary;
  machines: Machine[];
  headingRef: React.Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

/** El cierre: el rango, las máquinas que quedaron andando, las cifras y las preguntas para repasar. */
export const EngranajesSummary: React.FC<Props> = ({ questions, summary, machines, headingRef, onRestart }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const stats = [
    { label: t.summary.score, value: summary.score },
    { label: t.summary.firstTry, value: `${summary.firstTry}/${summary.total}` },
    { label: t.summary.exact, value: `${summary.exact}/${summary.total}` },
    { label: t.summary.guessed, value: `${summary.guessed}/${summary.machines}` },
    { label: t.summary.brass, value: summary.brass },
    { label: t.summary.machines, value: summary.machines }
  ];

  return (
    <section className={css.card} data-summary="" aria-labelledby={titleId}>
      <span className={css.medal} data-rank={summary.rank} aria-hidden="true">
        <GearIcon name="gear" />
      </span>

      <p className={css.kicker}>{t.summary.kicker}</p>

      <h3 id={titleId} ref={headingRef} tabIndex={-1} className={css['summary-title']}>
        {t.summary.ranks[summary.rank]}
      </h3>

      <p className={css['summary-text']}>{t.summary.text(summary.total, summary.machines)}</p>

      <ul className={css.gallery} aria-label={t.summary.gallery}>
        {machines.map(({ theme }, i) => (
          <li key={i}>
            <MachinePhoto theme={theme} />
            <span>{t.machines[theme].name}</span>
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
