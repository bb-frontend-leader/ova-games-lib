import type { Block, Cell, Forecast, Rank, State, Turbine, Wind, WindQuestion } from '../types/types';

export const LETTERS = ['a', 'b', 'c', 'd', 'e', 'f'];

export const COLS = 6;
export const ROWS = 5;
/** Aerogeneradores que caben en cada sector. */
export const PER_SECTOR = 5;
/** Lo que suma de más una torre grande. */
export const BIG = 1;
/** Lo que pierde el que está en la estela: en la casilla siguiente y en la que sigue. */
export const WAKE = [3, 1];

/** Hacia dónde cae la estela: [filas, columnas]. */
export const DOWNWIND: Record<Wind, [number, number]> = {
  east: [0, -1],
  north: [1, 0]
};

export const BLOCKS: Block[] = ['home', 'home', 'pond', 'lagoon'];

export const SCORE = {
  first: 20,
  retry: 10,
  streak: 10,
  /** Por cada MW que suma el sector. */
  mw: 5,
  best: 15,
  goal: 40
};
export const STREAK = 3;

export const shuffle = <T>(list: T[], random = Math.random) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

export const sectorsFor = (total: number) => Math.ceil(total / PER_SECTOR);

/** Cuántos aerogeneradores lleva un sector: el último, los que falten. */
export const sizeOf = (sector: number, total: number) => Math.min(PER_SECTOR, total - sector * PER_SECTOR);

/** El viento cambia de sector en sector. */
export const windOf = (sector: number): Wind => (sector % 2 ? 'north' : 'east');

/** Las casillas de la estela de un aerogenerador puesto en `id`, con lo que pierde cada una. */
export const wakeOf = (id: number, wind: Wind) => {
  const [dr, dc] = DOWNWIND[wind];
  const row = Math.floor(id / COLS);
  const col = id % COLS;

  return WAKE.map((loss, i) => ({ row: row + dr * (i + 1), col: col + dc * (i + 1), loss }))
    .filter((spot) => spot.row >= 0 && spot.row < ROWS && spot.col >= 0 && spot.col < COLS)
    .map(({ row, col, loss }) => ({ id: row * COLS + col, loss }));
};

/** Cuánto viento le quitan a cada casilla las estelas que hay. */
export const shadeOf = (turbines: Turbine[], wind: Wind) => {
  const shade: number[] = Array(COLS * ROWS).fill(0);

  turbines.forEach(({ cell }) => wakeOf(cell, wind).forEach(({ id, loss }) => (shade[id] += loss)));

  return shade;
};

/** Lo que produce cada aerogenerador, en el mismo orden. */
export const powersOf = (cells: Cell[], turbines: Turbine[], wind: Wind) => {
  const shade = shadeOf(turbines, wind);

  return turbines.map(({ cell, big }) => Math.max(0, cells[cell].wind + (big ? BIG : 0) - shade[cell]));
};

export const totalOf = (cells: Cell[], turbines: Turbine[], wind: Wind) =>
  powersOf(cells, turbines, wind).reduce((sum, power) => sum + power, 0);

export const isFree = (cells: Cell[], turbines: Turbine[], id: number) =>
  !cells[id].block && !turbines.some(({ cell }) => cell === id);

/** Qué pasaría al instalar ahí. */
export const forecast = (cells: Cell[], turbines: Turbine[], wind: Wind, cell: number, big: boolean): Forecast => {
  const before = powersOf(cells, turbines, wind);
  const after = powersOf(cells, [...turbines, { cell, big }], wind);
  const power = after[turbines.length];
  const victims = before.map((was, i) => ({ number: i + 1, loss: was - after[i] })).filter(({ loss }) => loss > 0);

  return {
    cell,
    power,
    loss: cells[cell].wind + (big ? BIG : 0) - power,
    victims,
    gain: power - victims.reduce((sum, { loss }) => sum + loss, 0)
  };
};

/** Lo más que puede sumar el siguiente aerogenerador. */
export const bestGain = (cells: Cell[], turbines: Turbine[], wind: Wind, big: boolean) =>
  Math.max(
    ...cells
      .filter(({ id }) => isFree(cells, turbines, id))
      .map(({ id }) => forecast(cells, turbines, wind, id, big).gain)
  );

/**
 * La mayor energía que se encuentra con `count` aerogeneradores medianos (búsqueda en haz). Es la meta del sector: se
 * alcanza ubicando muy bien, o con ayuda de las torres grandes.
 */
export const reachable = (cells: Cell[], wind: Wind, count: number, width = 40) => {
  let beam: { turbines: Turbine[]; total: number }[] = [{ turbines: [], total: 0 }];

  for (let k = 0; k < count; k++) {
    const next = new Map<string, { turbines: Turbine[]; total: number }>();

    beam.forEach(({ turbines }) =>
      cells.forEach(({ id }) => {
        if (!isFree(cells, turbines, id)) return;

        const grown = [...turbines, { cell: id, big: false }];
        const key = grown
          .map(({ cell }) => cell)
          .sort((a, b) => a - b)
          .join();

        if (!next.has(key)) next.set(key, { turbines: grown, total: totalOf(cells, grown, wind) });
      })
    );

    beam = [...next.values()].sort((a, b) => b.total - a.total).slice(0, width);
  }

  return beam[0].total;
};

/** Lo que saca quien solo mira el número más alto, sin pensar en las estelas. */
export const naive = (cells: Cell[], wind: Wind, count: number) => {
  const picks = cells
    .filter(({ block }) => !block)
    .sort((a, b) => b.wind - a.wind)
    .slice(0, count)
    .map(({ id }) => ({ cell: id, big: false }));

  return totalOf(cells, picks, wind);
};

/** Un terreno: dos corredores de buen viento a lo largo de su dirección, para que amontonar salga mal. */
const rawField = (wind: Wind, random: () => number): Cell[] => {
  const roll = (low: number, spread: number) => low + Math.floor(random() * spread);
  const lines = shuffle(
    Array.from({ length: wind === 'east' ? ROWS : COLS }, (_, i) => i),
    random
  );
  const [strong, good] = lines;
  const cells: Cell[] = Array.from({ length: COLS * ROWS }, (_, id) => {
    const row = Math.floor(id / COLS);
    const col = id % COLS;
    const line = wind === 'east' ? row : col;
    const value = line === strong ? roll(5, 2) : line === good ? roll(4, 2) : roll(2, 3);

    return { id, row, col, wind: value, block: null };
  });
  const along = (cell: Cell) => (wind === 'east' ? cell.row : cell.col) === strong;
  const mixed = shuffle(cells, random);
  // Uno de los obstáculos cae en el mejor corredor
  const spots = [mixed.find(along)!, ...mixed.filter((cell) => !along(cell)).slice(0, BLOCKS.length - 1)];

  shuffle(BLOCKS, random).forEach((block, i) => (cells[spots[i].id].block = block));

  // Un par de sitios sueltos con buen viento fuera de los corredores
  mixed
    .filter((cell) => !cells[cell.id].block && !along(cell))
    .slice(BLOCKS.length, BLOCKS.length + 2)
    .forEach((cell) => (cells[cell.id].wind = 5));

  return cells;
};

/** El terreno de un sector con su meta. Con varios aerogeneradores, elegir solo por el número no la alcanza. */
export const makeField = (wind: Wind, count: number, random = Math.random) => {
  let field = { cells: rawField(wind, random), goal: 0 };

  for (let i = 0; i < 12; i++) {
    const cells = i ? rawField(wind, random) : field.cells;
    const goal = reachable(cells, wind, count);

    field = { cells, goal };
    if (count < 3 || naive(cells, wind, count) < goal) break;
  }

  return field;
};

/** La casilla libre más cercana al centro: por ahí empieza el teclado. */
export const startCell = (cells: Cell[], turbines: Turbine[] = []) => {
  const far = ({ row, col }: Cell) => Math.abs(row - (ROWS - 1) / 2) + Math.abs(col - (COLS - 1) / 2);

  return cells.filter(({ id }) => isFree(cells, turbines, id)).sort((a, b) => far(a) - far(b))[0].id;
};

export const isStreak = (streak: number) => streak > 0 && streak % STREAK === 0;

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

export const rankOf = (firstTry: number, total: number, met: number, sectors: number): Rank => {
  const rate = firstTry / total / 2 + met / sectors / 2;

  return rate >= 0.9 ? 1 : rate >= 0.7 ? 2 : rate >= 0.4 ? 3 : 4;
};

export const startTurn = (
  question: WindQuestion,
  random = Math.random
): Pick<State, 'options' | 'crossed' | 'slip' | 'last'> => ({
  options: shuffle(question.answers, random).map(({ label, state }) => ({ text: label, ok: state === 'success' })),
  crossed: [],
  slip: null,
  last: null
});

export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/ ([.,;:?!])/g, '$1')
    .trim();
