/** Reglas de la cosecha: el orden de los granos, los puntos y la duración de la caída. */
import { SCORE } from './constant';

import type { CosechaRound, CosechaStatement } from '../types/types';

const randomInt = (max: number) => Math.floor(Math.random() * max);

export const statementOf = (round: CosechaRound, id?: string): CosechaStatement | undefined =>
  round.statements.find((statement) => statement.id === id);

export const totalStatements = (rounds: CosechaRound[]) =>
  rounds.reduce((sum, round) => sum + round.statements.length, 0);

/** Lo que se reinicia al empezar un surco: los granos salen revueltos. */
export const startRound = (round: CosechaRound) => {
  const queue = round.statements.map((statement) => statement.id);

  for (let i = queue.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);

    [queue[i], queue[j]] = [queue[j], queue[i]];
  }

  return { queue, caught: 0, dropped: 0, tries: {}, last: null, roundMistakes: 0, roundBonus: 0 };
};

/** Puntos extra según cuánto le falta al grano por caer (`fallen` de 0 a 1). */
export const heightBonus = (fallen: number) => Math.ceil(SCORE.height * Math.max(0, 1 - fallen));

export const pointsFor = (first: boolean, streak: number) =>
  first ? SCORE.first + Math.min(streak - 1, SCORE.streakCap) * SCORE.streakStep : SCORE.retry;

/** Segundos que el grano espera en la rama (para empezar a leer) y que tarda en caer, según el largo del texto. */
export const fallTiming = (text = '') => ({
  hang: 1.2 + text.length * 0.03,
  seconds: Math.min(14, Math.max(7, 5 + text.length * 0.07))
});
