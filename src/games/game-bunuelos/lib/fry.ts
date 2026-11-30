import type { BunueloOption, BunueloQuestion, Fried, Heat, Outcome, Rank, Stage } from '../types/types';

export const LETTERS = ['A', 'B', 'C', 'D'];

/** Buñuelos de cada tanda. */
export const BUNS = 4;

export const SCORE = { first: 20, retry: 10, bun: 5, perfect: 10 };

/** Tiempos del fogón vivo, en milisegundos. */
export const TIME = {
  /** A los cuántos queda listo el primero. */
  first: 2000,
  /** Lo que separa a uno del siguiente, más un poco al azar. */
  gap: 800,
  jitter: 200,
  /** Cuánto antes de estar listo ya se ve «casi». */
  almost: 800,
  /** Lo que aguantan de más con el aceite justo. */
  extra: 600,
  /** Lo que se ve el último antes de contar la tanda. */
  end: 900,
  /** Pausa entre dos momentos «sin afán»: un doble toque no gasta dos. */
  step: 350
};

/** Parte de la ventana en la que todavía no hay apuro. */
const CALM_PART = 0.6;

/** Cuánto aguantan en su punto: en la primera pregunta bastante y en la última, poco. */
export const windowFor = (at: number, total: number) => Math.round(1800 - (total > 1 ? at / (total - 1) : 0) * 700);

export const heatOf = (window: number): Heat => (window >= 1550 ? 'warm' : window >= 1300 ? 'hot' : 'boil');

export const shuffle = <T>(list: T[], random: () => number = Math.random) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

/** A los cuántos milisegundos queda listo cada uno, en desorden. */
export const firePlan = (random: () => number = Math.random) =>
  shuffle([0, 1, 2, 3], random).map((turn) => TIME.first + turn * TIME.gap + Math.floor(random() * TIME.jitter));

export const stageAt = (elapsed: number, ready: number, window: number): Stage => {
  if (elapsed < ready - TIME.almost) return 'raw';
  if (elapsed < ready) return 'almost';
  if (elapsed < ready + window * CALM_PART) return 'golden';

  return elapsed < ready + window ? 'last' : 'burnt';
};

/** El siguiente instante en que ese buñuelo cambia de aspecto (infinito si ya se quemó). */
export const nextChange = (elapsed: number, ready: number, window: number) =>
  [ready - TIME.almost, ready, ready + window * CALM_PART, ready + window].find((at) => at > elapsed) ?? Infinity;

/**
 * «Sin afán»: en qué momento queda listo cada uno. Con una sola espumadera (cada saque es un momento), en todas se
 * pueden sacar los cuatro en su punto si se saca primero el que lleva más tiempo listo.
 */
export const CALM_PLANS = [
  [1, 2, 2, 4],
  [1, 1, 3, 4],
  [2, 2, 3, 5],
  [1, 3, 3, 4],
  [2, 3, 3, 5]
];

/** Los momentos que aguanta en su punto «sin afán». */
export const CALM_WINDOW = 2;

export const calmPlan = (random: () => number = Math.random) =>
  shuffle(CALM_PLANS[Math.min(CALM_PLANS.length - 1, Math.floor(random() * CALM_PLANS.length))], random);

export const stageAtStep = (step: number, ready: number, window: number): Stage => {
  if (step < ready - 1) return 'raw';
  if (step < ready) return 'almost';
  if (step < ready + window - 1) return 'golden';

  return step < ready + window ? 'last' : 'burnt';
};

export const isReady = (stage: Stage) => stage === 'golden' || stage === 'last';

export const outcomeOf = (stage: Stage): Outcome => (isReady(stage) ? 'golden' : stage === 'burnt' ? 'burnt' : 'raw');

/** Los que se quemaron en la paila quedan perdidos. */
export const burnOut = (outcomes: (Outcome | null)[], stages: Stage[]) =>
  outcomes.map((outcome, i) => outcome ?? (stages[i] === 'burnt' ? ('burnt' as const) : null));

export const countOf = (outcomes: (Outcome | null)[], kind: Outcome) => outcomes.filter((o) => o === kind).length;

export const friedOf = (outcomes: (Outcome | null)[]): Fried => {
  const golden = countOf(outcomes, 'golden');
  const perfect = golden === BUNS;

  return {
    golden,
    raw: countOf(outcomes, 'raw'),
    burnt: countOf(outcomes, 'burnt'),
    perfect,
    points: golden * SCORE.bun + (perfect ? SCORE.perfect : 0)
  };
};

/** Cada tercer acierto seguido deja el aceite justo. */
export const hasOil = (run: number) => run > 0 && run % 3 === 0;

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

/** El texto sin etiquetas, para los avisos del lector de pantalla. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** El premio final: pesa sobre todo lo que se sabía, y algo lo que salió de la paila. */
export const rankOf = (firstTry: number, total: number, buns: number, batches: number): Rank => {
  const knew = total ? firstTry / total : 0;
  const cooked = batches ? buns / (batches * BUNS) : 0;
  const mark = knew * 0.7 + cooked * 0.3;

  return mark >= 0.85 ? 1 : mark >= 0.6 ? 2 : mark >= 0.35 ? 3 : 4;
};

/** Lo que empieza de cero en cada pregunta. */
export const startTurn = (question: BunueloQuestion) => {
  const options: BunueloOption[] = shuffle(
    question.answers.map(({ label, state }) => ({ text: label, ok: state === 'success' }))
  );

  return {
    options,
    crossed: [] as number[],
    slip: null,
    oil: false,
    batch: null,
    stages: [] as Stage[],
    outcomes: [] as (Outcome | null)[],
    paused: false,
    ending: false,
    call: null,
    fried: null,
    last: null
  };
};
