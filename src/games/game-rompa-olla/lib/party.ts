/** Reglas de la fiesta: se marcan ollas y se acierta solo si se rompen todas las que tienen dulces y ninguna más. */
import { SCORE } from './constant';

import type { OllaQuestion, OllaRound, Strike } from '../types/types';

const randomInt = (max: number) => Math.floor(Math.random() * max);

const shuffled = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);

    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

export const questionOf = (round: OllaRound, id?: string): OllaQuestion | undefined =>
  round.questions.find((question) => question.id === id);

export const totalQuestions = (rounds: OllaRound[]) => rounds.reduce((sum, round) => sum + round.questions.length, 0);

/** En qué lugar cuelga cada respuesta. */
export const orderOf = (question?: OllaQuestion) => shuffled((question?.answers ?? []).map((_, i) => i));

/** Cuántas ollas de una pregunta tienen dulces. */
export const sweetsOf = (question: OllaQuestion) =>
  question.answers.filter((answer) => answer.state === 'success').length;

/** Lo que se reinicia al empezar una ronda. */
export const startRound = (round: OllaRound) => {
  const queue = round.questions.map((question) => question.id);

  return {
    queue,
    order: orderOf(questionOf(round, queue[0])),
    picked: [] as number[],
    strikes: [] as Strike[],
    peekUsed: false,
    peeking: false,
    tries: {},
    misses: 0,
    last: null,
    bonus: 0
  };
};

/** Puntos de una respuesta acertada: por cada olla con dulces. */
export const pointsFor = (first: boolean, sweets: number) => sweets * (first ? SCORE.first : SCORE.retry);

export const plain = (html: string) => html.replace(/<[^>]*>/g, '');
