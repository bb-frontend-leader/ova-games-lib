import { useId } from 'react';

import { useLang } from '@/hooks';

import { CanicasIcon } from './canicas-icons';
import { i18n } from './lib/constant';
import { LETTERS } from './lib/match';
import { aimedAt, MAX_ANGLE } from './lib/physics';

import type { CanicasQuestion, State } from './types/types';

import css from './game-canicas.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: CanicasQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  /** El control de dirección: ahí llega el foco al apuntar. */
  aimRef: React.Ref<HTMLInputElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onAim: (change: { angle?: number; power?: number }) => void;
  onShoot: () => void;
  onNext: () => void;
}

/** La consola: la pregunta, los controles del tiro y lo que dio. */
export const CanicasCard: React.FC<Props> = ({
  question,
  state,
  total,
  answerRef,
  actionRef,
  aimRef,
  onAnswer,
  onContinue,
  onAim,
  onShoot,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const targetId = useId();

  const { phase, at, options, crossed, slip, last, haul, marbles, angle, power, big } = state;
  const free = options.findIndex((_, i) => !crossed.includes(i));

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <CanicasIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: sigue a la vista mientras se tira. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <CanicasIcon name="check" />
        <strong>{t.correct}</strong>
        <span dangerouslySetInnerHTML={html(last.text)} />
        <span className={css.points}>+{last.points}</span>
      </p>
      {question.explanation && <p dangerouslySetInnerHTML={html(question.explanation)} />}
    </div>
  );

  const aimControls = () => {
    const open = phase === 'aim';
    const target = aimedAt(marbles, angle, big);
    const aimsAt = target ? t.aim.target(t.colors[target.color]) : t.aim.noTarget;

    /** Enter en un control también tira. */
    const onKeyDown = (event: React.KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat) return;

      event.preventDefault();
      onShoot();
    };

    return (
      <>
        <div className={css.ask} data-prompt="">
          <h3 id={titleId}>{open ? t.aim.title : t.aim.rolling}</h3>
        </div>
        <div className={css.controls} data-controls="">
          <label className={css.control}>
            <span>{t.aim.direction}</span>
            <span className={css.value} aria-hidden="true">
              {t.aim.angle(angle)}
            </span>
            <input
              ref={aimRef}
              type="range"
              min={-MAX_ANGLE}
              max={MAX_ANGLE}
              step={1}
              value={angle}
              aria-label={t.aim.direction}
              aria-valuetext={`${t.aim.angle(angle)}. ${aimsAt}`}
              aria-describedby={targetId}
              aria-disabled={!open || undefined}
              onChange={(event) => onAim({ angle: Number(event.target.value) })}
              onKeyDown={onKeyDown}
            />
          </label>
          <label className={css.control}>
            <span>{t.aim.power}</span>
            <span className={css.value} aria-hidden="true">
              {power} %
            </span>
            <input
              type="range"
              min={1}
              max={100}
              step={1}
              value={power}
              aria-label={t.aim.power}
              aria-valuetext={`${power} %`}
              aria-disabled={!open || undefined}
              onChange={(event) => onAim({ power: Number(event.target.value) })}
              onKeyDown={onKeyDown}
            />
          </label>
          <p id={targetId} className={css.target_text}>
            <CanicasIcon name="target" />
            {aimsAt} {t.aim.left(marbles.length)}
          </p>
          <div className={css.actions}>
            <button
              ref={actionRef}
              type="button"
              className={css.btn}
              aria-disabled={!open || undefined}
              onClick={onShoot}
              onKeyDown={noRepeat}
            >
              {t.aim.shoot}
            </button>
          </div>
        </div>
        {/* Todo lo demás va debajo para que el patio y los controles se vean juntos */}
        {big ? (
          <p className={css.golden}>
            <CanicasIcon name="star" />
            {t.aim.big}
          </p>
        ) : (
          open && <p className={css.hint}>{t.aim.hint}</p>
        )}
        {praise}
      </>
    );
  };

  const body = () => {
    if (phase === 'wrong' && slip !== null) {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="slip">
          <p id={titleId} className={css['verdict-title']}>
            <CanicasIcon name="cross" />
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

    if (phase === 'aim' || phase === 'roll') return aimControls();

    if (phase === 'result' && haul) {
      const notes = haul.count
        ? [t.result.some, haul.gold ? t.result.gold : '', haul.cleared ? t.result.cleared(haul.cleared) : '']
        : [t.result.none];

      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome={haul.count ? 'out' : 'miss'}>
            <p id={titleId} className={css['verdict-title']}>
              <CanicasIcon name={haul.count ? 'marble' : 'target'} />
              {t.result.title(haul.count)}
              {haul.points > 0 && <span className={css.points}>+{haul.points}</span>}
            </p>
            <p className={css['verdict-text']}>{notes.filter(Boolean).join(' ')}</p>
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
