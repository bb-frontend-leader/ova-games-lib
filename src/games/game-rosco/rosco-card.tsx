import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n, MAX_LEVEL } from './lib/constant';
import { hintCells, ruleOf } from './lib/words';
import { RoscoIcon } from './rosco-icons';

import type { RoscoWord, Verdict } from './types/types';

import css from './game-rosco.module.css';

interface Props {
  word: RoscoWord;
  lap: number;
  input: string;
  /** Nivel de pista de esta palabra (0 sin pista). */
  level: number;
  /** Pistas que quedan por pedir. */
  hints: number;
  canHint: boolean;
  canPass: boolean;
  /** Se avisó de un error de una letra. */
  near: boolean;
  verdict: Verdict | null;
  /** Era la última letra: tras acertarla el botón abre los resultados. */
  finishing: boolean;
  inputRef: React.Ref<HTMLInputElement>;
  verdictRef: React.Ref<HTMLDivElement>;
  nextRef: React.Ref<HTMLButtonElement>;
  onInput: (value: string) => void;
  onCheck: () => void;
  onPass: () => void;
  onHint: () => void;
  onNext: () => void;
}

/** La tarjeta de la letra en turno: definición, pista, campo para escribir y, al responder, el veredicto. */
export const RoscoCard: React.FC<Props> = ({
  word,
  lap,
  input,
  level,
  hints,
  canHint,
  canPass,
  near,
  verdict,
  finishing,
  inputRef,
  verdictRef,
  nextRef,
  onInput,
  onCheck,
  onPass,
  onHint,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const uid = useId();
  const ruleId = `${uid}-rule`;
  const definitionId = `${uid}-definition`;
  const noteId = `${uid}-note`;
  const hintId = `${uid}-hint`;
  const checked = verdict !== null;
  const groups = level > 0 ? hintCells(word, level) : [];
  const cells = groups.flat();
  const known = cells.flatMap((cell, i) => (cell.char ? [t.hintPosition(i + 1, cell.char)] : []));
  const hintText =
    level >= MAX_LEVEL
      ? t.hintFull(word.answer)
      : [t.hintLength(cells.length), known.length ? t.hintKnown(known.join(', ')) : ''].join(' ').trim();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    onCheck();
  };

  return (
    <section className={css.card} aria-labelledby={`${ruleId} ${definitionId}`}>
      <header className={css['card-head']}>
        <span id={ruleId} className={css.tag}>
          {t.rule[ruleOf(word)]} {word.letter}
        </span>
        <span className={css['card-lap']}>
          {t.lap} {lap}
        </span>
      </header>

      <h3 id={definitionId} className={css['card-question']} dangerouslySetInnerHTML={{ __html: word.definition }} />

      {level > 0 && !checked && (
        <div className={css.clue}>
          <p id={hintId} className="u-sr-only">
            {hintText}
          </p>
          <div className={css['clue-words']} aria-hidden="true">
            {groups.map((group, g) => (
              <span key={g} className={css['clue-word']}>
                {group.map((cell, k) => (
                  <span key={k} className={css['clue-cell']} data-open={cell.char ? '' : undefined}>
                    {cell.char ?? ''}
                  </span>
                ))}
              </span>
            ))}
          </div>
          {level >= MAX_LEVEL && <p className={css['clue-copy']}>{t.hintFull(word.answer)}</p>}
        </div>
      )}

      <form className={css.form} onSubmit={submit} noValidate>
        <label className={css.label} htmlFor={`${uid}-input`}>
          {t.answer}
        </label>
        <input
          id={`${uid}-input`}
          ref={inputRef}
          className={css.input}
          type="text"
          value={input}
          readOnly={checked}
          data-state={verdict ? (verdict.ok ? 'ok' : 'ko') : near ? 'near' : undefined}
          aria-describedby={[ruleId, definitionId, level > 0 && !checked ? hintId : '', noteId].join(' ').trim()}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          onChange={(event) => onInput(event.target.value)}
        />
        <p id={noteId} className={css.note} data-near={near && !checked ? '' : undefined}>
          {near && !checked ? t.near : t.note}
        </p>

        {!checked && (
          <div className={css.actions}>
            <button type="button" className={css.btn} data-variant="ghost" disabled={!canHint} onClick={onHint}>
              <RoscoIcon name="bulb" />
              {t.hint}
              <span className={css.count}>
                <span aria-hidden="true">{hints}</span>
                <span className="u-sr-only">({t.hintLeft(hints)})</span>
              </span>
            </button>
            <button type="button" className={css.btn} data-variant="ghost" disabled={!canPass} onClick={onPass}>
              <RoscoIcon name="skip" />
              {t.pass}
            </button>
            <button type="submit" className={css.btn} disabled={!input.trim()}>
              <RoscoIcon name="check" />
              {t.check}
            </button>
          </div>
        )}
      </form>

      {verdict && (
        <>
          <div ref={verdictRef} className={css.verdict} data-ok={verdict.ok ? '' : undefined}>
            <p className={css['verdict-title']}>
              <RoscoIcon name={verdict.ok ? 'check' : 'cross'} />
              {verdict.ok ? t.verdict.ok : t.verdict.ko}
              {verdict.ok && <span className={css.points}>+{verdict.points}</span>}
            </p>
            <p className={css['verdict-hint']}>{verdict.ok ? t.okHint : t.koHint(verdict.typed)}</p>
            {verdict.ok && (verdict.firstTry || verdict.hint) && (
              <ul className={css.perks}>
                {verdict.firstTry && (
                  <li>
                    <RoscoIcon name="star" /> {t.okClean}
                  </li>
                )}
                {verdict.hint && (
                  <li>
                    <RoscoIcon name="bulb" /> {t.okExtraHint}
                  </li>
                )}
              </ul>
            )}
          </div>

          <div className={css.actions}>
            <button ref={nextRef} type="button" className={css.btn} onClick={onNext}>
              <RoscoIcon name="arrow" />
              {finishing ? t.results : t.next}
            </button>
          </div>
        </>
      )}
    </section>
  );
};
