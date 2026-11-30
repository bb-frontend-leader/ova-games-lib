/** Reglas de la plaza: el orden del canasto, los puntos y la ñapa. */
import { NAPA_MIN_STALLS, SCORE } from './constant';

import type { PlazaItem, PlazaRound, State } from '../types/types';

const randomInt = (max: number) => Math.floor(Math.random() * max);

export const itemOf = (round: PlazaRound, id?: string): PlazaItem | undefined =>
  round.items.find((item) => item.id === id);

export const stallName = (round: PlazaRound, id: string) => round.stalls.find((stall) => stall.id === id)?.name ?? '';

export const totalItems = (rounds: PlazaRound[]) => rounds.reduce((sum, round) => sum + round.items.length, 0);

/** Lo que se reinicia al empezar una ronda: el canasto llega revuelto. */
export const startRound = (round: PlazaRound) => {
  const queue = round.items.map((item) => item.id);

  for (let i = queue.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);

    [queue[i], queue[j]] = [queue[j], queue[i]];
  }

  return { queue, placed: {}, excluded: {}, tries: {}, chosen: null, last: null, roundMistakes: 0, roundBonus: 0 };
};

export const pointsFor = (first: boolean, streak: number) =>
  first ? SCORE.first + Math.min(streak - 1, SCORE.streakCap) * SCORE.streakStep : SCORE.retry;

/** Puesto que la ñapa puede descartar para el producto en la mano; `null` si ya quedan pocas opciones. */
export const napaTarget = (round: PlazaRound, { queue, excluded }: State) => {
  const item = itemOf(round, queue[0]);

  if (!item) return null;

  const open = round.stalls.filter((stall) => !excluded[item.id]?.[stall.id]);

  if (open.length < NAPA_MIN_STALLS) return null;

  const wrong = open.filter((stall) => stall.id !== item.stall);

  return wrong.length ? wrong[randomInt(wrong.length)] : null;
};
