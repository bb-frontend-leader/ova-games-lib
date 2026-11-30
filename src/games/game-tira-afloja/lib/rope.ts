/**
 * Reglas del tira y afloja. La cuerda se mide en enteros: en un pulso de N preguntas el equipo gana al llegar a
 * `3N`, cada acierto suma 3 y cada error resta N (tres errores desde el centro llevan al barro).
 */
import { SCORE } from './constant';

import type { TiraQuestion, TiraRound } from '../types/types';

const randomInt = (max: number) => Math.floor(Math.random() * max);

const shuffled = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);

    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

export const questionOf = (round: TiraRound, id?: string): TiraQuestion | undefined =>
  round.questions.find((question) => question.id === id);

export const totalQuestions = (rounds: TiraRound[]) => rounds.reduce((sum, round) => sum + round.questions.length, 0);

/** Las respuestas de una pregunta, revueltas. */
export const orderOf = (question?: TiraQuestion) => shuffled((question?.answers ?? []).map((_, i) => i));

/** Lo que se reinicia al empezar un pulso. */
export const startRound = (round: TiraRound) => {
  const queue = round.questions.map((question) => question.id);

  return {
    queue,
    order: orderOf(questionOf(round, queue[0])),
    rope: 0,
    mud: false,
    advised: false,
    tries: {},
    last: null,
    roundMistakes: 0,
    roundBonus: 0
  };
};

export const goalOf = (round: TiraRound) => round.questions.length * 3;

/** Cuántos errores faltan para caer al barro, contando los que aguantan los refuerzos. */
export const slackOf = (round: TiraRound, rope: number, backup: number) =>
  Math.ceil((rope + goalOf(round)) / round.questions.length) + backup;

export const pointsFor = (first: boolean, streak: number) =>
  first ? SCORE.first + Math.min(streak - 1, SCORE.streakCap) * SCORE.streakStep : SCORE.retry;

/** Respuestas que el capitán puede descartar sin delatar la correcta: las malas, si hay al menos dos. */
export const removable = (question: TiraQuestion) => {
  const wrong = question.answers.flatMap((answer, i) => (answer.state === 'wrong' ? [i] : []));

  return wrong.length >= 2 ? wrong : [];
};

export const pickOne = (list: number[]) => list[randomInt(list.length)];

export const plain = (html: string) => html.replace(/<[^>]*>/g, '');
