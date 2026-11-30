import { useId } from 'react';

import { useLang } from '@/hooks';

import { GolosaIcon } from './golosa-icons';
import { i18n, SCORE } from './lib/constant';
import { columnsFor, hasLetters, LETTERS, squareKey, stoneFor } from './lib/court';

import type { Golosa, State } from './types/types';

import css from './game-golosa.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  golosa: Golosa;
  state: State;
  total: number;
  memory: boolean;
  /** La primera respuesta libre, cuando van debajo de la golosa: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  /** La primera respuesta al recordar: ahí va el foco. */
  chipRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (square: number) => void;
  onStone: () => void;
  onContinue: () => void;
  onDown: () => void;
  onRecall: (chip: number) => void;
  onNext: () => void;
}

/** La consola: la pregunta, lo que pasó con el último salto, la bajada de memoria y el cierre de cada golosa. */
export const GolosaCard: React.FC<Props> = ({
  golosa,
  state,
  total,
  memory,
  answerRef,
  chipRef,
  actionRef,
  onAnswer,
  onStone,
  onContinue,
  onDown,
  onRecall,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();

  const { phase, level, layout, path, last, echo, recallAt } = state;
  const { questions } = golosa;
  const current = questions[Math.min(level, questions.length - 1)];
  const doneAt = questions.findIndex(({ id }) => id === last?.id);
  const isLast = state.at === total - 1;
  /** La respuesta que se pisó en un nivel ya subido. */
  const steppedAt = (row: number) => layout[row][path[row]].text;

  /** El botón que avanza: bajar, pasar a la siguiente golosa o ver los resultados. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <GolosaIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el último acierto. */
  const praise = doneAt >= 0 && last && (
    <div className={css.praise}>
      <p>
        <GolosaIcon name="check" />
        <strong>{t.correct}</strong>
        <span dangerouslySetInnerHTML={html(steppedAt(doneAt))} />
        <span className={css.points}>+{last.points}</span>
      </p>
      {questions[doneAt].explanation && <p dangerouslySetInnerHTML={html(questions[doneAt].explanation)} />}
    </div>
  );

  /** La pregunta, con su encabezado. */
  const ask = (heading: string, text: string, hint?: string) => (
    <div key={`q-${state.turn}`} className={css.ask} data-prompt="">
      <p className={css.where}>{heading}</p>
      <h3 id={titleId} dangerouslySetInnerHTML={html(text)} />
      {hint && <p className={css.hint}>{hint}</p>}
    </div>
  );

  const body = () => {
    if (phase === 'home') {
      const remembered = state.recalled.filter(Boolean).length;

      return (
        <div className={css.verdict} data-ok="">
          <p id={titleId} className={css['verdict-title']}>
            <GolosaIcon name="trophy" />
            {t.home.title}
          </p>
          <p className={css.perk}>
            <GolosaIcon name="memory" />
            {t.home.score(remembered, questions.length, remembered * SCORE.memory)}
          </p>
          <details className={css.review}>
            <summary>{t.home.review}</summary>
            <ol className={css.path}>
              {questions.map(({ id, question }, i) => (
                <li key={id}>
                  <span dangerouslySetInnerHTML={html(question)} />
                  <b dangerouslySetInnerHTML={html(steppedAt(i))} />
                  <small data-ok={state.recalled[i] || undefined}>
                    <GolosaIcon name={state.recalled[i] ? 'check' : 'cross'} />
                    {state.recalled[i] ? t.home.remembered : t.home.forgotten}
                  </small>
                </li>
              ))}
            </ol>
          </details>
          {action(isLast ? t.finish : t.next, onNext)}
        </div>
      );
    }

    if (phase === 'sky') {
      return (
        <>
          {praise}
          <div className={css.verdict} data-ok="">
            <p id={titleId} className={css['verdict-title']}>
              <GolosaIcon name="sun" />
              {t.sky_.title}
              {state.skyBonus > 0 && <span className={css.points}>+{state.skyBonus}</span>}
            </p>
            {state.skyBonus > 0 && <p className={css.perk}>{t.sky_.clean(state.skyBonus)}</p>}
            {memory && (
              <p className={css.perk}>
                <GolosaIcon name="rain" />
                {t.sky_.rain}
              </p>
            )}
            {memory ? action(t.sky_.down, onDown) : action(isLast ? t.finish : t.next, onNext)}
          </div>
        </>
      );
    }

    if (phase === 'recall') {
      return (
        <>
          {echo && (
            <p className={css.echo} data-ok={echo.ok || undefined}>
              <GolosaIcon name={echo.ok ? 'check' : 'cross'} />
              <span
                dangerouslySetInnerHTML={html(
                  (echo.ok ? t.recall.right : t.recall.wrong)(echo.level + 1, steppedAt(echo.level))
                )}
              />
              {echo.ok && <span className={css.points}>+{SCORE.memory}</span>}
            </p>
          )}
          {ask(t.recall.question(recallAt + 1), questions[recallAt].question)}
          <div className={css.chips} role="group" aria-label={t.answers} data-columns={columnsFor(state.chips)}>
            {state.chips.map((chip, i) => (
              <button
                key={`${recallAt}-${i}`}
                ref={i === 0 ? chipRef : undefined}
                type="button"
                className={css.chip}
                data-chip={i}
                aria-keyshortcuts={`${i + 1}`}
                onClick={() => onRecall(i)}
                onKeyDown={noRepeat}
              >
                <span className={css.number} aria-hidden="true">
                  {i + 1}
                </span>
                <span dangerouslySetInnerHTML={html(chip)} />
              </button>
            ))}
          </div>
        </>
      );
    }

    const letters = hasLetters(current);

    if (phase === 'wrong' && state.slip !== null) {
      return (
        <div className={css.verdict}>
          <p id={titleId} className={css['verdict-title']}>
            <GolosaIcon name="cross" />
            {t.wrong.title}
          </p>
          <p className={css.quote}>
            {t.wrong.chosen}: {letters && `${LETTERS[state.slip]}. `}
            <span dangerouslySetInnerHTML={html(layout[level][state.slip].text)} />
          </p>
          <p className={css['verdict-text']}>{t.wrong.back}</p>
          {action(t.wrong.next, onContinue)}
        </div>
      );
    }

    const squares = layout[level];
    const free = squares.findIndex((_, i) => !state.crossed.includes(squareKey(level, i)));
    const canToss = !state.helpUsed && stoneFor(squares, level, state.crossed) !== undefined;
    // En una golosa donde todo es de dos respuestas no se ofrece la piedrita
    const offers = layout.some((row) => row.length > 2);

    return (
      <>
        {praise}
        {ask(t.level(level + 1, questions.length), current.question, letters ? t.pick : t.choose)}

        {letters && (
          <div
            className={css.chips}
            role="group"
            aria-label={t.answers}
            data-columns={columnsFor(squares.map(({ text }) => text))}
          >
            {squares.map((square, i) => {
              const key = squareKey(level, i);
              const out = state.crossed.includes(key);

              return (
                <button
                  key={key}
                  ref={i === free ? answerRef : undefined}
                  type="button"
                  className={css.chip}
                  data-answer={i}
                  data-crossed={out || undefined}
                  aria-keyshortcuts={`${i + 1} ${LETTERS[i]}`}
                  aria-disabled={out || undefined}
                  onClick={out ? undefined : () => onAnswer(i)}
                  onKeyDown={noRepeat}
                >
                  <span className={css.number} aria-hidden="true">
                    {LETTERS[i]}
                  </span>
                  <span dangerouslySetInnerHTML={html(square.text)} />
                  {out && <span className="u-sr-only">, {t.crossed}</span>}
                  {state.stone === key && <GolosaIcon name="pebble" className={css['chip-pebble']} />}
                </button>
              );
            })}
          </div>
        )}

        {offers && (
          <div className={css.tools}>
            <button
              type="button"
              className={css.btn}
              data-variant="ghost"
              data-action="stone"
              aria-disabled={!canToss || undefined}
              title={t.stoneHelp}
              onClick={canToss ? onStone : undefined}
              onKeyDown={noRepeat}
            >
              <GolosaIcon name="pebble" />
              {t.stone}
            </button>
          </div>
        )}
      </>
    );
  };

  return (
    <section className={css.card} aria-labelledby={titleId}>
      <p className={css['card-head']}>
        <span className={css.tag}>{total > 1 ? t.round(state.at + 1, total) : t.court}</span>
      </p>

      {body()}
    </section>
  );
};
