import type { LazoOption, LazoQuestion, Mode, Rank, Rope, Speed, Tanda } from '../types/types';

export const LETTERS = ['A', 'B', 'C', 'D'];

/** Saltos que completan una tanda. */
export const GOAL = 4;

/** Probabilidad de cada salto en «sin ritmo». */
export const ODDS = 0.9;

export const SCORE = { first: 20, retry: 10, jump: 5, full: 10 };

const STREAK_BONUS = { step: 5, max: 20 };

/** Tiempos, en milisegundos. */
export const TIME = {
  /** La cuerda espera arriba antes de empezar a bajar. */
  hold: 600,
  /** Lo que dura un salto en el aire. */
  air: 440,
  /** Cuánto antes de que pase la cuerda hay que haber saltado: ni muy tarde ni muy pronto. */
  window: [60, 380],
  /** En «sin ritmo», cuándo salta sola antes de cada vuelta. */
  lead: 220,
  /** Lo que se espera tras el último salto, para que caiga. */
  land: 420
};

/** Cada vuelta de la tanda es un poco más rápida que la anterior. */
const QUICKEN = 30;

/** La primera pregunta va suave y la última, a toda. */
export const periodFor = (at: number, total: number) => Math.round(1500 - (total > 1 ? at / (total - 1) : 0) * 420);

export const speedOf = (period: number): Speed => (period >= 1350 ? 'soft' : period >= 1200 ? 'light' : 'fire');

/** Los momentos en que la cuerda pasa por los pies: los de la tanda y uno de más para el repuesto. */
export const passesFor = (period: number, start: number) => {
  const passes = [start + TIME.hold + period / 2];

  for (let i = 1; i <= GOAL; i++) passes.push(passes[i - 1] + period - i * QUICKEN);

  return passes;
};

/**
 * El ángulo de la cuerda: 0 en los pies y π sobre la cabeza. Entre π y 2π baja por delante; entre 0 y π sube por
 * detrás. Antes de la primera vuelta espera arriba y baja.
 */
export const angleAt = (now: number, start: number, passes: number[]) => {
  if (now < start + TIME.hold) return Math.PI;

  const next = passes.findIndex((pass) => now < pass);

  if (next === 0) {
    const from = start + TIME.hold;

    return Math.PI + (Math.PI * (now - from)) / (passes[0] - from);
  }

  // Pasada la última, sigue girando al mismo paso
  const i = next < 0 ? passes.length - 1 : next;
  const period = passes[i] - passes[i - 1];

  return (((now - passes[i - 1]) / period) % 1) * Math.PI * 2;
};

/** Altura del salto, de 0 a 1. */
export const heightAt = (now: number, jumped: number) => {
  const k = (now - jumped) / TIME.air;

  return k <= 0 || k >= 1 ? 0 : Math.sin(Math.PI * k);
};

/**
 * Hay un solo salto por vuelta (y desde el piso): quien presiona sin parar lo gasta antes de tiempo, así que no pasa.
 */
export const canJump = (now: number, jumped: number, { start, passes }: Rope) => {
  const turn = passes.reduce((since, pass) => (pass <= now ? pass : since), start);

  return jumped < turn && now - jumped >= TIME.air;
};

/** La cuerda pasa por debajo si va en el aire. */
export const clears = (pass: number, jumped: number) =>
  pass - jumped >= TIME.window[0] && pass - jumped <= TIME.window[1];

/** Si salta ahora, la cuerda pasa por debajo. */
export const isTime = (now: number, passes: number[]) => passes.some((pass) => clears(pass, now));

export const hitsOf = (marks: boolean[]) => marks.filter(Boolean).length;

/** La tanda termina al completar los saltos o con un tropiezo sin repuesto. */
export const isOver = (marks: boolean[], spare: boolean) =>
  hitsOf(marks) >= GOAL || marks.length - hitsOf(marks) > (spare ? 1 : 0);

/** En «sin ritmo», cómo le va a ir en cada vuelta. */
export const drawMarks = (spare: boolean, random: () => number = Math.random) => {
  const marks: boolean[] = [];

  while (!isOver(marks, spare)) marks.push(random() < ODDS);

  return marks;
};

/** Cada tercer acierto seguido da un salto de repuesto. */
export const hasSpare = (run: number) => run > 0 && run % 3 === 0;

export const bonusFor = (streak: number) => Math.min(STREAK_BONUS.max, streak * STREAK_BONUS.step);

export const tandaOf = (marks: boolean[], streak: number, mode: Mode): Tanda => {
  const jumps = hitsOf(marks);
  const full = jumps >= GOAL;
  const bonus = full ? bonusFor(streak) : 0;

  return {
    mode,
    jumps,
    full,
    saved: full && marks.includes(false),
    bonus,
    points: jumps * SCORE.jump + (full ? SCORE.full + bonus : 0)
  };
};

/** Los saltos seguidos: se suman hasta el siguiente tropiezo. */
export const chainOf = (marks: boolean[], chain: number, best: number) =>
  marks.reduce(
    (total, jumped) => {
      const next = jumped ? total.chain + 1 : 0;

      return { chain: next, best: Math.max(total.best, next) };
    },
    { chain, best }
  );

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

export const shuffle = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

/** El texto sin etiquetas, para el lector de pantalla. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();

export const rankOf = (firstTry: number, total: number, jumps: number, rounds: number): Rank => {
  const mark = (firstTry / total) * 0.7 + (rounds ? jumps / (rounds * GOAL) : 0) * 0.3;

  if (mark >= 0.85) return 1;
  if (mark >= 0.6) return 2;
  if (mark >= 0.35) return 3;

  return 4;
};

/** Lo que cambia al empezar una pregunta. */
export const startTurn = (question: LazoQuestion) => ({
  options: shuffle<LazoOption>(question.answers.map(({ label, state }) => ({ text: label, ok: state === 'success' }))),
  crossed: [] as number[],
  slip: null,
  spare: false,
  rope: null,
  marks: [] as boolean[],
  call: null,
  tanda: null,
  last: null
});
