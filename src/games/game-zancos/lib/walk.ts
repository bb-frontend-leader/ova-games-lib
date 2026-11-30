/** Reglas de la cuadra: cada pareja unida es un paso; los errores quitan equilibrio. */
import { BALANCE, SCORE } from './constant';

import type { ZancosPair, ZancosRound } from '../types/types';

const randomInt = (max: number) => Math.floor(Math.random() * max);

const shuffled = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);

    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

export const pairOf = (round: ZancosRound, id?: string): ZancosPair | undefined =>
  round.pairs.find((pair) => pair.id === id);

export const totalPairs = (rounds: ZancosRound[]) => rounds.reduce((sum, round) => sum + round.pairs.length, 0);

/** El orden de las dos columnas: revueltas y sin ninguna pareja quedando frente a frente. */
const ordersOf = (round: ZancosRound) => {
  const ids = round.pairs.map((pair) => pair.id);
  const leftOrder = shuffled(ids);
  let rightOrder = shuffled(ids);

  while (ids.length > 1 && rightOrder.some((id, i) => id === leftOrder[i])) rightOrder = shuffled(ids);

  return { leftOrder, rightOrder };
};

/** Lo que se reinicia al empezar una cuadra. */
export const startRound = (round: ZancosRound) => ({
  ...ordersOf(round),
  solved: [],
  picked: null,
  balance: BALANCE,
  fell: false,
  helped: false,
  hinted: null,
  tries: {},
  last: null,
  bonus: 0
});

export const pointsFor = (first: boolean, hinted: boolean) => {
  if (hinted) return SCORE.hint;

  return first ? SCORE.first : SCORE.retry;
};

export const plain = (html: string) => html.replace(/<[^>]*>/g, '');
