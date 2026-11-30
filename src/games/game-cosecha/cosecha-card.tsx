import { useId } from 'react';

import { useLang } from '@/hooks';

import { CosechaIcon } from './cosecha-icons';
import { i18n } from './lib/constant';
import { statementOf } from './lib/harvest';

import type { Choice, CosechaRound, Pace, State } from './types/types';

import css from './game-cosecha.module.css';

const CHOICES: Choice[] = ['basket', 'drop'];
const PACES: Pace[] = ['calm', 'rhythm'];

interface Props {
  round: CosechaRound;
  state: State;
  roundsTotal: number;
  /** Sin animaciones solo existe «Sin prisa». */
  canRhythm: boolean;
  canTinto: boolean;
  answerRef: React.Ref<HTMLButtonElement>;
  paceRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onStart: (pace: Pace) => void;
  onDecide: (choice: Choice) => void;
  onTinto: () => void;
  onPace: (pace: Pace) => void;
  onPause: () => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la afirmación del grano, las dos decisiones y lo que pasó. */
export const CosechaCard: React.FC<Props> = ({
  round,
  state,
  roundsTotal,
  canRhythm,
  canTinto,
  answerRef,
  paceRef,
  actionRef,
  onStart,
  onDecide,
  onTinto,
  onPace,
  onPause,
  onContinue,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const promptId = useId();

  const { phase, queue, last, pace, paused, hinted, tintos, choice } = state;
  // Tras un acierto el grano ya salió de la cola: mientras se ve, se sigue mostrando el que se acaba de resolver
  const statement = statementOf(round, phase === 'landed' ? last?.id : queue[0]);
  const lastStatement = statementOf(round, last?.id);
  const isLast = state.at === roundsTotal - 1;
  const rhythm = canRhythm && pace === 'rhythm';
  const playing = phase === 'drop' || phase === 'falling' || phase === 'landed';

  return (
    <section className={css.card} aria-labelledby={promptId}>
      <p className={css['card-head']}>
        <span className={css.tag}>
          <CosechaIcon name="bean" />
          {round.title}
        </span>
        <span className={css.leg}>{t.round(state.at + 1, roundsTotal)}</span>
      </p>

      <h3 id={promptId} className={css.prompt} dangerouslySetInnerHTML={{ __html: round.prompt }} />

      {phase === 'ready' ? (
        <div className={css.ready} role="group" aria-label={t.ready.title}>
          <p className={css['ready-title']}>{t.ready.title}</p>
          {PACES.map((option, i) => (
            <button
              key={option}
              ref={i === 0 ? paceRef : undefined}
              type="button"
              className={css.option}
              data-pace={option}
              onClick={() => onStart(option)}
            >
              <CosechaIcon name={option === 'calm' ? 'cup' : 'clock'} />
              <strong>{t.ready[option].name}</strong>
              <span>{t.ready[option].text}</span>
            </button>
          ))}
        </div>
      ) : phase === 'harvested' ? (
        <div className={css.verdict} data-ok="">
          <p className={css['verdict-title']}>
            <CosechaIcon name="basket" />
            {t.done.title}
            {last && <span className={css.points}>+{last.points + state.roundBonus}</span>}
          </p>
          {round.explanation && (
            <p className={css['verdict-text']} dangerouslySetInnerHTML={{ __html: round.explanation }} />
          )}
          <ul className={css.sorted} aria-label={t.done.review}>
            {round.statements.map(({ id, text, truth }) => (
              <li key={id}>
                <span className={css.truth} data-truth={truth}>
                  {t.done.truth[`${truth}`]}
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
          {state.roundBonus > 0 && (
            <p className={css.perk}>
              <CosechaIcon name="star" />
              {t.done.bonus(state.roundBonus)}
            </p>
          )}
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onNext}>
              {isLast ? t.done.finish : t.done.next}
              <CosechaIcon name="arrow" />
            </button>
          </div>
        </div>
      ) : phase === 'wrong' || phase === 'missed' ? (
        <div className={css.verdict} data-missed={phase === 'missed' ? '' : undefined}>
          <p className={css['verdict-title']}>
            <CosechaIcon name={phase === 'missed' ? 'clock' : 'cross'} />
            {phase === 'missed' || !last ? t.missed.title : t.wrong.title[last.choice]}
          </p>
          {statement && <p className={css.quote}>«{statement.text}»</p>}
          <p className={css['verdict-text']}>
            {phase === 'missed' || !last ? t.missed.text : t.wrong.text[last.choice]}
          </p>
          {phase === 'wrong' && statement?.explanation && (
            <p className={css['verdict-text']} dangerouslySetInnerHTML={{ __html: statement.explanation }} />
          )}
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onContinue}>
              {phase === 'missed' ? t.missed.next : t.wrong.next}
              <CosechaIcon name="arrow" />
            </button>
          </div>
        </div>
      ) : (
        playing &&
        statement && (
          <>
            <div key={statement.id} className={css.statement}>
              <p className={css.kicker}>{t.kicker}</p>
              <p className={css['statement-text']}>{statement.text}</p>
              {hinted && statement.hint && (
                <p className={css.hint}>
                  <CosechaIcon name="bulb" />
                  <span>
                    <strong>{t.hint}: </strong>
                    <span dangerouslySetInnerHTML={{ __html: statement.hint }} />
                  </span>
                </p>
              )}
            </div>

            <div className={css.answers} role="group" aria-label={t.decide}>
              {CHOICES.map((option) => (
                // `aria-disabled` y no `disabled`: el foco no se pierde mientras el grano baja
                <button
                  key={option}
                  ref={option === 'basket' ? answerRef : undefined}
                  type="button"
                  className={css.answer}
                  data-choice={option}
                  data-picked={(phase !== 'drop' && choice === option) || undefined}
                  aria-keyshortcuts={t.answer[option].key}
                  aria-disabled={phase !== 'drop' || undefined}
                  onClick={phase === 'drop' ? () => onDecide(option) : undefined}
                  onKeyDown={(event) => event.repeat && event.preventDefault()}
                >
                  <CosechaIcon name={option === 'basket' ? 'basket' : 'down'} />
                  <strong>{t.answer[option].name}</strong>
                  <span>{t.answer[option].means}</span>
                  <kbd aria-hidden="true">{t.answer[option].key}</kbd>
                </button>
              ))}
            </div>

            <div className={css.tools}>
              <button
                type="button"
                className={css.btn}
                data-variant="ghost"
                data-action="tinto"
                aria-disabled={!canTinto || undefined}
                title={t.tintoHelp}
                onClick={canTinto ? onTinto : undefined}
              >
                <CosechaIcon name="cup" />
                {t.tinto}
                <span className={css.count}>{tintos}</span>
              </button>

              {canRhythm && (
                <div className={css.paces} role="group" aria-label={t.pace}>
                  {PACES.map((option) => (
                    <button
                      key={option}
                      type="button"
                      data-pace={option}
                      aria-pressed={pace === option}
                      onClick={() => onPace(option)}
                    >
                      {t[option]}
                    </button>
                  ))}
                </div>
              )}

              {rhythm && (
                <button type="button" className={css.btn} data-variant="ghost" data-action="pause" onClick={onPause}>
                  <CosechaIcon name={paused ? 'play' : 'pause'} />
                  {paused ? t.resume : t.pause}
                </button>
              )}
            </div>

            {/* Lo que pasó con el grano anterior; antes del primero, qué hacer */}
            {last?.ok && lastStatement ? (
              <div className={css.banner} data-ok="">
                <CosechaIcon name="check" />
                <p>
                  <strong>
                    {t.ok[last.choice]}
                    {last.height > 0 && ` ${t.height(last.height)}.`}
                    {last.earned && ` ${t.earned}`}
                  </strong>
                  {lastStatement.explanation && (
                    <span dangerouslySetInnerHTML={{ __html: lastStatement.explanation }} />
                  )}
                </p>
                <span className={css.points}>+{last.points}</span>
              </div>
            ) : (
              <div className={css.banner}>
                <p>{t.how}</p>
              </div>
            )}
          </>
        )
      )}
    </section>
  );
};
