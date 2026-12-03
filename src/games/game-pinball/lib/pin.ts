import type { PinOption, PinQuestion, Rank } from '../types/types';

export const LETTERS = 'abcd';
export const STREAK = 3;
/** Cuánto dura un combo sin chocar (ms). */
export const COMBO_MS = 2500;
/** Los choques con los topes antes de la pregunta suman hasta este bono. */
export const HEAT_EACH = 2;
export const HEAT_MAX = 10;

export const SCORE = { first: 20, retry: 10, streak: 10 };

/** El color de cada respuesta: el mismo en el objetivo del tablero y en la lista. */
export const TARGET_COLORS = ['#ff4f9a', '#ffd23f', '#3ee6b0', '#4cc9f0'];

const random = (max: number) => Math.floor(Math.random() * max);

export const shuffle = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

/** Las opciones de la pregunta, revueltas. El tablero tiene lugar para cuatro: siempre se queda la correcta. */
export const startTurn = (question: PinQuestion) => {
  const right = question.answers.filter(({ state }) => state === 'success');
  const wrong = shuffle(question.answers.filter(({ state }) => state !== 'success')).slice(
    0,
    Math.max(0, 4 - right.length)
  );

  return {
    options: shuffle(
      [...right, ...wrong].map(({ label, state }): PinOption => ({ text: label, ok: state === 'success' }))
    ),
    crossed: [] as number[],
    slip: null,
    last: null
  };
};

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

export const isStreak = (streak: number) => streak > 0 && streak % STREAK === 0;

export const heatBonus = (heat: number) => Math.min(heat, HEAT_MAX) * HEAT_EACH;

/** Quita las etiquetas HTML para los avisos del lector de pantalla. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();

/** Lo que cuenta es acertar a la primera; perder pocas bolas ayuda. */
export const rankOf = (firstTry: number, total: number, lost: number): Rank => {
  const mark = firstTry / Math.max(total, 1) - Math.min(lost, 10) * 0.01;

  return mark >= 0.85 ? 1 : mark >= 0.65 ? 2 : mark >= 0.45 ? 3 : 4;
};
