import { useId } from 'react';

import { useLang } from '@/hooks';

import { GearIcon } from './engranajes-icons';
import { i18n } from './lib/constant';
import { fitOf, LETTERS, outputSpin, placeOf, SCORE, speedOf } from './lib/gears';

import type { EngranajesQuestion, State } from './types/types';

import css from './game-engranajes.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: EngranajesQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, por qué un engranaje no encaja, qué máquina viene y cómo quedó. */
export const EngranajesCard: React.FC<Props> = ({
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

  const { phase, at, options, crossed, slip, last, placed, misfit, guess, machines, tries } = state;
  const { index, slot } = placeOf(machines, at);
  const machine = machines[index];
  const info = t.machines[machine.theme];
  const gears = machine.trays.length;
  const free = options.findIndex((_, i) => !crossed.includes(i));
  /** El engranaje que se gana con esta pregunta: de bronce solo si todavía no se ha fallado. */
  const prize = tries[question.id] ? 'iron' : 'brass';

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <GearIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <GearIcon name="check" />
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
            <GearIcon name="cross" />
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

    if (phase === 'fit') {
      const fit = misfit === null ? 'ok' : fitOf(misfit, machine.radii[slot + 1]);

      return (
        <>
          {misfit !== null && fit !== 'ok' && (
            <div key={misfit} className={css.verdict} data-verdict="" data-outcome="warn">
              <p className={css['verdict-title']}>
                <GearIcon name="warn" />
                {t.fit.misfit[fit].title}
              </p>
              <p className={css['verdict-text']}>
                {t.fit.misfit[fit].text(Math.abs(misfit - machine.radii[slot + 1]))}
              </p>
            </div>
          )}
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{t.fit.title}</h3>
            <p className={css.hint}>{t.fit.help}</p>
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'placed' && placed) {
      const done = slot === gears - 1;

      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome="good">
            <p id={titleId} className={css['verdict-title']}>
              <GearIcon name="check" />
              {t.placed.title}
              {placed.points > 0 && <span className={css.points}>+{placed.points}</span>}
            </p>
            <p className={css['verdict-text']}>
              {placed.exact && `${t.placed.exact} `}
              {done ? t.placed.full : t.placed.chain(slot + 1, gears)}
            </p>
            <p className={css.fact}>{t.facts[at % t.facts.length]}</p>
            {action(done ? t.toRun : t.next, onNext)}
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'predict' || phase === 'run') {
      return (
        <div className={css.ask} data-prompt="">
          <h3 id={titleId}>{phase === 'run' ? t.run : t.predict.title(info.the)}</h3>
          {phase === 'predict' && <p className={css.hint}>{t.predict.help}</p>}
        </div>
      );
    }

    if (phase === 'ran') {
      const spin = outputSpin(machine);
      const right = guess === spin;
      const speed = speedOf(machine);
      const turns = speed.toLocaleString(t.locale, { maximumFractionDigits: 2 });

      return (
        <div className={css.verdict} data-verdict="" data-outcome={right ? 'good' : 'warn'}>
          <p id={titleId} className={css['verdict-title']}>
            <GearIcon name="machine" />
            {info.works}
            {right && <span className={css.points}>+{SCORE.guess}</span>}
          </p>
          <p className={css['verdict-text']}>
            <strong>{right ? t.ran.right(t.spinsLower[spin]) : t.ran.wrong(t.spinsLower[spin])}</strong>{' '}
            {t.ran.why(machine.radii.length - 1, spin === machine.motor)} {t.ran.speed(turns, speed === 1)}
          </p>
          <p className={css.fact}>{info.fact}</p>
          {action(at === total - 1 ? t.ran.report : t.ran.next, onNext)}
        </div>
      );
    }

    return (
      <>
        <div key={`q-${state.turn}`} className={css.ask} data-prompt="">
          <h3 id={titleId} dangerouslySetInnerHTML={html(question.question)} />
          <p className={css.hint}>{t.earn[prize]}</p>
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
            <span className={css.reward} data-quality={prize}>
              <GearIcon name="gear" />
              {t.qualities[prize]}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
