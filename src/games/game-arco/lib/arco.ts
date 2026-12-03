import { WIND_MAX } from './physics';

import type { ArcoOption, ArcoQuestion, Rank } from '../types/types';

export const LETTERS = 'abcd';
export const STREAK = 3;
export const SCORE = { first: 20, retry: 10, bull: 10, streak: 10 };
/** Con el impacto dentro de este tramo del radio, es diana. */
export const BULL = 0.3;

/** El color de cada respuesta: el mismo en el objetivo y en la lista. */
export const TARGET_COLORS = ['#ff7a59', '#f6c244', '#3cc4b0', '#9aa8ff'];

const random = (max: number) => Math.floor(Math.random() * max);

export const shuffle = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

/** El viento de una pregunta: al comienzo suave y cada vez más fuerte; nunca en calma. */
export const windFor = (at: number) => {
  const max = Math.min(WIND_MAX, 2 + Math.floor(at / 3));
  const strength = 1 + random(max);

  return Math.random() < 0.5 ? -strength : strength;
};

/** Las opciones de la pregunta, revueltas. El campo tiene lugar para cuatro: siempre se queda la correcta. */
export const startTurn = (question: ArcoQuestion, at: number) => {
  const right = question.answers.filter(({ state }) => state === 'success');
  const wrong = shuffle(question.answers.filter(({ state }) => state !== 'success')).slice(
    0,
    Math.max(0, 4 - right.length)
  );
  const options = shuffle(
    [...right, ...wrong].map(({ label, state }): ArcoOption => ({ text: label, ok: state === 'success' }))
  );

  return {
    options,
    crossed: [] as number[],
    slip: null,
    hit: null,
    last: null,
    missNote: '',
    wind: windFor(at),
    spots: shuffle(options.map((_, i) => i)),
    flight: null
  };
};

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

export const isStreak = (streak: number) => streak > 0 && streak % STREAK === 0;

/** Quita las etiquetas HTML para los avisos del lector de pantalla. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();

/** Lo que cuenta es acertar a la primera; fallar pocas flechas ayuda. */
export const rankOf = (firstTry: number, total: number, misses: number): Rank => {
  const mark = firstTry / Math.max(total, 1) - Math.min(misses, 10) * 0.01;

  return mark >= 0.85 ? 1 : mark >= 0.65 ? 2 : mark >= 0.45 ? 3 : 4;
};
