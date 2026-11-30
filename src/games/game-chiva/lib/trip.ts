/** Reglas de un tramo: desordenar los pasos, revisar los puestos y la ayuda. */
import { SCORE } from './constant';

import type { ChivaStep, ChivaTrip, State } from '../types/types';

export const stepOf = (trip: ChivaTrip, id: string | null): ChivaStep | undefined =>
  trip.steps.find((step) => step.id === id);

/** Dos pasos con el mismo texto son intercambiables: lo que cuenta es lo que se lee en el puesto. */
const fits = (trip: ChivaTrip, id: string | null, seat: number) => stepOf(trip, id)?.text === trip.steps[seat].text;

/** Orden del paradero: al azar y nunca igual al correcto (salvo que no haya otro). */
export const shuffle = (trip: ChivaTrip) => {
  const ids = trip.steps.map((step) => step.id);

  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [ids[i], ids[j]] = [ids[j], ids[i]];
  }

  if (ids.every((id, i) => fits(trip, id, i))) ids.push(ids.shift() as string);

  return ids;
};

/** Lo que se reinicia al empezar un tramo. */
export const startTrip = (trip: ChivaTrip) => ({
  queue: shuffle(trip),
  seats: trip.steps.map(() => null),
  locked: trip.steps.map(() => false),
  attempts: 0,
  tripHelps: 0,
  verdict: null
});

/** Revisa los puestos al salir. Solo puntúan los que se confirman con esta salida. */
export const judge = (trip: ChivaTrip, { seats, locked, attempts, tripHelps }: State) => {
  const right = seats.map((id, i) => fits(trip, id, i));
  const ok = right.every(Boolean);
  const gained = right.filter((good, i) => good && !locked[i]).length;
  const first = attempts === 0;
  const bonus = ok && first && tripHelps === 0 ? SCORE.bonus : 0;

  return { ok, right, bonus, points: gained * (first ? SCORE.seat : SCORE.retry) + bonus };
};

/** La ayuda: confirma el primer puesto pendiente sentando allí el paso que le toca. */
export const assist = (trip: ChivaTrip, { queue, seats, locked }: State) => {
  const seat = locked.findIndex((done) => !done);

  if (seat < 0) return null;

  const free = queue.filter((id) => fits(trip, id, seat) && !seats.some((who, i) => who === id && locked[i]));
  const id = free.includes(seats[seat] as string) ? (seats[seat] as string) : free[0];

  if (!id) return null;

  return {
    seat,
    id,
    seats: seats.map((who, i) => (i === seat ? id : who === id ? null : who)),
    locked: locked.map((done, i) => done || i === seat)
  };
};
