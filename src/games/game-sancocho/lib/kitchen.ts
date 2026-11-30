import { SCORE } from './constant';

import type { IngredientId, SancochoOption, SancochoQuestion, Serving, Stage, State, Timing } from '../types/types';

const MAX_OPTIONS = 4;
export const MAX_FIRE = 3;
export const START_FIRE = 2;

export const LETTERS = ['A', 'B', 'C', 'D'];

/** Cuánto demora en cocinarse cada ingrediente. */
export const STAGE: Record<IngredientId, Stage> = {
  yuca: 0,
  mazorca: 0,
  gallina: 0,
  platano: 1,
  papa: 1,
  ahuyama: 1,
  cebolla: 2,
  tomate: 2,
  cilantro: 2
};

const IDS = Object.keys(STAGE) as IngredientId[];
const STAGES: Stage[] = [0, 1, 2];

export const shuffle = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

/** Texto sin marcas, para los anuncios y las etiquetas. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** El momento de la receta: las preguntas se reparten en tres partes. */
export const stageOf = (at: number, total: number) => Math.min(2, Math.floor((at * 3) / total)) as Stage;

/** Tres ingredientes, uno de cada tiempo de cocción; se prefieren los que menos se han echado. */
export const offerFor = (pot: IngredientId[]) => {
  const used = (id: IngredientId) => pot.filter((other) => other === id).length;
  const pick = (stage: Stage) => shuffle(IDS.filter((id) => STAGE[id] === stage)).sort((a, b) => used(a) - used(b))[0];

  return shuffle(STAGES.map(pick));
};

export const timingOf = (ingredient: IngredientId, stage: Stage): Timing => {
  if (STAGE[ingredient] === stage) return 'point';

  // Lo que se cocina rápido echado antes de tiempo se deshace; lo duro echado tarde queda crudo
  return STAGE[ingredient] > stage ? 'early' : 'late';
};

export const serve = (ingredient: IngredientId, stage: Stage, fire: number): Serving => {
  const timing = timingOf(ingredient, stage);

  return {
    ingredient,
    timing,
    firePoints: fire * SCORE.fire,
    bonus: timing === 'point' ? SCORE.point : 0
  };
};

/** Las respuestas de una pregunta, revueltas. Si sobran, se quedan fuera algunas equivocadas. */
const optionsOf = ({ answers }: SancochoQuestion): SancochoOption[] => {
  const right = answers.filter(({ state }) => state === 'success');
  const wrong = shuffle(answers.filter(({ state }) => state !== 'success'));

  return shuffle([...right, ...wrong].slice(0, MAX_OPTIONS)).map(({ label, state }) => ({
    text: label,
    ok: state === 'success'
  }));
};

/** Cómo empieza una pregunta. */
export const startTurn = (question: SancochoQuestion) => ({
  options: optionsOf(question),
  crossed: [] as number[],
  slip: null,
  fireMoved: false,
  offer: [] as IngredientId[],
  toss: null,
  last: null,
  serving: null
});

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

/** La sazón final: pesa más haber respondido bien, luego los momentos y el fuego. */
export const rankOf = (state: State, total: number): 1 | 2 | 3 | 4 => {
  const flavor = total
    ? (0.5 * state.firstTry) / total + (0.3 * state.onPoint) / total + (0.2 * state.heat) / (MAX_FIRE * total)
    : 0;

  if (flavor >= 0.9) return 1;
  if (flavor >= 0.7) return 2;

  return flavor >= 0.45 ? 3 : 4;
};
