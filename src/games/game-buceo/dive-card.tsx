import { useId } from 'react';

import { useLang } from '@/hooks';

import { DiveIcon } from './dive-icons';
import { Portrait } from './dive-pieces';
import { i18n } from './lib/constant';
import { DEPTHS, LETTERS, SCORE, TANK } from './lib/dive';

import type { DiveQuestion, Sighting, State } from './types/types';

import css from './game-buceo.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

interface Props {
  question: DiveQuestion;
  state: State;
  total: number;
  /** La primera respuesta libre: ahí va el foco. */
  answerRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (option: number) => void;
  onContinue: () => void;
  onNext: () => void;
  onFinish: () => void;
}

/** La pizarra: la pregunta, lo que hay en la cámara durante la inmersión y cómo terminó cada una. */
export const DiveCard: React.FC<Props> = ({
  question,
  state,
  total,
  answerRef,
  actionRef,
  onAnswer,
  onContinue,
  onNext,
  onFinish
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();

  const { phase, at, options, crossed, slip, last, tries, tank, depth, seen, dives, album } = state;
  const final = at === total - 1;
  const free = options.findIndex((_, i) => !crossed.includes(i));

  /** El botón que avanza. */
  const action = (label: string, onClick: () => void) => (
    <div className={css.actions}>
      <button ref={actionRef} type="button" className={css.btn} onClick={onClick} onKeyDown={noRepeat}>
        {label}
        <DiveIcon name="arrow" />
      </button>
    </div>
  );

  /** Lo que se aprendió con el acierto: queda a la vista debajo. */
  const praise = last && (
    <div className={css.praise}>
      <p>
        <DiveIcon name="check" />
        <strong>{t.correct}</strong>
        <span dangerouslySetInnerHTML={html(last.text)} />
        <span className={css.points}>+{last.points}</span>
      </p>
      {last.bonus > 0 && <p>{t.streak(last.bonus)}</p>}
      {question.explanation && <p dangerouslySetInnerHTML={html(question.explanation)} />}
    </div>
  );

  /** Las fotos, con lo que vale cada una. */
  const photos = (list: Sighting[], fresh: string[]) => (
    <ul className={css.photos}>
      {list.map(({ species, level }) => (
        <li key={species}>
          <Portrait species={species} className={css.thumb} />
          <span>{t.species[species]}</span>
          <b>+{SCORE.level[level]}</b>
          {fresh.includes(species) && (
            <em>
              {t.back.fresh} +{SCORE.fresh}
            </em>
          )}
        </li>
      ))}
    </ul>
  );

  const body = () => {
    if (phase === 'wrong' && slip !== null) {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="drop">
          <p id={titleId} className={css['verdict-title']}>
            <DiveIcon name="warn" />
            {t.wrong.title}
          </p>
          <p className={css.quote}>
            {t.wrong.chosen}: <span dangerouslySetInnerHTML={html(options[slip].text)} />
          </p>
          <p className={css['verdict-text']}>{t.wrong.text}</p>
          {action(t.wrong.next, onContinue)}
        </div>
      );
    }

    if (phase === 'right') {
      return (
        <>
          <div className={css.verdict} data-verdict="" data-outcome={tank === 'full' ? 'good' : 'plain'}>
            <p id={titleId} className={css['verdict-title']}>
              <DiveIcon name="tank" />
              {t.right.title[tank]}
              <span className={css.points}>{t.desk.bar(TANK[tank])}</span>
            </p>
            <p className={css['verdict-text']}>{t.right.got[tank]}</p>
            {action(t.right.next, onNext)}
          </div>
          {praise}
        </>
      );
    }

    if (phase === 'choose' || phase === 'sink' || phase === 'rise') {
      return (
        <>
          <div className={css.ask} data-prompt="">
            <h3 id={titleId}>{t.choose.title}</h3>
            <p className={css.hint}>{t.choose.help}</p>
            <p className={css.note}>{t.choose.tip}</p>
          </div>
          {seen.length > 0 && (
            <>
              <p className={css.camera}>
                {t.choose.camera(seen.reduce((sum, { level }) => sum + SCORE.level[level], 0))}
              </p>
              {photos(
                seen,
                seen.map(({ species }) => species).filter((species) => !album.includes(species))
              )}
            </>
          )}
          {!depth && !seen.length && praise}
        </>
      );
    }

    if (phase === 'back') {
      const dive = dives[dives.length - 1];
      const kept = dive.outcome === 'rescue' ? [] : dive.seen;
      const text = {
        safe: t.back.safeText(dive.air),
        low: t.back.lowText(dive.air),
        rescue: t.back.rescueText
      }[dive.outcome];

      return (
        <div
          className={css.verdict}
          data-verdict=""
          data-outcome={{ safe: 'good', low: 'plain', rescue: 'drop' }[dive.outcome]}
        >
          <p id={titleId} className={css['verdict-title']}>
            <DiveIcon name={dive.outcome === 'rescue' ? 'warn' : 'check'} />
            {t.back[dive.outcome]}
            <span className={css.points}>+{dive.photos + dive.bonus}</span>
          </p>
          <p className={css['verdict-text']}>
            {text}{' '}
            {dive.outcome === 'safe' && (
              <strong>
                {t.back.reserve} +{SCORE.reserve}
              </strong>
            )}
          </p>
          {kept.length > 0 && (
            <>
              <p className={css['verdict-text']}>
                <strong>{t.back.photos}</strong>
              </p>
              {photos(kept, dive.fresh)}
            </>
          )}
          <p className={css.fact}>{dive.fresh.length ? t.about[dive.fresh[0]] : t.facts[at % t.facts.length]}</p>
          {action(final ? t.back.out : t.back.next, onNext)}
        </div>
      );
    }

    if (phase === 'sail') {
      return (
        <div className={css.verdict} data-verdict="" data-outcome="good">
          <p id={titleId} className={css['verdict-title']}>
            <DiveIcon name="boat" />
            {t.sail.title}
          </p>
          <p className={css['verdict-text']}>{state.arrived ? t.sail.arrived : t.sail.going}</p>
          <p className={css.fact}>
            {t.summary.text(album.length, Math.max(...dives.map((dive) => DEPTHS[dive.depth])))}
          </p>
          {action(t.sail.report, onFinish)}
        </div>
      );
    }

    return (
      <>
        <div key={`q-${state.turn}`} className={css.ask} data-prompt="">
          <h3 id={titleId} dangerouslySetInnerHTML={html(question.question)} />
          <p className={css.hint}>{t.earn[tries[question.id] ? 'retry' : 'first']}</p>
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
              <DiveIcon name="star" />
              {t.reward[tries[question.id] ? 'retry' : 'first']}
            </span>
          </p>
        </>
      )}

      {body()}
    </section>
  );
};
