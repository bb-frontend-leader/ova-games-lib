import { useId } from 'react';

import { useLang } from '@/hooks';

import { CostalIcon } from './costal-icons';
import { FALL_METERS, i18n, METERS, RIVALS } from './lib/constant';
import { placeOf, questionOf, standingsOf } from './lib/race';

import type { EncostaladosRound, Jump, State } from './types/types';

import css from './game-encostalados.module.css';

const JUMPS: Jump[] = ['short', 'long'];

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

interface Props {
  round: EncostaladosRound;
  state: State;
  roundsTotal: number;
  /** Por qué no se puede saltar largo ahora (`null` si se puede). */
  lock: 'sore' | 'retry' | null;
  canCheer: boolean;
  jumpRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onJump: (jump: Jump) => void;
  onChoose: (answer: number) => void;
  onCheer: () => void;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, el salto, las respuestas y lo que pasó en la pista. */
export const CostalCard: React.FC<Props> = ({
  round,
  state,
  roundsTotal,
  lock,
  canCheer,
  jumpRef,
  actionRef,
  onJump,
  onChoose,
  onCheer,
  onContinue,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();

  const { phase, queue, order, last, choice, discarded, meters, jumps } = state;
  // Tras un acierto la pregunta ya salió de la cola: mientras se ve, se sigue mostrando la que se acaba de resolver
  const question = questionOf(round, phase === 'landed' || phase === 'wrong' ? last?.id : queue[0]);
  const lastQuestion = questionOf(round, last?.id);
  const isLast = state.at === roundsTotal - 1;
  const open = phase === 'ask';
  const playing = open || phase === 'jumping' || phase === 'landed';
  // Mientras se salta se muestra el salto que se usó
  const selected: Jump = phase === 'landed' && last ? last.jump : lock ? 'short' : state.jump;
  const place = placeOf(meters, jumps, round);

  const body = () => {
    if (phase === 'won') {
      return (
        <div className={css.verdict} data-ok="">
          <p id={titleId} className={css['verdict-title']}>
            <CostalIcon name={place === 1 ? 'trophy' : 'flag'} />
            {t.won.title[place - 1]}
            {last && <span className={css.points}>+{last.points + state.roundBonus}</span>}
          </p>
          {state.roundBonus > 0 && (
            <p className={css.perk}>
              <CostalIcon name="podium" />
              {t.won.bonus(state.roundBonus)}
            </p>
          )}
          <ol className={css.standings} aria-label={t.won.standings}>
            {standingsOf(meters, jumps, round).map(({ who, meters: reached }, i) => (
              <li key={who} data-me={who === -1 || undefined}>
                <span className={css.spot}>{t.place(i + 1)}</span>
                <strong>{who === -1 ? t.you : RIVALS[who].name}</strong>
                <span>{reached} m</span>
              </li>
            ))}
          </ol>
          {round.explanation && (
            <p className={css['verdict-text']} dangerouslySetInnerHTML={{ __html: round.explanation }} />
          )}
          {/* Plegado: el panel queda bajo y la llegada sigue a la vista */}
          <details className={css.review}>
            <summary>{t.won.review}</summary>
            <dl className={css.answered}>
              {round.questions.map(({ id, question: text, answers }) => (
                <div key={id}>
                  <dt dangerouslySetInnerHTML={{ __html: text }} />
                  <dd dangerouslySetInnerHTML={{ __html: answers.find((a) => a.state === 'success')?.label ?? '' }} />
                </div>
              ))}
            </dl>
          </details>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onNext} onKeyDown={noRepeat}>
              {isLast ? t.won.finish : t.won.next}
              <CostalIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    if (!question) return null;

    if (phase === 'wrong' && last) {
      const wrong = t.wrong[last.jump];

      return (
        <div className={css.verdict} data-fell={last.jump === 'long' ? '' : undefined}>
          <p id={titleId} className={css['verdict-title']}>
            <CostalIcon name="cross" />
            {wrong.title}
          </p>
          <p className={css.quote} dangerouslySetInnerHTML={{ __html: question.question }} />
          <p className={css['verdict-text']}>
            {t.answered}: <strong dangerouslySetInnerHTML={{ __html: question.answers[last.answer].label }} />
          </p>
          <p className={css['verdict-text']}>{wrong.text(-last.gain)}</p>
          <p className={css['verdict-text']}>{t.back}</p>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onContinue} onKeyDown={noRepeat}>
              {last.jump === 'long' ? t.getUp : t.next}
              <CostalIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    if (!playing) return null;

    return (
      <>
        <h3
          key={`q-${question.id}-${state.turn}`}
          id={titleId}
          className={css.question}
          dangerouslySetInnerHTML={{ __html: question.question }}
        />

        <div className={css.jumps} role="group" aria-label={t.jumpLabel}>
          {JUMPS.map((jump) => {
            const locked = jump === 'long' && !!lock && open;
            const key = t.jumpKeys[jump];

            return (
              // `aria-disabled` y no `disabled`: el motivo del bloqueo se puede leer con el teclado
              <button
                key={jump}
                ref={jump === 'short' ? jumpRef : undefined}
                type="button"
                className={css.jump}
                data-jump={jump}
                aria-pressed={selected === jump}
                aria-keyshortcuts={key}
                aria-disabled={!open || locked || undefined}
                onClick={open && !locked ? () => onJump(jump) : undefined}
                onKeyDown={noRepeat}
              >
                <CostalIcon name={jump} className={css['jump-icon']} />
                <strong>{t.jump[jump]}</strong>
                <span>{locked ? t.locked[lock] : t.jumpText[jump](METERS[jump], FALL_METERS)}</span>
                <kbd aria-hidden="true">{key.toUpperCase()}</kbd>
              </button>
            );
          })}
        </div>

        <div className={css.answers} role="group" aria-label={t.answers}>
          {order.map((answer, i) => {
            const out = answer === discarded;
            const picked = !open && choice === answer;

            return (
              <button
                key={`${question.id}-${answer}`}
                type="button"
                className={css.answer}
                data-answer={answer}
                data-discarded={out || undefined}
                data-state={picked ? (phase === 'landed' ? 'ok' : 'jumping') : undefined}
                aria-keyshortcuts={`${i + 1}`}
                aria-disabled={!open || out || undefined}
                onClick={open && !out ? () => onChoose(answer) : undefined}
                onKeyDown={noRepeat}
              >
                <span className={css.number} aria-hidden="true">
                  {i + 1}
                </span>
                <span className={css.label} dangerouslySetInnerHTML={{ __html: question.answers[answer].label }} />
                {out && <small>{t.discarded}</small>}
              </button>
            );
          })}
        </div>

        <div className={css.tools}>
          <p className={css.meter}>{phase === 'jumping' ? t.jumping : jumps ? t.standing(place, meters) : t.start}</p>
          <button
            type="button"
            className={css.btn}
            data-variant="ghost"
            data-action="cheer"
            aria-disabled={!canCheer || undefined}
            title={t.cheerHelp}
            onClick={canCheer ? onCheer : undefined}
            onKeyDown={noRepeat}
          >
            <CostalIcon name="megaphone" />
            {t.cheer}
          </button>
        </div>

        {/* Lo que pasó con la pregunta anterior */}
        {last?.ok && lastQuestion && (
          <div className={css.banner}>
            <CostalIcon name="check" />
            <p>
              <strong>
                {t.ok[last.jump]} {t.gain(last.gain)}
              </strong>
              {lastQuestion.explanation && <span dangerouslySetInnerHTML={{ __html: lastQuestion.explanation }} />}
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
