import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { LETTERS, MAX_ENERGY, RIVALS } from './lib/race';
import { VueltaIcon } from './vuelta-icons';

import type { Segment, State, VueltaQuestion } from './types/types';

import css from './game-vuelta.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: VueltaQuestion;
  state: State;
  stage: Segment[];
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, lo que se sabe antes de elegir la jugada y cómo quedó cada tramo. */
export const VueltaCard: React.FC<Props> = ({
  question,
  state,
  stage,
  answerRef,
  actionRef,
  onAnswer,
  onContinue,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();

  const { phase, at, options, crossed, slip, last, leg, gained, panela, energy, plans, moves } = state;
  const free = options.findIndex((_, i) => !crossed.includes(i));
  const { terrain, prize } = stage[at];
  const what = (i: number) => {
    const next = stage[i];

    return t.stretch(t.terrain[next.terrain], next.prize ? t.prize[next.prize] : undefined);
  };

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <VueltaIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <VueltaIcon name="check" />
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
        <div className={css.verdict} data-verdict="" data-outcome="flat">
          <p id={titleId} className={css['verdict-title']}>
            <VueltaIcon name="cross" />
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

    if (phase === 'move' || phase === 'ride') {
      const attackers = RIVALS.filter((rival) => plans[rival] === 'attack').map((rival) => t.riders[rival]);

      return (
        <>
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{phase === 'move' ? t.move.title : t.move.riding}</h3>
            <p className={css.alert} data-calm={!attackers.length || undefined}>
              <VueltaIcon name={attackers.length ? 'warning' : 'check'} />
              {attackers.length ? t.move.attacking(attackers) : t.move.calm}
            </p>
            <p className={css.hint}>{t.move.hint[prize ?? 'none']}</p>
            <p className={css.fuel}>
              <VueltaIcon name="energy" />
              <span>
                {gained ? t.move.energy(gained, energy.me) : energy.me >= MAX_ENERGY ? t.move.full : ''}
                {panela && ` ${t.move.panela}`}
              </span>
            </p>
            {at + 1 < stage.length && <p className={css.hint}>{t.move.next(what(at + 1))}</p>}
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'result' && leg) {
      const attackers = RIVALS.filter((rival) => moves[rival] === 'attack').map((rival) => t.riders[rival]);
      const title = leg.prize
        ? leg.place === 1
          ? t.result.won[leg.prize]
          : t.result.passed[leg.prize](t.ordinal(leg.place))
        : leg.place < leg.from
          ? t.result.up
          : leg.place > leg.from
            ? t.result.down
            : leg.place === 1
              ? t.result.lead
              : t.result.same;

      return (
        <>
          <div
            className={css.verdict}
            data-verdict=""
            data-outcome={leg.place === 1 || leg.place < leg.from ? 'good' : 'plain'}
          >
            <p id={titleId} className={css['verdict-title']}>
              <VueltaIcon name={leg.prize === 'mountain' ? 'mountain' : 'place'} />
              {title}
              {leg.points > 0 && <span className={css.points}>+{leg.points}</span>}
            </p>
            <p className={css['verdict-text']}>
              {t.result.place(t.ordinal(leg.place))}
              {attackers.length > 0 && ` ${t.result.attacked(attackers)}`}
            </p>
            {action(at === stage.length - 1 ? t.finish : t.next, onNext)}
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
            <span className={css.tag}>{t.stretchOf(at + 1, stage.length)}</span>
            <span className={css.terrain} data-terrain={prize ?? terrain}>
              {what(at)}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
