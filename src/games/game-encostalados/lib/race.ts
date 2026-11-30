/** Reglas de la serie: cada pregunta resuelta es un salto y los rivales saltan con cada respuesta. */
import { METERS, RIVALS, SCORE } from './constant';

import type { EncostaladosQuestion, EncostaladosRound, Jump } from '../types/types';

const randomInt = (max: number) => Math.floor(Math.random() * max);

const shuffled = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);

    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

export const questionOf = (round: EncostaladosRound, id?: string): EncostaladosQuestion | undefined =>
  round.questions.find((question) => question.id === id);

export const totalQuestions = (rounds: EncostaladosRound[]) =>
  rounds.reduce((sum, round) => sum + round.questions.length, 0);

/** Las respuestas de una pregunta, revueltas. */
export const orderOf = (question?: EncostaladosQuestion) => shuffled((question?.answers ?? []).map((_, i) => i));

/** Lo que se reinicia al empezar una serie. */
export const startRound = (round: EncostaladosRound) => {
  const queue = round.questions.map((question) => question.id);

  return {
    queue,
    order: orderOf(questionOf(round, queue[0])),
    jump: 'short' as Jump,
    sore: false,
    meters: 0,
    jumps: 0,
    cheered: false,
    discarded: null,
    tries: {},
    last: null,
    roundBonus: 0
  };
};

/** Lo más lejos que se puede llegar: todos los saltos largos. */
export const maxMeters = (round: EncostaladosRound) => round.questions.length * METERS.long;

/** Metros de un rival tras `jumps` respuestas. Se queda un metro antes del máximo: una serie perfecta siempre gana. */
export const rivalMeters = (rival: number, jumps: number, round: EncostaladosRound) => {
  const { pace } = RIVALS[rival];
  const meters = Array.from({ length: jumps }, (_, i) => pace[i % pace.length]).reduce((sum, m) => sum + m, 0);

  return Math.min(meters, maxMeters(round) - 1);
};

/** Puesto de quien juega (1 a 3). Los empates le favorecen. */
export const placeOf = (meters: number, jumps: number, round: EncostaladosRound) =>
  1 + RIVALS.filter((_, i) => rivalMeters(i, jumps, round) > meters).length;

/** Todos los competidores de adelante hacia atrás. `-1` es quien juega. */
export const standingsOf = (meters: number, jumps: number, round: EncostaladosRound) =>
  [{ who: -1, meters }, ...RIVALS.map((_, i) => ({ who: i, meters: rivalMeters(i, jumps, round) }))].sort(
    (a, b) => b.meters - a.meters || a.who - b.who
  );

export const pointsFor = (first: boolean, jump: Jump) => (first ? SCORE[jump] : SCORE.retry);

/** Respuestas que la barra puede descartar sin delatar la correcta: las malas, si hay al menos dos. */
export const removable = (question: EncostaladosQuestion) => {
  const wrong = question.answers.flatMap((answer, i) => (answer.state === 'wrong' ? [i] : []));

  return wrong.length >= 2 ? wrong : [];
};

export const pickOne = (list: number[]) => list[randomInt(list.length)];

export const plain = (html: string) => html.replace(/<[^>]*>/g, '');
