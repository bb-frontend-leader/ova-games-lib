import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { adviceFor, frontier, portsOf, questionOf, shapeOf } from './lib/pipes';
import { TuberiaIcon } from './tuberia-icons';
import { HandPiece, HoleShape } from './tuberia-pipe';

import type { Side, State, TuberiaRound } from './types/types';

import css from './game-tuberias.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  round: TuberiaRound;
  state: State;
  roundsTotal: number;
  /** La primera opción disponible: ahí vuelve el foco. */
  optionRef: React.Ref<HTMLButtonElement>;
  rotateRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (slot: number) => void;
  onAdvice: () => void;
  onRotate: () => void;
  onPick: (index: number) => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, la pieza que se ganó y los huecos donde puede ir. */
export const TuberiaCard: React.FC<Props> = ({
  round,
  state,
  roundsTotal,
  optionRef,
  rotateRef,
  actionRef,
  onAnswer,
  onAdvice,
  onRotate,
  onPick,
  onContinue,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const hintId = useId();

  const { phase, queue, order, ruled, turns, last, gaps, placed, route, leak } = state;
  const answered = phase === 'place' || phase === 'laying' || phase === 'wrong';
  // Tras un acierto la pregunta ya salió de la cola: mientras se instala, se sigue mostrando la que se resolvió
  const question = questionOf(round, answered ? last?.id : queue[0]);
  const isLast = state.at === roundsTotal - 1;
  const next = frontier(gaps, placed);
  const sides = (list: Side[]) => t.needs(t.sides[list[0]], t.sides[list[1]]);

  const body = () => {
    if (phase === 'won') {
      return (
        <div className={css.verdict} data-ok="">
          <p id={titleId} className={css['verdict-title']}>
            <TuberiaIcon name="trophy" />
            {t.won.title}
            {state.bonus > 0 && <span className={css.points}>+{state.bonus}</span>}
          </p>
          <p className={css.perk}>
            <TuberiaIcon name="drop" />
            {state.bonus ? t.won.bonus(state.bonus) : t.won.noBonus}
          </p>
          {round.explanation && <p className={css['verdict-text']} dangerouslySetInnerHTML={html(round.explanation)} />}
          {/* Plegado: el panel queda bajo y la finca sigue a la vista */}
          <details className={css.review}>
            <summary>{t.won.review}</summary>
            <dl className={css.answered}>
              {round.questions.map(({ id, question: text, options }) => (
                <div key={id}>
                  <dt dangerouslySetInnerHTML={html(text)} />
                  <dd dangerouslySetInnerHTML={html(options.find((o) => o.state === 'success')?.label ?? '')} />
                </div>
              ))}
            </dl>
          </details>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onNext} onKeyDown={noRepeat}>
              {isLast ? t.won.finish : t.won.next}
              <TuberiaIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    if (!question) return null;

    if (phase === 'wrong' && last) {
      return (
        <div className={css.verdict}>
          <p id={titleId} className={css['verdict-title']}>
            <TuberiaIcon name="cross" />
            {t.wrong.title}
          </p>
          <p className={css.quote} dangerouslySetInnerHTML={html(question.question)} />
          <div className={css.chosen}>
            <strong>{t.wrong.chosen}</strong>
            <span dangerouslySetInnerHTML={html(question.options[last.option].label)} />
          </div>
          <p className={css['verdict-text']}>{t.wrong.back}</p>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onContinue} onKeyDown={noRepeat}>
              {t.wrong.next}
              <TuberiaIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    if (answered && last) {
      const placing = phase === 'place';
      // La pieza tiene la forma del primer hueco pendiente cuando se ganó
      const index = placing ? next : placed[placed.length - 1];
      const shape = index === undefined ? 'straight' : shapeOf(route[index]);
      const label = `${t.shapes[shape]}: ${t.joins(...(portsOf(shape, turns).map((s) => t.sides[s]) as [string, string]))}`;

      return (
        <>
          <div className={css.verdict} data-ok="">
            <p id={titleId} className={css['verdict-title']}>
              <TuberiaIcon name="check" />
              {t.correct.title}
              <span className={css.points}>+{last.points}</span>
            </p>
            <p
              className={css['verdict-text']}
              dangerouslySetInnerHTML={html(
                question.explanation ?? question.options.find((o) => o.state === 'success')?.label ?? ''
              )}
            />
          </div>

          <div className={css.workshop}>
            <HandPiece shape={shape} turns={turns} className={css.hand} spinClass={css.spin} />
            <p className={css['hand-text']}>
              <strong>{t.hand}</strong>
              <span data-piece-label="">{label}</span>
            </p>
            <button
              ref={rotateRef}
              type="button"
              className={css.btn}
              data-action="rotate"
              aria-keyshortcuts={t.rotateKey.toUpperCase()}
              aria-disabled={!placing || undefined}
              onClick={placing ? onRotate : undefined}
              onKeyDown={noRepeat}
            >
              <TuberiaIcon name="rotate" />
              {t.rotate}
            </button>
          </div>

          <p id={hintId} className={css.hint} data-leak={(placing && leak) || undefined ? '' : undefined}>
            {!placing && t.laying}
            {placing && (leak ? t.leak(gaps.indexOf(leak.index) + 1) : t.place)}
          </p>

          <div className={css.holes} role="group" aria-label={t.holes} aria-describedby={hintId}>
            {gaps.map((gap, i) =>
              placed.includes(gap) ? null : (
                <button
                  key={gap}
                  type="button"
                  className={css.hole}
                  data-hole={gap}
                  aria-keyshortcuts={`${i + 1}`}
                  aria-disabled={!placing || undefined}
                  onClick={placing ? () => onPick(gap) : undefined}
                  onKeyDown={noRepeat}
                >
                  <span className={css.number} aria-hidden="true">
                    {i + 1}
                  </span>
                  <HoleShape from={route[gap].from} to={route[gap].to} className={css.shape} />
                  <span className="u-sr-only" data-needs="">
                    {t.hole(i + 1)}: {sides([route[gap].from, route[gap].to])}
                  </span>
                </button>
              )
            )}
          </div>
        </>
      );
    }

    const canAdvise = !state.helpUsed && adviceFor(question, ruled) !== undefined;
    const firstFree = order.findIndex((option) => !ruled.includes(option));

    return (
      <>
        <h3
          key={`q-${question.id}-${state.turn}`}
          id={titleId}
          className={css.question}
          dangerouslySetInnerHTML={html(question.question)}
        />
        <p id={hintId} className={css.hint}>
          {t.choose}
        </p>

        <div className={css.options} role="group" aria-label={t.options} aria-describedby={hintId}>
          {order.map((option, slot) => {
            const out = ruled.includes(option);

            return (
              <button
                key={`${question.id}-${option}`}
                ref={slot === firstFree ? optionRef : undefined}
                type="button"
                className={css.option}
                data-slot={slot}
                data-option={option}
                data-ruled={out || undefined}
                aria-keyshortcuts={`${slot + 1}`}
                aria-disabled={out || undefined}
                onClick={out ? undefined : () => onAnswer(slot)}
                onKeyDown={noRepeat}
              >
                <span className={css.number} aria-hidden="true">
                  {slot + 1}
                </span>
                <span className={css.label}>
                  <span dangerouslySetInnerHTML={html(question.options[option].label)} />
                  {out && <small>{t.ruledOut}</small>}
                </span>
              </button>
            );
          })}
        </div>

        <div className={css.tools}>
          <button
            type="button"
            className={css.btn}
            data-variant="ghost"
            data-action="advice"
            aria-disabled={!canAdvise || undefined}
            title={t.adviceHelp}
            onClick={canAdvise ? onAdvice : undefined}
            onKeyDown={noRepeat}
          >
            <TuberiaIcon name="bulb" />
            {t.advice}
          </button>
        </div>
      </>
    );
  };

  return (
    <section className={css.card} aria-labelledby={titleId}>
      <p className={css['card-head']}>
        <span className={css.tag}>{round.title}</span>
        <span className={css.leg}>{t.round(state.at + 1, roundsTotal)}</span>
      </p>

      {body()}
    </section>
  );
};
