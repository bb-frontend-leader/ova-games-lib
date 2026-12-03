import type { ApiaryOption, ApiaryQuestion, Cell, Harvest, Hive, Journey, Rank } from '../types/types';

export const LETTERS = 'abcdef';
/** Abejas que lleva cada panal como máximo: un acierto, una abeja. */
export const BEES = 3;
/** Cuántas celdas tapa la cera cuando la pregunta no sale a la primera. */
export const VEILED = 4;
export const STREAK = 3;

export const SCORE = { first: 20, retry: 10, streak: 10, drop: 2, perfect: 10 };

/** Lado del panal: 5 filas de 3, 4, 5, 4 y 3 celdas. */
const RADIUS = 2;
/** Medidas del panal, en lados del hexágono (con la punta hacia arriba). */
export const SPAN = { width: 5 * Math.sqrt(3), height: 8 };

const AXIAL: { q: number; r: number }[] = [];

for (let r = -RADIUS; r <= RADIUS; r++) {
  for (let q = Math.max(-RADIUS, -r - RADIUS); q <= Math.min(RADIUS, -r + RADIUS); q++) AXIAL.push({ q, r });
}

export const CELLS: Cell[] = AXIAL.map(({ q, r }, i) => ({
  i,
  row: r + RADIUS,
  col: q - Math.max(-RADIUS, -r - RADIUS),
  x: Math.sqrt(3) * (q + r / 2),
  y: 1.5 * r
}));

const STEPS = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1]
];

/** Las celdas pegadas a cada una. */
export const NEIGHBORS: number[][] = AXIAL.map(({ q, r }) =>
  STEPS.flatMap(([dq, dr]) => {
    const at = AXIAL.findIndex((cell) => cell.q === q + dq && cell.r === r + dr);

    return at < 0 ? [] : [at];
  })
);

/** Lo que alcanza una abeja: su celda y las vecinas. */
export const reachOf = (cell: number) => [cell, ...NEIGHBORS[cell]];

const MASKS = CELLS.map(({ i }) => reachOf(i).reduce((mask, c) => mask | (1 << c), 0));

const random = (max: number) => Math.floor(Math.random() * max);

export const shuffle = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

/** Gotas que cosecharía una abeja en `cell`, sin contar las celdas ya cosechadas. */
export const gainOf = (hive: Hive, cell: number, veiled: number[] = []): Harvest => {
  const cells = reachOf(cell).filter((c) => !hive.taken[c]);

  const sum = (list: number[]) => list.reduce((total, c) => total + hive.nectar[c], 0);

  return {
    cell,
    cells,
    drops: sum(cells),
    // Lo que se ve desde fuera: sin el néctar de las celdas tapadas
    known: sum(cells.filter((c) => !veiled.includes(c))),
    hidden: cells.filter((c) => veiled.includes(c)).length
  };
};

/** Pone una abeja: cosecha lo que alcanza. */
export const place = (hive: Hive, cell: number, veiled: number[] = []) => {
  const harvest = gainOf(hive, cell, veiled);
  const taken = hive.taken.map((done, c) => done || harvest.cells.includes(c));

  return { hive: { ...hive, taken, bees: [...hive.bees, cell] }, harvest };
};

/** Lo que dan las celdas de la máscara `mask`. */
const worth = (nectar: number[], mask: number) => {
  let sum = 0;

  for (let c = 0; c < CELLS.length; c++) if (mask & (1 << c)) sum += nectar[c];

  return sum;
};

/** La mayor cosecha posible con `size` abejas y las colocaciones que la consiguen. */
export const bestOf = (nectar: number[], size: number) => {
  let best = 0;
  let sets: number[][] = [];

  const walk = (from: number, chosen: number[], mask: number) => {
    if (chosen.length === size) {
      const value = worth(nectar, mask);

      if (value > best) {
        best = value;
        sets = [];
      }

      if (value === best) sets.push(chosen);

      return;
    }

    for (let c = from; c < CELLS.length; c++) walk(c + 1, [...chosen, c], mask | MASKS[c]);
  };

  walk(0, [], 0);

  return { best, sets };
};

/** Quien pone cada abeja donde más cosecha en ese momento. */
const greedyOf = (nectar: number[], size: number) => {
  let mask = 0;

  for (let n = 0; n < size; n++) {
    let pick = 0;
    let top = -1;

    CELLS.forEach(({ i }) => {
      const gain = worth(nectar, MASKS[i] & ~mask);

      if (gain > top) {
        top = gain;
        pick = i;
      }
    });

    mask |= MASKS[pick];
  }

  return worth(nectar, mask);
};

/** Quien escoge las celdas de más néctar a su alrededor sin fijarse en que se pisan. */
const naiveOf = (nectar: number[], size: number) => {
  const order = CELLS.map(({ i }) => i).sort((a, b) => worth(nectar, MASKS[b]) - worth(nectar, MASKS[a]));

  return worth(
    nectar,
    order.slice(0, size).reduce((mask, c) => mask | MASKS[c], 0)
  );
};

/** Néctar posible de cada celda: muchas vacías y pocas muy ricas. */
const VALUES = [0, 0, 0, 0, 1, 1, 1, 2, 2, 3];

/** Con qué frecuencia el panal tiene una trampa: poner cada abeja donde más cosecha no da la mejor cosecha. */
const TRAP_ODDS = 0.6;

/** Un panal de respaldo, por si el azar no diera con uno bueno. */
const SPARE = [0, 2, 0, 1, 0, 3, 1, 0, 2, 1, 0, 0, 2, 0, 1, 2, 0, 1, 0];

/**
 * El panal de un tramo. Vale la pena si hay pocas colocaciones ganadoras y, con varias abejas, no sirve escoger las
 * celdas más ricas sin mirar cuánto se pisan; muchas veces tampoco sirve ir tomando siempre la mejor del momento.
 */
export const makeHive = (size: number): Hive => {
  const wantTrap = size > 1 && Math.random() < TRAP_ODDS;
  let nectar = SPARE;

  for (let attempt = 0; attempt < 800; attempt++) {
    const made = CELLS.map(() => VALUES[random(VALUES.length)]);
    const { best, sets } = bestOf(made, size);

    if (best < 4 * size || sets.length > 2) continue;
    if (size > 1 && naiveOf(made, size) >= best) continue;
    if (wantTrap && greedyOf(made, size) >= best) continue;

    nectar = made;
    break;
  }

  return { nectar, taken: CELLS.map(() => false), bees: [], size };
};

/** Las celdas que tapa la cera: ninguna ya cosechada ni con abeja. */
export const veilOf = (hive: Hive) =>
  shuffle(CELLS.map(({ i }) => i).filter((c) => !hive.taken[c] && !hive.bees.includes(c))).slice(0, VEILED);

/** Cómo se reparten las abejas: cada panal lleva hasta `BEES` y se reparten parejo. */
export const journeyOf = (at: number, total: number): Journey => {
  const panals = Math.max(1, Math.ceil(total / BEES));
  const base = Math.floor(total / panals);
  const extra = total % panals;
  let panal = 0;
  let bee = Math.min(at, total - 1);
  let size = base + (extra > 0 ? 1 : 0);

  while (bee >= size && panal < panals - 1) {
    bee -= size;
    panal++;
    size = base + (panal < extra ? 1 : 0);
  }

  return { panal, panals, bee, size };
};

export const startTurn = (question: ApiaryQuestion) => ({
  options: shuffle(
    question.answers.map(({ label, state }): ApiaryOption => ({ text: label, ok: state === 'success' }))
  ),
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

/** La mitad la ponen las respuestas a la primera y la otra mitad, la miel cosechada. */
export const rankOf = (firstTry: number, total: number, honey: number, best: number): Rank => {
  const mark = (firstTry / total + (best ? honey / best : 1)) / 2;

  return mark >= 0.85 ? 1 : mark >= 0.65 ? 2 : mark >= 0.45 ? 3 : 4;
};
