import { useId } from 'react';

import { useLang } from '@/hooks';

import { EsmeraldasIcon } from './esmeraldas-icons';
import { Rock } from './esmeraldas-pieces';
import { i18n, SCORE } from './lib/constant';
import { colOf, LETTERS, rowOf } from './lib/wall';

import type { Cell, EsmeraldasQuestion, State } from './types/types';

import css from './game-esmeraldas.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

const SAMPLE: Cell = { content: 'rock', glint: 0, vein: null, open: false, lead: false };
const LEGEND = [
  { id: 'lead', cell: { ...SAMPLE, lead: true } },
  { id: 'bright', cell: { ...SAMPLE, glint: 2 } },
  { id: 'faint', cell: { ...SAMPLE, glint: 1 } }
] as const;

interface Props {
  question: EsmeraldasQuestion;
  state: State;
  /** La roca bajo el puntero. */
  hover: number | null;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, las pistas para picar y lo que salió de cada golpe. */
export const EsmeraldasCard: React.FC<Props> = ({
  question,
  state,
  hover,
  total,
  answerRef,
  actionRef,
  onAnswer,
  onContinue,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();

  const { phase, at, options, crossed, slip, last, haul, wall, cursor, big, run, fresh } = state;
  const free = options.findIndex((_, i) => !crossed.includes(i));

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <EsmeraldasIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <EsmeraldasIcon name="check" />
        <strong>{t.correct}</strong>
        <span dangerouslySetInnerHTML={html(last.text)} />
        <span className={css.points}>+{last.points}</span>
      </p>
      {question.explanation && <p dangerouslySetInnerHTML={html(question.explanation)} />}
    </div>
  );

  const body = () => {
    if (phase === 'wrong' && slip !== null) {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="slip">
          <p id={titleId} className={css['verdict-title']}>
            <EsmeraldasIcon name="cross" />
            {t.wrong.title}
          </p>
          <p className={css.quote}>
            {t.wrong.chosen}: <span dangerouslySetInnerHTML={html(options[slip].text)} />
          </p>
          <p className={css['verdict-text']}>{t.wrong.back}</p>
          {action(t.wrong.next, onContinue)}
        </div>
      );
    }

    if (phase === 'dig' || phase === 'hit') {
      const target = hover ?? cursor;
      const cell = wall[target];

      return (
        <>
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{phase === 'dig' ? t.dig.title : t.dig.hitting}</h3>
            {big && (
              <p className={css.mallet}>
                <EsmeraldasIcon name="mallet" />
                {run > 0 && run % 3 === 0 ? `${t.dig.earned} ${t.dig.mallet}` : t.dig.mallet}
              </p>
            )}
            {fresh && <p className={css.hint}>{t.dig.fresh}</p>}
          </div>
          <ul className={css.legend}>
            {LEGEND.map(({ id, cell: sample }) => (
              <li key={id}>
                <span className={css.sample}>
                  <Rock cell={sample} index={1} />
                </span>
                <span>
                  <b>{t.legend[id].title}:</b> {t.legend[id].text}
                </span>
              </li>
            ))}
          </ul>
          <p className={css.target}>
            <EsmeraldasIcon name="pick" />
            {t.cell(
              rowOf(target) + 1,
              colOf(target) + 1,
              cell.open ? t.opened[cell.content] : cell.lead ? t.lead : t.looks[cell.glint]
            )}
          </p>
          {phase === 'dig' && <p className={css.hint}>{t.dig.hint}</p>}
          {praise}
        </>
      );
    }

    if (phase === 'result' && haul) {
      const lines = [
        haul.found.length ? t.result.found(haul.found) : haul.quartz ? t.result.quartz : t.result.rock,
        haul.leads && !haul.cleared ? t.result.lead(haul.leads) : '',
        haul.cleared ? t.result.cleared(SCORE.cleared) : ''
      ].filter(Boolean);

      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome={haul.found.length ? 'gem' : 'none'}>
            <p id={titleId} className={css['verdict-title']}>
              <EsmeraldasIcon name={haul.found.length ? 'gem' : 'pick'} />
              {t.result.title(haul)}
              {haul.points > 0 && <span className={css.points}>+{haul.points}</span>}
            </p>
            <p className={css['verdict-text']}>{lines.join(' ')}</p>
            {action(at === total - 1 ? t.finish : t.next, onNext)}
          </div>
          {praise}
        </>
      );
    }

    return (
      <>
        <div key={`q-${state.turn}`} className={css.ask} data-prompt="">
          <h3 id={titleId} dangerouslySetInnerHTML={html(question.question)} />
          <p className={css.hint}>{t.earn}</p>
        </div>
        <div className={css.answers} role="group" aria-label={t.answers}>
          {options.map((option, i) => {
            const out = crossed.includes(i);

            return (
              <button
                key={`${question.id}-${i}`}
                ref={i === free ? answerRef : undefined}
                type="button"
                className={css.answer}
                data-answer={i}
                data-crossed={out || undefined}
                aria-keyshortcuts={`${i + 1} ${LETTERS[i]}`}
                aria-disabled={out || undefined}
                onClick={out ? undefined : () => onAnswer(i)}
                onKeyDown={noRepeat}
              >
                <span className={css.letter} aria-hidden="true">
                  {LETTERS[i]}
                </span>
                <span dangerouslySetInnerHTML={html(option.text)} />
                {out && <span className="u-sr-only">, {t.crossed}</span>}
              </button>
            );
          })}
        </div>
      </>
    );
  };

  return (
    <section className={css.card} aria-labelledby={titleId}>
      {(phase === 'ask' || phase === 'wrong') && (
        <>
          <p className={css['card-head']}>
            <span className={css.tag}>{t.questionOf(at + 1, total)}</span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
