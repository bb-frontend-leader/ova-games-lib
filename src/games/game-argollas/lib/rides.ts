import { SCORE, SMOOTH_EVERY, ZONE } from './constant';

import type { ArgollaQuestion, ArgollaRound, Press } from '../types/types';

const shuffle = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

export const questionOf = (round: ArgollaRound, id: string | undefined) =>
  round.questions.find((question) => question.id === id);

export const totalQuestions = (rounds: ArgollaRound[]) =>
  rounds.reduce((sum, round) => sum + round.questions.length, 0);

/** Las argollas en un orden nuevo. */
export const orderOf = (question: ArgollaQuestion | undefined) => shuffle(question?.options.map((_, i) => i) ?? []);

/** Cómo empieza una carrera. */
export const startRound = (round: ArgollaRound) => ({
  queue: round.questions.map(({ id }) => id),
  order: orderOf(round.questions[0]),
  ruled: [] as number[],
  aim: null,
  press: null,
  helpUsed: false,
  tries: {} as Record<string, number>,
  misses: 0,
  last: null,
  bonus: 0
});

/** El pulso según el avance de la carrera en el momento del toque. */
export const judge = (progress: number, smooth: boolean): Press =>
  progress >= ZONE[smooth ? 'smooth' : 'normal'] ? 'clean' : 'early';

/** Tras varios aciertos seguidos, la siguiente carrera va a paso fino. */
export const isSmooth = (run: number) => run > 0 && run % SMOOTH_EVERY === 0;

export const pointsFor = (first: boolean, steady: boolean) =>
  (first ? SCORE.first : SCORE.retry) + (steady ? SCORE.steady : 0);

/** La argolla equivocada que se puede retirar, dejando al menos otra equivocada en juego. */
export const adviceFor = (question: ArgollaQuestion, ruled: number[]) => {
  const wrong = question.options
    .map((option, i) => ({ option, i }))
    .filter(({ option, i }) => option.state === 'wrong' && !ruled.includes(i));

  return wrong.length > 1 ? shuffle(wrong)[0].i : undefined;
};

/** Texto sin marcas, para los anuncios a lectores de pantalla. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
