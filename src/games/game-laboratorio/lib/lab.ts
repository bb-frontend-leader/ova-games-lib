import type { Dose, Flask, Journey, LabOption, LabQuestion, Outcome, Rank } from '../types/types';

export const LETTERS = 'abcdef';
/** Las pipetas del estante, de la más chica a la más grande. */
export const DOSES: Dose[] = [5, 10, 20];
/** Vertidos que lleva cada experimento como máximo: un acierto, un vertido. */
export const POURS = 3;
export const STREAK = 3;
/** Hasta cuántos mL de diferencia con la marca todavía se da algo de puntos. */
export const NEAR = 5;
/** Capacidad que muestra el matraz, en mL. */
export const CAPACITY = 70;

export const SCORE = { first: 20, retry: 10, streak: 10, exact: 25, near: 10 };

const random = (max: number) => Math.floor(Math.random() * max);

export const shuffle = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

export const levelOf = (pours: number[]) => pours.reduce((sum, ml) => sum + ml, 0);

/** ¿Se puede sumar exactamente `rest` mL con `count` vertidos de las pipetas del estante? */
export const reachable = (rest: number, count: number): boolean => {
  if (count === 0) return rest === 0;

  return DOSES.some((dose) => dose <= rest && reachable(rest - dose, count - 1));
};

/** Una marca que siempre se puede alcanzar con los `size` vertidos (y que no sale de repetir la misma pipeta). */
export const makeFlask = (size: number): Flask => {
  let picks: Dose[] = [];

  for (let tries = 0; tries < 12; tries++) {
    picks = Array.from({ length: size }, () => DOSES[random(DOSES.length)]);

    if (size < 2 || new Set(picks).size > 1) break;
  }

  return { target: levelOf(picks), pours: [], size };
};

/** Cómo se reparten los vertidos: cada experimento lleva hasta `POURS` y se reparten parejo. */
export const journeyOf = (at: number, total: number): Journey => {
  const experiments = Math.max(1, Math.ceil(total / POURS));
  const base = Math.floor(total / experiments);
  const extra = total % experiments;
  let experiment = 0;
  let pour = Math.min(at, total - 1);
  let size = base + (extra > 0 ? 1 : 0);

  while (pour >= size && experiment < experiments - 1) {
    pour -= size;
    experiment++;
    size = base + (experiment < extra ? 1 : 0);
  }

  return { experiment, experiments, pour, size };
};

export const outcomeOf = (level: number, target: number): Outcome =>
  level === target ? 'exact' : level < target ? 'short' : 'over';

/** Los puntos de la reacción: exacta, o casi. */
export const reactionPoints = (level: number, target: number) => {
  const gap = Math.abs(level - target);

  return gap === 0 ? SCORE.exact : gap <= NEAR ? SCORE.near : 0;
};

export const startTurn = (question: LabQuestion) => ({
  options: shuffle(question.answers.map(({ label, state }): LabOption => ({ text: label, ok: state === 'success' }))),
  crossed: [] as number[],
  slip: null,
  last: null
});

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

export const isStreak = (streak: number) => streak > 0 && streak % STREAK === 0;

/** Quita las etiquetas HTML para los avisos del lector de pantalla. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();

/** La mitad la ponen las respuestas a la primera y la otra mitad, las reacciones perfectas. */
export const rankOf = (firstTry: number, total: number, exact: number, experiments: number): Rank => {
  const mark = (firstTry / total + (experiments ? exact / experiments : 1)) / 2;

  return mark >= 0.85 ? 1 : mark >= 0.65 ? 2 : mark >= 0.45 ? 3 : 4;
};
