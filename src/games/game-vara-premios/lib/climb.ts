/** Reglas de la vara: cada pregunta resuelta es un tramo y los premios cuelgan en algunos de ellos. */
import { CARRY_FACTOR, i18n, SCORE } from './constant';

import type { PrizeStatus, VaraPrize, VaraQuestion, VaraRound } from '../types/types';

const randomInt = (max: number) => Math.floor(Math.random() * max);

const shuffled = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);

    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

export const questionOf = (round: VaraRound, id?: string): VaraQuestion | undefined =>
  round.questions.find((question) => question.id === id);

export const totalQuestions = (rounds: VaraRound[]) => rounds.reduce((sum, round) => sum + round.questions.length, 0);

/** Las respuestas de una pregunta, revueltas. */
export const orderOf = (question?: VaraQuestion) => shuffled((question?.answers ?? []).map((_, i) => i));

const defaultPrizes = (steps: number, lang: keyof typeof i18n): VaraPrize[] => {
  const t = i18n[lang].defaults;

  return [
    { id: 'sombrero', label: t.sombrero, icon: 'sombrero', points: 20, level: Math.round(steps / 3) },
    { id: 'frutas', label: t.frutas, icon: 'frutas', points: 30, level: Math.round((steps * 2) / 3) },
    { id: 'lechona', label: t.lechona, icon: 'lechona', points: 50, level: steps }
  ];
};

/** Los premios de una vara, de abajo arriba: dentro de la vara y uno por tramo. */
export const prizesOf = (round: VaraRound, lang: keyof typeof i18n): VaraPrize[] => {
  const steps = round.questions.length;
  const list = (round.prizes ?? defaultPrizes(steps, lang)).map((prize) => ({
    ...prize,
    level: Math.min(steps, Math.max(1, Math.round(prize.level)))
  }));

  return list
    .filter((prize, i) => list.findIndex((other) => other.level === prize.level) === i)
    .sort((a, b) => a.level - b.level);
};

/** Lo que se reinicia al empezar una vara. */
export const startRound = (round: VaraRound) => {
  const queue = round.questions.map((question) => question.id);

  return {
    queue,
    order: orderOf(questionOf(round, queue[0])),
    slipped: false,
    prizes: {} as Record<string, PrizeStatus>,
    offer: null,
    tries: {},
    last: null
  };
};

/** Puntos que se ganan en la cima con lo que se lleva en el morral. */
export const atRisk = (prizes: VaraPrize[], status: Record<string, PrizeStatus>) =>
  prizes.reduce((sum, prize) => sum + (status[prize.id] === 'carried' ? prize.points * CARRY_FACTOR : 0), 0);

export const pointsFor = (first: boolean, streak: number) =>
  first ? SCORE.first + Math.min(streak - 1, SCORE.streakCap) * SCORE.streakStep : SCORE.retry;

/** Respuestas que el aserrín puede descartar sin delatar la correcta: las malas, si hay al menos dos. */
export const removable = (question: VaraQuestion) => {
  const wrong = question.answers.flatMap((answer, i) => (answer.state === 'wrong' ? [i] : []));

  return wrong.length >= 2 ? wrong : [];
};

export const pickOne = (list: number[]) => list[randomInt(list.length)];

export const plain = (html: string) => html.replace(/<[^>]*>/g, '');
