import { useId } from 'react';

import { useLang } from '@/hooks';

import { CucharaIcon } from './cuchara-icons';
import { i18n } from './lib/constant';
import { statementOf, versionOf } from './lib/race';

import type { CucharaRound, State } from './types/types';

import css from './game-cuchara.module.css';

interface Props {
  round: CucharaRound;
  state: State;
  roundsTotal: number;
  canBreathe: boolean;
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onChoose: (answer: boolean) => void;
  onBreathe: () => void;
  onContinue: () => void;
  onNext: () => void;
}

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

/** La consola: la afirmación con sus dos respuestas y lo que pasó con el huevo. */
export const CucharaCard: React.FC<Props> = ({
  round,
  state,
  roundsTotal,
  canBreathe,
  answerRef,
  actionRef,
  onChoose,
  onBreathe,
  onContinue,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();

  const { phase, queue, last, choice, hinted, tries } = state;
  // Tras un acierto la afirmación ya salió de la cola: mientras se ve, se sigue mostrando la que se acaba de resolver
  const statement = statementOf(round, phase === 'landed' || phase === 'wrong' ? last?.id : queue[0]);
  const judged = phase === 'landed' || phase === 'wrong';
  const version = statement && versionOf(statement, (tries[statement.id] ?? 0) - (judged ? 1 : 0));
  const lastStatement = statementOf(round, last?.id);
  const lastVersion = lastStatement && versionOf(lastStatement, (tries[lastStatement.id] ?? 1) - 1);
  const isLast = state.at === roundsTotal - 1;
  const playing = phase === 'ask' || phase === 'walking' || phase === 'landed';

  const body = () => {
    if (phase === 'won') {
      return (
        <div className={css.verdict} data-ok="">
          <p id={titleId} className={css['verdict-title']}>
            <CucharaIcon name="flag" />
            {t.won.title}
            {last && <span className={css.points}>+{last.points + state.roundBonus}</span>}
          </p>
          {state.roundBonus > 0 && (
            <p className={css.perk}>
              <CucharaIcon name="egg" />
              {t.won[state.roundMistakes ? 'whole' : 'clean'](state.roundBonus)}
            </p>
          )}
          {round.explanation && (
            <p className={css['verdict-text']} dangerouslySetInnerHTML={{ __html: round.explanation }} />
          )}
          {/* Plegado: el panel queda bajo y la meta sigue a la vista */}
          <details className={css.review}>
            <summary>{t.won.review}</summary>
            <dl className={css.answered}>
              {round.statements.map(({ id, statement: text, answer }) => (
                <div key={id}>
                  <dt dangerouslySetInnerHTML={{ __html: text }} />
                  <dd>{answer ? t.yes : t.no}</dd>
                </div>
              ))}
            </dl>
          </details>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onNext} onKeyDown={noRepeat}>
              {isLast ? t.won.finish : t.won.next}
              <CucharaIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    if (!version || !statement) return null;

    if (phase === 'wrong' && last) {
      const wrong = t.wrong[last.fell ? 'fall' : 'wobble'];

      return (
        <div className={css.verdict} data-fell={last.fell ? '' : undefined}>
          <p id={titleId} className={css['verdict-title']}>
            <CucharaIcon name={last.fell ? 'cross' : 'egg'} />
            {wrong.title}
          </p>
          <p className={css.quote} dangerouslySetInnerHTML={{ __html: version.statement }} />
          <p className={css['verdict-text']}>
            {t.answered}: <strong>{last.answer ? t.yes : t.no}</strong>. {t.statementIs(version.answer)}
          </p>
          {version.explanation && (
            <p className={css['verdict-text']} dangerouslySetInnerHTML={{ __html: version.explanation }} />
          )}
          <p className={css['verdict-text']}>
            {wrong.text} {t.back}
          </p>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onContinue} onKeyDown={noRepeat}>
              {last.fell ? t.newEgg : t.next}
              <CucharaIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    if (!playing) return null;

    return (
      <>
        <h3
          key={`s-${statement.id}-${state.turn}`}
          id={titleId}
          className={css.statement}
          dangerouslySetInnerHTML={{ __html: version.statement }}
        />

        {hinted && statement.hint && (
          <p className={css.hint}>
            <CucharaIcon name="wind" />
            <span>
              <strong>{t.hint}: </strong>
              <span dangerouslySetInnerHTML={{ __html: statement.hint }} />
            </span>
          </p>
        )}

        <div className={css.answers} role="group" aria-label={t.choose}>
          {[true, false].map((answer) => {
            const open = phase === 'ask';
            const picked = !open && choice === answer;
            const key = t.keys[answer ? 'yes' : 'no'];

            return (
              // `aria-disabled` y no `disabled`: el foco no se pierde mientras se camina
              <button
                key={String(answer)}
                ref={answer ? answerRef : undefined}
                type="button"
                className={css.answer}
                data-answer={answer}
                data-state={picked ? (phase === 'landed' ? 'ok' : 'walking') : undefined}
                aria-keyshortcuts={key}
                aria-disabled={!open || undefined}
                onClick={open ? () => onChoose(answer) : undefined}
                onKeyDown={noRepeat}
              >
                <CucharaIcon name={answer ? 'check' : 'cross'} className={css['answer-icon']} />
                <span>{answer ? t.yes : t.no}</span>
                <kbd aria-hidden="true">{key.toUpperCase()}</kbd>
              </button>
            );
          })}
        </div>

        <div className={css.tools}>
          <p className={css.meter} data-wobbly={state.wobble > 0 || undefined}>
            {phase === 'walking'
              ? t.walking
              : state.wobble > 0
                ? t.meter.wobbly(state.wobble)
                : t.meter.steady(queue.length)}
          </p>
          <button
            type="button"
            className={css.btn}
            data-variant="ghost"
            data-action="breathe"
            aria-disabled={!canBreathe || undefined}
            title={t.breatheHelp}
            onClick={canBreathe ? onBreathe : undefined}
          >
            <CucharaIcon name="wind" />
            {t.breathe}
          </button>
        </div>

        {/* Lo que pasó con la afirmación anterior */}
        {last?.ok && lastVersion && (
          <div className={css.banner}>
            <CucharaIcon name="check" />
            <p>
              <strong>
                {t.ok}
                {last.steadied && ` ${t.steadied}`}
              </strong>
              {lastVersion.explanation && <span dangerouslySetInnerHTML={{ __html: lastVersion.explanation }} />}
            </p>
            <span className={css.points}>+{last.points}</span>
          </div>
        )}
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
