import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { HINT_AFTER, LETTERS, placeOf } from './lib/robot';
import { RobotIcon } from './robot-icons';

import type { RobotQuestion, State } from './types/types';

import css from './game-robot.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: RobotQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, el bloque que se gana, qué hay que programar y cómo le fue al robot. */
export const RobotCard: React.FC<Props> = ({
  question,
  state,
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

  const { phase, at, options, crossed, slip, last, missions, tries, tried, locked, result, program, prize } = state;
  const { index, slot } = placeOf(missions, at);
  const mission = missions[index];
  const info = t.missions[mission.theme];
  const blocks = mission.blocks.length;
  const free = options.findIndex((_, i) => !crossed.includes(i));
  /** El bloque que se gana con esta pregunta: dorado solo si todavía no se ha fallado. */
  const reward = tries[question.id] ? 'silver' : 'gold';

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <RobotIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <RobotIcon name="check" />
        <strong>{t.correct}</strong>
        <span dangerouslySetInnerHTML={html(last.text)} />
        <span className={css.points}>+{last.points}</span>
      </p>
      {last.bonus > 0 && <p>{t.streak(last.bonus)}</p>}
      {question.explanation && <p dangerouslySetInnerHTML={html(question.explanation)} />}
    </div>
  );

  const body = () => {
    if (phase === 'wrong' && slip !== null) {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="drop">
          <p id={titleId} className={css['verdict-title']}>
            <RobotIcon name="cross" />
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

    if (phase === 'earned') {
      const done = slot === blocks - 1;

      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome="good">
            <p id={titleId} className={css['verdict-title']}>
              <RobotIcon name="chip" />
              {t.earned.title}
            </p>
            <p className={css['verdict-text']}>
              <strong>{t.earned.got(t.move(mission.blocks[slot]))}</strong>{' '}
              {done ? t.earned.full : t.earned.more(slot + 1, blocks)}
            </p>
            <p className={css.fact}>{t.facts[at % t.facts.length]}</p>
            {action(done ? t.earned.build : t.earned.next, onNext)}
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'build' || phase === 'run') {
      return (
        <>
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{phase === 'run' ? t.run : t.build.title(info.goal)}</h3>
            {phase === 'build' && (
              <>
                <p className={css.hint}>{t.build.help}</p>
                {result && <p className={css.note}>{t.build.again}</p>}
              </>
            )}
          </div>
          {phase === 'build' && !tried && praise}
        </>
      );
    }

    if (phase === 'crash' && result && result.end !== 'goal') {
      const step = program[result.at];
      const name = step.kind === 'move' ? t.move(mission.blocks[step.block]) : t.turns[step.turn];

      return (
        <div className={css.verdict} data-verdict="" data-outcome="warn">
          <p id={titleId} className={css['verdict-title']}>
            <RobotIcon name="warn" />
            {t.crash[result.end]}
          </p>
          <p className={css['verdict-text']}>
            {t.crashText[result.end](result.at + 1, name)} {t.fix}
          </p>
          {tried >= HINT_AFTER && locked < mission.solution.length && <p className={css.note}>{t.canHint}</p>}
          {action(t.crashNext, onContinue)}
        </div>
      );
    }

    if (phase === 'arrived') {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="good">
          <p id={titleId} className={css['verdict-title']}>
            <RobotIcon name="flag" />
            {info.works}
            <span className={css.points}>+{prize}</span>
          </p>
          <p className={css['verdict-text']}>
            <strong>{locked ? t.arrived.hinted : tried === 1 ? t.arrived.first : t.arrived.later(tried)}</strong>
          </p>
          <p className={css.fact}>{info.fact}</p>
          {action(at === total - 1 ? t.arrived.report : t.arrived.next, onNext)}
        </div>
      );
    }

    return (
      <>
        <div key={`q-${state.turn}`} className={css.ask} data-prompt="">
          <h3 id={titleId} dangerouslySetInnerHTML={html(question.question)} />
          <p className={css.hint}>{t.earn[reward]}</p>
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
            <span className={css.reward} data-quality={reward}>
              <RobotIcon name="chip" />
              {t.qualities[reward]}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
