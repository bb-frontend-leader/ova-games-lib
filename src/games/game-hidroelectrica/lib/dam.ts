// Las reglas: el embalse, la lluvia, las compuertas, los barrios y cuántos puntos vale cada cosa

import type { Forecast, HidroOption, HidroQuestion, Mark, Outcome, Rank } from '../types/types';

/** Marcas de la regla del embalse: por encima se rebosa. */
export const SCALE = 10;
/** La franja en la que hay que dejar el embalse. */
export const BAND = { low: 5, high: 7, ideal: 6 };
export const START = BAND.ideal;
/** Los errores de pregunta suben el embalse, pero no pasan de aquí. */
export const WRONG_MAX = 9;
/** Cuánta agua saca cada compuerta. */
export const GATES = [1, 2, 3];
export const MAX_RAIN = 5;
export const MAX_DISTRICTS = 6;
/** Casas que se dibujan por barrio. */
export const HOUSES = 3;

export const SCORE = { first: 20, retry: 10, streak: 10, release: [30, 15], late: 5, exact: 10 };
/** Cada cuántos aciertos a la primera seguidos hay puntos de más. */
export const STREAK = 3;
export const LETTERS = ['a', 'b', 'c', 'd', 'e', 'f'];
/** Intentos fallidos antes de que se pueda pedir una pista. */
export const HINT_AFTER = 2;

type Random = () => number;

export const shuffle = <T>(list: T[], random: Random = Math.random) => {
  const out = [...list];

  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));

    [out[i], out[j]] = [out[j], out[i]];
  }

  return out;
};

const pick = <T>(list: T[], random: Random) => list[Math.floor(random() * list.length)];

const between = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

/** Reparte las preguntas entre los barrios: cuántas le tocan a cada uno. */
export const districtsOf = (total: number) => {
  const count = Math.max(1, Math.min(MAX_DISTRICTS, total));
  const base = Math.floor(total / count);

  return Array.from({ length: count }, (_, i) => base + (i < total % count ? 1 : 0));
};

/** En qué barrio cae la pregunta, cuál de las suyas es y cuántas tiene. */
export const placeOf = (sizes: number[], at: number) => {
  let before = 0;

  for (let index = 0; index < sizes.length; index++) {
    if (at < before + sizes[index]) return { index, slot: at - before, size: sizes[index] };
    before += sizes[index];
  }

  const index = sizes.length - 1;

  return { index, slot: sizes[index] - 1, size: sizes[index] };
};

/** Cuántas preguntas de cada barrio ya encendieron su parte. */
export const progressOf = (sizes: number[], done: number) => {
  let left = done;

  return sizes.map((size) => {
    const mine = Math.max(0, Math.min(size, left));

    left -= mine;

    return mine;
  });
};

/** Casas con luz: al menos una desde la primera maniobra y todas solo cuando el barrio está completo. */
export const litHouses = (done: number, size: number) => {
  if (done <= 0) return 0;
  if (done >= size) return HOUSES;

  return Math.max(1, Math.floor((HOUSES * done) / size));
};

export const flowOf = (open: boolean[]) => GATES.reduce((sum, water, i) => sum + (open[i] ? water : 0), 0);

/**
 * La lluvia y la demanda de una maniobra. Siempre se puede quedar justo en el nivel ideal cumpliendo la demanda, y se
 * evita repetir la cantidad de agua de la vez anterior.
 */
export const forecast = (level: number, previous: number | null, random: Random = Math.random): Forecast => {
  const most = GATES.reduce((a, b) => a + b, 0);
  const options = between(Math.max(2, level - BAND.ideal), Math.min(most, level - BAND.ideal + MAX_RAIN));
  const fresh = options.filter((flow) => flow !== previous);
  const ideal = pick(fresh.length ? fresh : options, random);

  return {
    ideal,
    rain: ideal + BAND.ideal - level,
    demand: ideal - pick([0, 0, 1], random)
  };
};

export const markOf = (level: number): Mark =>
  level > SCALE ? 'spill' : level > BAND.high ? 'high' : level < BAND.low ? 'low' : 'ok';

export const judge = (level: number, { rain, demand }: Forecast, flow: number): Outcome => {
  const after = level + rain - flow;

  return { after, flow, mark: markOf(after), lack: flow < demand };
};

export const passes = ({ mark, lack }: Outcome) => mark === 'ok' && !lack;

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

export const isStreak = (streak: number) => streak > 0 && streak % STREAK === 0;

/** Puntos de una maniobra: menos cuantos más intentos haya necesitado. */
export const prizeFor = (tried: number, hinted: boolean) =>
  hinted ? SCORE.late : (SCORE.release[tried - 1] ?? SCORE.late);

export const rankOf = (firstTry: number, clean: number, total: number): Rank => {
  const mark = (firstTry + clean) / (2 * Math.max(1, total));

  return mark >= 0.85 ? 1 : mark >= 0.65 ? 2 : mark >= 0.4 ? 3 : 4;
};

export const startTurn = (question: HidroQuestion) => ({
  options: shuffle(question.answers).map(
    (answer): HidroOption => ({
      text: answer.label,
      ok: answer.state === 'success'
    })
  ),
  crossed: [] as number[],
  slip: null as number | null,
  last: null
});

/** El texto sin etiquetas, para los avisos hablados. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
