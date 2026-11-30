import { useId } from 'react';

import { useLang } from '@/hooks';

import { FLOWERS, i18n } from './lib/constant';
import { adviceFor, groupIndex, itemOf, patchesOf, usedGroups } from './lib/garden';
import { Flower } from './silleta-flower';
import { SilletaIcon } from './silleta-icons';

import type { SilletaRound, State } from './types/types';

import css from './game-silleta.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const html = (__html: string) => ({ __html });

const hue = (group: number) =>
  ({ '--flower': FLOWERS[group].color, '--tint': FLOWERS[group].tint }) as React.CSSProperties;

interface Props {
  round: SilletaRound;
  state: State;
  roundsTotal: number;
  /** El primer grupo disponible: ahí vuelve el foco. */
  optionRef: React.Ref<HTMLButtonElement>;
  paradeRef: React.Ref<HTMLButtonElement>;
  actionRef: React.Ref<HTMLButtonElement>;
  onAnswer: (group: number) => void;
  onAdvice: () => void;
  onContinue: () => void;
  onParade: () => void;
  onNext: () => void;
}

/** La consola: el concepto y sus grupos, la flor ganada, los retoques y el desfile. */
export const SilletaCard: React.FC<Props> = ({
  round,
  state,
  roundsTotal,
  optionRef,
  paradeRef,
  actionRef,
  onAnswer,
  onAdvice,
  onContinue,
  onParade,
  onNext
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();
  const hintId = useId();

  const { phase, queue, cells, ruled, last } = state;
  // Tras un acierto el concepto ya salió de la cola: mientras se siembra, se sigue mostrando el que se resolvió
  const item = phase === 'ask' || phase === 'wrong' ? itemOf(round, queue[0]) : itemOf(round, last?.id);
  const isLast = state.at === roundsTotal - 1;
  const joined = patchesOf(round, cells);

  /** Un grupo con su flor. */
  const chip = (group: number, extra?: React.ReactNode) => (
    <>
      <Flower group={group} className={css.icon} />
      <span className={css.label}>
        <span dangerouslySetInnerHTML={html(round.groups[group].label)} />
        {extra}
      </span>
    </>
  );

  const body = () => {
    if (phase === 'parade') {
      return (
        <div className={css.verdict} data-ok="">
          <p id={titleId} className={css['verdict-title']}>
            <SilletaIcon name="trophy" />
            {t.parade.title}
            <span className={css.points}>+{state.patchBonus + state.cleanBonus}</span>
          </p>
          <p className={css.perk}>
            <SilletaIcon name="patch" />
            {t.parade.patches(joined.length, usedGroups(round), state.patchBonus)}
          </p>
          {state.cleanBonus > 0 && (
            <p className={css.perk}>
              <SilletaIcon name="flower" />
              {t.parade.clean(state.cleanBonus)}
            </p>
          )}
          {round.explanation && <p className={css['verdict-text']} dangerouslySetInnerHTML={html(round.explanation)} />}
          {/* Plegado: el panel queda bajo y el desfile sigue a la vista */}
          <details className={css.review}>
            <summary>{t.parade.review}</summary>
            <dl className={css.answered}>
              {round.groups.map(({ id, label }, i) => (
                <div key={id} style={hue(i)}>
                  <dt>
                    <Flower group={i} className={css.mini} />
                    <span dangerouslySetInnerHTML={html(label)} />
                  </dt>
                  {round.items
                    .filter((entry) => entry.group === id)
                    .map((entry) => (
                      <dd key={entry.id} dangerouslySetInnerHTML={html(entry.label)} />
                    ))}
                </div>
              ))}
            </dl>
          </details>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onNext} onKeyDown={noRepeat}>
              {isLast ? t.parade.finish : t.parade.next}
              <SilletaIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    if (phase === 'arrange') {
      const perfect = joined.length === usedGroups(round);

      return (
        <>
          <h3 id={titleId} className={css.question}>
            {t.arrange.title}
          </h3>
          <p id={hintId} className={css.hint}>
            {perfect ? t.arrange.all : t.arrange.hint}
          </p>
          <ul className={css.status}>
            {round.groups.map(({ id }, i) =>
              round.items.some((entry) => entry.group === id) ? (
                <li
                  key={id}
                  className={css.chip}
                  style={hue(i)}
                  data-group={id}
                  data-joined={joined.includes(id) || undefined}
                >
                  {chip(
                    i,
                    <small>
                      <SilletaIcon name={joined.includes(id) ? 'check' : 'swap'} />
                      {joined.includes(id) ? t.arrange.joined : t.arrange.split}
                    </small>
                  )}
                </li>
              ) : null
            )}
          </ul>
          <div className={css.actions}>
            <button
              ref={paradeRef}
              type="button"
              className={css.btn}
              data-action="parade"
              aria-describedby={hintId}
              onClick={onParade}
              onKeyDown={noRepeat}
            >
              {t.arrange.parade}
              <SilletaIcon name="arrow" />
            </button>
          </div>
        </>
      );
    }

    if (!item) return null;

    if (phase === 'wrong' && last) {
      return (
        <div className={css.verdict}>
          <p id={titleId} className={css['verdict-title']}>
            <SilletaIcon name="cross" />
            {t.wrong.title}
          </p>
          <p className={css.quote} dangerouslySetInnerHTML={html(item.label)} />
          <div className={css.chip} style={hue(groupIndex(round, last.group))}>
            {chip(groupIndex(round, last.group), <small>{t.wrong.chosen}</small>)}
          </div>
          <p className={css['verdict-text']}>{t.wrong.back}</p>
          <div className={css.actions}>
            <button ref={actionRef} type="button" className={css.btn} onClick={onContinue} onKeyDown={noRepeat}>
              {t.wrong.next}
              <SilletaIcon name="arrow" />
            </button>
          </div>
        </div>
      );
    }

    if (phase === 'plant' && last) {
      const group = groupIndex(round, last.group);

      return (
        <div className={css.verdict} data-ok="">
          <p id={titleId} className={css['verdict-title']}>
            <SilletaIcon name="check" />
            {t.correct.title}
            <span className={css.points}>+{last.points}</span>
          </p>
          <p className={css.quote} dangerouslySetInnerHTML={html(item.label)} />
          <div className={css.chip} style={hue(group)} data-hand="">
            {chip(
              group,
              <small>
                {t.correct.hand}: {t.flowers[group]}
              </small>
            )}
          </div>
          <p id={hintId} className={css.perk}>
            <SilletaIcon name="flower" />
            {t.plant}
          </p>
          {item.explanation && <p className={css['verdict-text']} dangerouslySetInnerHTML={html(item.explanation)} />}
        </div>
      );
    }

    const canAdvise = !state.helpUsed && adviceFor(round, item, ruled) !== undefined;
    const firstFree = round.groups.findIndex(({ id }) => !ruled.includes(id));
    // Con dos grupos la pista daría la respuesta: no se ofrece
    const offers = round.groups.length > 2;

    return (
      <>
        <div key={`q-${item.id}-${state.turn}`} className={css.concept}>
          <Flower className={css.bud} />
          <h3 id={titleId} dangerouslySetInnerHTML={html(item.label)} />
          <p>{round.prompt ?? t.prompt}</p>
        </div>
        <p id={hintId} className="u-sr-only">
          {t.choose}
        </p>

        <div className={css.options} role="group" aria-label={t.groups} aria-describedby={hintId}>
          {round.groups.map(({ id }, i) => {
            const out = ruled.includes(id);
            const total = round.items.filter((entry) => entry.group === id).length;
            const done = cells.filter((cell) => itemOf(round, cell)?.group === id).length;

            return (
              <button
                key={id}
                ref={i === firstFree ? optionRef : undefined}
                type="button"
                className={css.option}
                style={hue(i)}
                data-option={id}
                data-ruled={out || undefined}
                aria-keyshortcuts={`${i + 1}`}
                aria-disabled={out || undefined}
                onClick={out ? undefined : () => onAnswer(i)}
                onKeyDown={noRepeat}
              >
                <span className={css.number} aria-hidden="true">
                  {i + 1}
                </span>
                {chip(i, <small>{out ? t.ruledOut : `${t.flowers[i]} · ${t.planted(done, total)}`}</small>)}
              </button>
            );
          })}
        </div>

        {offers && (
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
              <SilletaIcon name="bulb" />
              {t.advice}
            </button>
          </div>
        )}
      </>
    );
  };

  return (
    <section className={css.card} aria-labelledby={titleId}>
      <p className={css['card-head']}>
        <span className={css.tag}>{round.title}</span>
        <span className={css.counter}>{t.round(state.at + 1, roundsTotal)}</span>
      </p>

      {body()}
    </section>
  );
};
