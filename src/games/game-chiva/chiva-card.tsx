import { useId } from 'react';

import { useLang } from '@/hooks';

import { ChivaIcon } from './chiva-icons';
import { Passenger } from './chiva-passenger';
import { i18n } from './lib/constant';
import { stepOf } from './lib/trip';

import type { ChivaTrip, State } from './types/types';

import css from './game-chiva.module.css';

interface Props {
  trip: ChivaTrip;
  state: State;
  tripsTotal: number;
  promptRef: React.Ref<HTMLHeadingElement>;
  departRef: React.Ref<HTMLButtonElement>;
  verdictRef: React.Ref<HTMLButtonElement>;
  onBoard: (id: string, from: Element) => void;
  onLeave: (seat: number) => void;
  onHelp: () => void;
  onClear: () => void;
  onDepart: () => void;
  onContinue: () => void;
}

/** La consola: el enunciado, los puestos en orden, los pasos que esperan en el paradero y las acciones. */
export const ChivaCard: React.FC<Props> = ({
  trip,
  state,
  tripsTotal,
  promptRef,
  departRef,
  verdictRef,
  onBoard,
  onLeave,
  onHelp,
  onClear,
  onDepart,
  onContinue
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const uid = useId();
  const promptId = `${uid}-prompt`;
  const seatsId = `${uid}-seats`;
  const queueId = `${uid}-queue`;
  const noteId = `${uid}-note`;

  const { phase, queue, seats, locked, verdict, helps } = state;
  const boarding = phase === 'boarding';
  const missing = seats.filter((id) => id === null).length;
  const nextSeat = seats.indexOf(null);
  const loose = seats.some((id, i) => id !== null && !locked[i]);
  const canHelp = boarding && helps > 0 && locked.some((done) => !done);
  const last = state.at === tripsTotal - 1;
  // Sin nadie a bordo se explica cómo jugar; después, cuántos faltan
  const status = missing === seats.length ? t.instruction : missing ? t.missing(missing) : t.ready;

  return (
    <section className={css.card} aria-labelledby={promptId}>
      <p className={css['card-head']}>
        <span className={css.tag}>
          <ChivaIcon name="pin" />
          {trip.town}
        </span>
        <span className={css.leg}>{t.trip(state.at + 1, tripsTotal)}</span>
      </p>

      <h3
        id={promptId}
        ref={promptRef}
        tabIndex={-1}
        className={css.prompt}
        dangerouslySetInnerHTML={{ __html: trip.prompt }}
      />

      <p id={seatsId} className={css['group-title']}>
        {t.seats}
      </p>

      <ol className={css.seats} aria-labelledby={seatsId}>
        {seats.map((id, i) => {
          const step = stepOf(trip, id);
          const wrong = phase === 'checked' && verdict && !verdict.right[i];
          const status = locked[i] && phase !== 'driving' ? 'ok' : wrong ? 'ko' : undefined;
          const content = (
            <>
              <span className={css.number} aria-hidden="true">
                {i + 1}
              </span>
              {step ? (
                <>
                  <Passenger look={queue.indexOf(step.id)} className={css.face} />
                  <span className={css['seat-text']}>{step.text}</span>
                </>
              ) : (
                <span className={css.free}>{t.free}</span>
              )}
              {status && (
                <>
                  <ChivaIcon name={status === 'ok' ? 'check' : 'cross'} className={css.mark} />
                  <span className="u-sr-only">({status === 'ok' ? t.locked : t.wrongSeat})</span>
                </>
              )}
            </>
          );

          return (
            // En una sola columna solo se ve el siguiente puesto libre: la lista crece mientras el paradero se vacía
            <li key={i} className={css.slot} data-spare={!step && i !== nextSeat ? '' : undefined}>
              {step && boarding && !locked[i] ? (
                <button
                  type="button"
                  className={css.seat}
                  data-seat={i}
                  aria-label={t.leave(step.text, i + 1)}
                  onClick={() => onLeave(i)}
                >
                  {content}
                  <ChivaIcon name="down" className={css.mark} />
                </button>
              ) : (
                <div className={css.seat} data-seat={i} data-state={status} data-free={step ? undefined : ''}>
                  <span className="u-sr-only">{t.seat(i + 1)}: </span>
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {phase === 'checked' && verdict ? (
        <section className={css.verdict} data-ok={verdict.ok ? '' : undefined}>
          <p className={css['verdict-title']}>
            <ChivaIcon name={verdict.ok ? 'check' : 'cross'} />
            {verdict.ok ? t.verdict.ok(trip.town) : t.verdict.ko}
            {verdict.points > 0 && <span className={css.points}>+{verdict.points}</span>}
          </p>

          {!verdict.ok && (
            <p className={css['verdict-text']}>
              {t.verdict.koText(verdict.right.filter(Boolean).length, verdict.right.length)}
            </p>
          )}

          {verdict.ok && trip.explanation && (
            <p className={css['verdict-text']} dangerouslySetInnerHTML={{ __html: trip.explanation }} />
          )}

          {(verdict.bonus > 0 || verdict.earned) && (
            <ul className={css.perks}>
              {verdict.bonus > 0 && (
                <li>
                  <ChivaIcon name="star" />
                  {t.verdict.bonus(verdict.bonus)}
                </li>
              )}
              {verdict.earned && (
                <li>
                  <ChivaIcon name="helper" />
                  {t.verdict.earned}
                </li>
              )}
            </ul>
          )}

          <div className={css.actions}>
            <button ref={verdictRef} type="button" className={css.btn} onClick={onContinue}>
              {verdict.ok ? (last ? t.verdict.finish : t.verdict.next) : t.verdict.retry}
              <ChivaIcon name="arrow" />
            </button>
          </div>
        </section>
      ) : (
        <>
          <p id={queueId} className={css['group-title']}>
            {t.queue}
          </p>

          <ul className={css.queue} aria-labelledby={queueId}>
            {queue.map((id, look) => {
              const step = stepOf(trip, id);
              const seated = seats.includes(id);

              if (!step) return null;

              return (
                // El hueco de quien ya subió se conserva para que la lista no salte
                <li key={id} className={css.waiting} data-seated={seated ? '' : undefined}>
                  {seated ? (
                    <span className={css.gone} aria-hidden="true">
                      {t.onBoard}
                    </span>
                  ) : (
                    <button
                      type="button"
                      className={css.step}
                      data-step={id}
                      aria-label={t.board(step.text, nextSeat + 1)}
                      aria-disabled={!boarding || undefined}
                      onClick={(event) => onBoard(id, event.currentTarget.querySelector('svg') ?? event.currentTarget)}
                    >
                      <Passenger look={look} className={css.face} />
                      <span className={css['seat-text']}>{step.text}</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          <div className={css.footer}>
            <p id={noteId} className={css.status}>
              {phase === 'driving' ? t.driving : status}
            </p>

            <div className={css.actions}>
              {/* `aria-disabled` y no `disabled`: el foco no se pierde mientras la chiva está en camino */}
              <button
                type="button"
                className={css.btn}
                data-variant="ghost"
                data-action="help"
                aria-disabled={!canHelp || undefined}
                title={t.helpHint}
                onClick={canHelp ? onHelp : undefined}
              >
                <ChivaIcon name="helper" />
                {t.help}
                <span className={css.count}>{helps}</span>
              </button>

              <button
                type="button"
                className={css.btn}
                data-variant="ghost"
                data-action="clear"
                aria-disabled={!boarding || !loose || undefined}
                onClick={boarding && loose ? onClear : undefined}
              >
                {t.clear}
              </button>

              <button
                ref={departRef}
                type="button"
                className={css.btn}
                data-action="depart"
                aria-disabled={!boarding || missing > 0 || undefined}
                aria-describedby={noteId}
                onClick={boarding && !missing ? onDepart : undefined}
              >
                <ChivaIcon name="bus" />
                {t.depart}
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
};
