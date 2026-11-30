import { useId } from 'react';

import { useLang } from '@/hooks';

import { capacityOf, LETTERS, limitOf, materialFor, SCORE, STRENGTH, VEHICLES, weakOf } from './lib/bridge';
import { i18n } from './lib/constant';
import { PuenteIcon } from './puente-icons';

import type { PuenteQuestion, Slot, State } from './types/types';

import css from './game-puente.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: PuenteQuestion;
  state: State;
  slots: Slot[];
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, qué hacer con la viga, cómo quedó puesta y el resultado de la prueba de carga. */
export const PuenteCard: React.FC<Props> = ({
  question,
  state,
  slots,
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

  const { phase, at, options, crossed, slip, last, hand, placed, pieces, passed, driving, failed, tries } = state;
  const free = options.findIndex((_, i) => !crossed.includes(i));
  /** La viga que se gana con esta pregunta: de acero solo si todavía no se ha fallado. */
  const prize = materialFor(!tries[question.id]);
  const tons = (value: number) => value.toLocaleString(t.locale);
  const named = ({ kind, n }: Slot) => t.slots[kind](n);

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <PuenteIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <PuenteIcon name="check" />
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
        <div className={css.verdict} data-verdict="" data-outcome="drop">
          <p id={titleId} className={css['verdict-title']}>
            <PuenteIcon name="cross" />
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

    if (phase === 'place' && hand) {
      const upgrade = pieces.every(Boolean);

      return (
        <>
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{t.place.title[hand]}</h3>
            <p className={css.hint}>{upgrade ? t.place.upgrade : t.place.help[hand]}</p>
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'result' && placed) {
      const slot = placed.slot === null ? null : slots[placed.slot];
      const weak = slot !== null && slot.effort > 1 && pieces[slot.id]?.material === 'wood';
      const title = !slot
        ? 'spare'
        : weak
          ? 'weak'
          : placed.material === 'steel' && slot.effort === 1
            ? 'fine'
            : 'good';
      const text = slot
        ? [
            t.result.done(t.beam[placed.material], named(slot), t.effort(t.efforts[slot.effort])),
            weak ? t.result.holds(t.vehicles[limitOf(STRENGTH.wood[slot.effort])].the) : ''
          ]
        : [t.result.stored];

      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome={weak ? 'warn' : 'good'}>
            <p id={titleId} className={css['verdict-title']}>
              <PuenteIcon name={weak ? 'warn' : 'check'} />
              {t.result[title]}
              {placed.points > 0 && <span className={css.points}>+{placed.points}</span>}
            </p>
            <p className={css['verdict-text']}>
              {text.filter(Boolean).join(' ')} {t.result.capacity(tons(capacityOf(slots, pieces)))}
            </p>
            {(placed.reinforced !== null || placed.bonus > 0) && (
              <p className={css.tip}>
                <PuenteIcon name="helmet" />
                {placed.reinforced !== null
                  ? t.result.reinforced(named(slots[placed.reinforced]))
                  : t.result.crew(placed.bonus)}
              </p>
            )}
            <p className={css.fact}>{t.facts[at % t.facts.length]}</p>
            {action(at === total - 1 ? t.toTest : t.next, onNext)}
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'test') {
      const approved = passed === VEHICLES.length;

      if (!approved && !failed) {
        const crossedOne = passed ? VEHICLES[passed - 1] : null;

        return (
          <>
            <div className={css.ask} data-prompt="">
              <h3 id={titleId}>{t.test.title}</h3>
              <p className={css.hint}>{t.test.help}</p>
            </div>
            {crossedOne && !driving && (
              <div className={css.praise}>
                <p>
                  <PuenteIcon name="check" />
                  <strong>{t.test.crossed(t.vehicles[crossedOne.id].the, crossedOne.points)}</strong>
                </p>
              </div>
            )}
          </>
        );
      }

      const stopper = failed ? VEHICLES[passed] : null;
      const broken = stopper ? weakOf(slots, pieces, stopper.weight).map((id) => named(slots[id])) : [];

      return (
        <div className={css.verdict} data-verdict="" data-outcome={stopper ? 'warn' : 'good'}>
          <p id={titleId} className={css['verdict-title']}>
            <PuenteIcon name={stopper ? 'warn' : 'cup'} />
            {stopper ? t.test.stopped(t.vehicles[stopper.id].the) : t.test.approved}
          </p>
          <p className={css['verdict-text']}>
            {stopper
              ? t.test.broke(broken.join(t.test.and), tons(capacityOf(slots, pieces)))
              : t.test.approvedText(SCORE.approved)}
          </p>
          {action(t.test.next, onNext)}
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
            <span className={css.reward}>
              <PuenteIcon name="beam" />
              {t.beam[prize]}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
