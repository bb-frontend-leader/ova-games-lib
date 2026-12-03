import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { LETTERS, TARGET_COLORS } from './lib/pin';
import { PinIcon } from './pin-icons';
import type { Assist } from './pin-table';

import type { PinQuestion, State } from './types/types';

import css from './game-pinball.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: PinQuestion;
  state: State;
  total: number;
  actionRef: React.Ref<HTMLButtonElement>;
  onContinue: () => void;
  onNext: () => void;
}

/** La consola: la pregunta con sus respuestas (cada una del color de su objetivo) y lo que pasó. Va sobre la mesa. */
export const PinCard: React.FC<Props> = ({ question, state, total, actionRef, onContinue, onNext }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();

  const { phase, at, options, crossed, slip, hit, last, tries } = state;
  const final = at === total - 1;
  const retried = Boolean(tries[question.id]);

  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <PinIcon name="arrow" />
      </button>
    </div>
  );

  const list = (
    <ol className={css.answers} aria-label={t.answers}>
      {options.map((option, i) => {
        const out = crossed.includes(i);
        const won = hit === i;

        return (
          <li
            key={`${question.id}-${i}`}
            className={css.answer}
            data-answer={i}
            data-crossed={out || undefined}
            data-won={won || undefined}
            style={{ '--tone': TARGET_COLORS[i % TARGET_COLORS.length] } as React.CSSProperties}
          >
            <span className={css.letter} aria-hidden="true">
              {LETTERS[i]}
            </span>
            <span className="u-sr-only">{t.letter(LETTERS[i].toUpperCase())}: </span>
            <span dangerouslySetInnerHTML={html(option.text)} />
            {out && <span className="u-sr-only">, {t.crossed}</span>}
          </li>
        );
      })}
    </ol>
  );

  const head = (
    <>
      <p className={css['card-head']}>
        <span className={css.tag}>{t.questionOf(at + 1, total)}</span>
        {phase !== 'correct' && (
          <span className={css.reward}>
            <PinIcon name="star" />
            {t.reward[retried ? 'retry' : 'first']}
          </span>
        )}
      </p>
    </>
  );

  if (phase === 'wrong' && slip !== null) {
    return (
      <section className={css.card} aria-labelledby={titleId}>
        {head}
        <div className={css.verdict} data-verdict="" data-outcome="bad">
          <p id={titleId} className={css['verdict-title']}>
            <PinIcon name="warn" />
            {t.wrong.title}
          </p>
          <p className={css.quote}>
            {t.wrong.chosen}: <span dangerouslySetInnerHTML={html(options[slip].text)} />
          </p>
          <p className={css['verdict-text']}>{t.wrong.text}</p>
          {action(t.wrong.next, onContinue)}
        </div>
        {list}
      </section>
    );
  }

  if (phase === 'correct' && last && hit !== null) {
    return (
      <section className={css.card} aria-labelledby={titleId}>
        {head}
        <div className={css.verdict} data-verdict="" data-outcome="good">
          <p id={titleId} className={css['verdict-title']}>
            <PinIcon name="check" />
            {t.right.title}
            <span className={css.points}>+{last.points + last.bonus + last.heat}</span>
          </p>
          <p className={css.quote}>
            <span dangerouslySetInnerHTML={html(last.text)} />
          </p>
          <ul className={css.report}>
            <li>
              {t.right.points}: +{last.points}
            </li>
            {last.heat > 0 && <li>{t.right.heat(last.heat)}</li>}
            {last.bonus > 0 && <li>{t.streak(last.bonus)}</li>}
          </ul>
          {question.explanation && <p className={css.fact} dangerouslySetInnerHTML={html(question.explanation)} />}
          {action(final ? t.right.summary : t.right.next, onNext)}
        </div>
        {list}
      </section>
    );
  }

  return (
    <section className={css.card} aria-labelledby={titleId}>
      {head}

      <div key={`q-${state.turn}`} className={css.ask} data-prompt="">
        <h3 id={titleId} dangerouslySetInnerHTML={html(question.question)} />
        <p className={css.hint}>{t.play.hint}</p>
      </div>

      {list}
    </section>
  );
};

interface AidsProps {
  state: State;
  assist: Assist;
  onAssist: (next: Partial<Assist>) => void;
}

/**
 * Las pistas de juego y las ayudas de accesibilidad, en un bloque plegable entre la pregunta y la mesa: quedan antes de la mesa en el
 * orden de lectura y del foco sin alargar la pantalla.
 */
export const PinAids: React.FC<AidsProps> = ({ state, assist, onAssist }) => {
  const lang = useLang();
  const t = i18n[lang];
  const assistId = useId();
  const { options, crossed } = state;
  const active = assist.on || assist.slow;

  return (
    <details className={css['aids-box']}>
      <summary>
        <span>
          {t.assist.open}
          {active && <span className={css['aids-on']}> ({t.assist.active})</span>}
        </span>
      </summary>

      <div className={css.help}>
        <ul className={css.tips}>
          <li>{t.play.gauge}</li>
          <li>{t.play.targets}</li>
          <li>{t.play.heat}</li>
          <li>{t.play.keys}</li>
        </ul>

        <fieldset className={css.aids}>
          <legend>{t.assist.title}</legend>

          <label className={css.check}>
            <input
              type="checkbox"
              checked={assist.on}
              onChange={(e) => onAssist({ on: e.target.checked, aim: null })}
            />
            <span>{t.assist.on}</span>
          </label>
          <p id={assistId} className={css.small}>
            {t.assist.help}
          </p>

          <label className={css.check}>
            <input type="checkbox" checked={assist.slow} onChange={(e) => onAssist({ slow: e.target.checked })} />
            <span>{t.assist.slow}</span>
          </label>

          {assist.on && (
            <label className={css.pick}>
              <span>{t.assist.aim}</span>
              <select
                value={assist.aim === null ? '' : String(assist.aim)}
                onChange={(e) => onAssist({ aim: e.target.value === '' ? null : Number(e.target.value) })}
                aria-describedby={assistId}
              >
                <option value="">{t.assist.aimNone}</option>
                {options.map((_, i) =>
                  crossed.includes(i) ? null : (
                    <option key={i} value={i}>
                      {t.assist.aimOption(LETTERS[i].toUpperCase())}
                    </option>
                  )
                )}
              </select>
            </label>
          )}

          {assist.on && assist.aim === null && <p className={css.small}>{t.assist.aimWait}</p>}
        </fieldset>
      </div>
    </details>
  );
};
