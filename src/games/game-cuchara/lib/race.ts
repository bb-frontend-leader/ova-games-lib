/** Reglas de la carrera: cada afirmación resuelta es un paso y los errores desequilibran el huevo. */
import { SCORE } from './constant';

import type { CucharaRound, CucharaStatement, CucharaVersion } from '../types/types';

export const statementOf = (round: CucharaRound, id?: string): CucharaStatement | undefined =>
  round.statements.find((statement) => statement.id === id);

export const totalStatements = (rounds: CucharaRound[]) =>
  rounds.reduce((sum, round) => sum + round.statements.length, 0);

/** La forma que toca mostrar: la original y la variante se alternan con cada intento anterior. */
export const versionOf = (statement: CucharaStatement, previous: number): CucharaVersion =>
  previous % 2 === 1 && statement.variant ? statement.variant : statement;

/** Lo que se reinicia al empezar una carrera. */
export const startRound = (round: CucharaRound) => ({
  queue: round.statements.map((statement) => statement.id),
  wobble: 0,
  hinted: false,
  breathed: false,
  tries: {},
  last: null,
  roundMistakes: 0,
  roundBroken: 0,
  roundBonus: 0
});

export const pointsFor = (first: boolean, streak: number) =>
  first ? SCORE.first + Math.min(streak - 1, SCORE.streakCap) * SCORE.streakStep : SCORE.retry;

export const bonusFor = (mistakes: number, broken: number) =>
  mistakes === 0 ? SCORE.clean : broken === 0 ? SCORE.whole : 0;

export const plain = (html: string) => html.replace(/<[^>]*>/g, '');
