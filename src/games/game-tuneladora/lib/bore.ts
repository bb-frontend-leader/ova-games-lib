// Reglas de la excavación: la geología de cada tramo, los movimientos posibles y los puntos
import type { Ground, Move, Point, Radar, Rank, Stretch, TunnelOption, TunnelQuestion, Way } from '../types/types';

/** Niveles de profundidad (el 0 es el más alto) y anillos que se excavan con cada acierto. */
export const ROWS = 5;
export const STEPS = 4;
export const MIDDLE = 2;
/** Metros que avanza cada anillo. */
export const RING = 10;
/** Anillos que alcanza a ver el radar por delante de la máquina. */
export const RADAR: Record<Radar, number> = { full: STEPS, short: 2 };
export const MOVES: Move[] = [-1, 0, 1];

export const VIEW = { width: 480, height: 360 };
export const CELL = { width: 80, height: 54 };
/** Centro de la columna 0 (donde empieza el tramo) y del nivel 0. */
export const LEFT = 72;
export const TOP = 100;
/** Donde termina la montaña y empieza el cielo. */
export const SURFACE = 64;

export const SCORE = { first: 20, retry: 10, streak: 10, clean: 20, one: 5, sample: 10 };
export const STREAK = 3;
/** Parte de los tramos que esconden un callejón sin salida. */
const TRICKY = 0.75;
export const LETTERS = ['a', 'b', 'c', 'd', 'e', 'f'];

type Random = () => number;

/** `col` cuenta los anillos desde la boca del túnel (0). */
export const spot = (col: number, row: number): Point => ({ x: LEFT + col * CELL.width, y: TOP + row * CELL.height });

export const shuffle = <T>(list: T[], random: Random = Math.random) => {
  const out = [...list];

  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));

    [out[i], out[j]] = [out[j], out[i]];
  }

  return out;
};

const pick = <T>(list: T[], random: Random) => list[Math.floor(random() * list.length)];

export const isHazard = (ground: Ground) => ground === 'rock' || ground === 'water';

/** Nivel en el que está la máquina. */
export const rowOf = (stretch: Stretch, route: number[]) => (route.length ? route[route.length - 1] : stretch.start);

/** Lo que hay en el anillo `step` (desde 0) y el nivel `row`. */
export const groundAt = (stretch: Stretch, step: number, row: number) => stretch.cells[step][row];

/** Si el anillo siguiente se puede excavar hacia ese lado. */
export const wayOf = (stretch: Stretch, route: number[], move: Move): Way => {
  if (route.length >= STEPS) return 'end';

  const row = rowOf(stretch, route) + move;

  if (row < 0 || row >= ROWS) return 'edge';

  // En el último tramo no se permite alejarse tanto que ya no se alcance la salida
  if (stretch.exit !== null && Math.abs(stretch.exit - row) > STEPS - route.length - 1) return 'exit';

  return 'open';
};

/** El radar alcanza el anillo `step` (desde 0). */
export const seen = (route: number[], radar: Radar, step: number) => step < route.length + RADAR[radar];

const around = (row: number) => MOVES.map((move) => row + move).filter((next) => next >= 0 && next < ROWS);

/**
 * Para cada anillo y nivel: se llega sin golpes desde la salida del tramo (`from`) y desde ahí se puede terminar sin
 * golpes (`on`).
 */
export const survey = (stretch: Stretch) => {
  const free = (step: number, row: number) => !isHazard(stretch.cells[step][row]);
  const rows = Array.from({ length: ROWS }, (_, row) => row);
  const from: boolean[][] = [];
  const on: boolean[][] = [];

  for (let step = 0; step < STEPS; step++) {
    const before = step ? rows.filter((row) => from[step - 1][row]) : [stretch.start];

    from.push(rows.map((row) => free(step, row) && before.some((prev) => Math.abs(prev - row) <= 1)));
  }

  for (let step = STEPS - 1; step >= 0; step--) {
    on[step] = rows.map(
      (row) =>
        free(step, row) &&
        (step === STEPS - 1
          ? stretch.exit === null || row === stretch.exit
          : around(row).some((next) => on[step + 1][next]))
    );
  }

  return { from, on };
};

/** Hay un camino sin golpes (y que llega a la salida, si la hay). */
export const solvable = (stretch: Stretch) => {
  const { on } = survey(stretch);

  return around(stretch.start).some((row) => on[0][row]);
};

export const samplesIn = (stretch: Stretch) => stretch.cells.flat().filter((ground) => ground === 'sample').length;

/** Cuántos estorbos lleva una columna: casi siempre tres de los cinco niveles. */
const hazards = (chance: number) => (chance < 0.2 ? 2 : chance < 0.75 ? 3 : 4);

/** Probabilidad de que le salga limpio a quien solo mira el anillo siguiente. */
export const luck = (stretch: Stretch, route: number[] = []): number => {
  const step = route.length;

  if (step >= STEPS) return 1;

  const free = MOVES.filter((move) => wayOf(stretch, route, move) === 'open')
    .map((move) => rowOf(stretch, route) + move)
    .filter((row) => !isHazard(stretch.cells[step][row]));
  const sampled = free.filter((row) => stretch.cells[step][row] === 'sample');
  const next = sampled.length ? sampled : free;

  return next.length ? next.reduce((sum, row) => sum + luck(stretch, [...route, row]), 0) / next.length : 0;
};

/** Un borrador de tramo: primero un camino limpio y luego los estorbos y las muestras alrededor de él. */
const draft = (start: number, last: boolean, random: Random): Stretch | null => {
  const rows = Array.from({ length: ROWS }, (_, row) => row);
  // La salida queda a lo sumo dos niveles más arriba o más abajo
  const exit = last
    ? pick(
        rows.filter((row) => row !== start && Math.abs(row - start) <= 2),
        random
      )
    : null;
  const path: number[] = [];

  for (let step = 0; step < STEPS; step++) {
    const options = around(path[step - 1] ?? start).filter(
      (row) => exit === null || Math.abs(exit - row) <= STEPS - step - 1
    );

    path.push(pick(options, random));
  }

  if (path.every((row) => row === start)) return null;

  const cells = path.map((clear) => {
    const column: Ground[] = rows.map(() => 'soil');

    shuffle(
      rows.filter((row) => row !== clear),
      random
    )
      .slice(0, hazards(random()))
      .forEach((row) => (column[row] = random() < 0.6 ? 'rock' : 'water'));

    return column;
  });

  // Seguir derecho no puede bastar
  if (!cells.some((column) => isHazard(column[start]))) return null;

  const stretch: Stretch = { start, cells, exit };
  const { from, on } = survey(stretch);
  const places = cells.flatMap((_, step) =>
    rows.filter((row) => from[step][row] && !(exit !== null && step === STEPS - 1)).map((row) => ({ step, row }))
  );
  // Una muestra que se puede recoger sin golpes y, a veces, otra que tienta hacia un callejón sin salida
  const safe = places.filter(({ step, row }) => on[step][row] && row !== start);
  const bait = places.filter(({ step, row }) => !on[step][row]);

  if (!safe.length) return null;

  const first = pick(safe, random);

  cells[first.step][first.row] = 'sample';

  if (random() < 0.6) {
    const others = (bait.length ? bait : places).filter(({ step }) => step !== first.step);

    if (others.length) {
      const second = pick(others, random);

      cells[second.step][second.row] = 'sample';
    }
  }

  return stretch;
};

/**
 * Un tramo nuevo desde el nivel `start`. Siempre hay al menos un camino sin golpes con al menos una muestra, y seguir
 * derecho toca algo. En el último, el camino llega a la salida. La mayoría de las veces mirar solo el anillo siguiente
 * lleva a un callejón sin salida: hay que leer el radar.
 */
export const makeStretch = (start: number, last = false, random: Random = Math.random): Stretch => {
  const tricky = random() < TRICKY;

  for (let i = 0; i < 500; i++) {
    const stretch = draft(start, last, random);

    if (stretch && solvable(stretch) && (!tricky || luck(stretch) <= 0.5)) return stretch;
  }

  // No debería llegar aquí: un tramo despejado
  return {
    start,
    cells: Array.from({ length: STEPS }, () => Array.from({ length: ROWS }, (): Ground => 'soil')),
    exit: last ? start : null
  };
};

/** Cuántas veces el recorrido tocó cada cosa. */
export const tally = (stretch: Stretch, route: number[]) => {
  const count = { soil: 0, rock: 0, water: 0, sample: 0 };

  route.forEach((row, step) => count[stretch.cells[step][row]]++);

  return count;
};

/** Puntos de un tramo según los golpes. */
export const prizeFor = (hits: number) => (hits === 0 ? SCORE.clean : hits === 1 ? SCORE.one : 0);

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

export const isStreak = (streak: number) => streak > 0 && streak % STREAK === 0;

export const rankOf = (firstTry: number, clean: number, total: number): Rank => {
  const mark = (firstTry + clean) / (2 * Math.max(1, total));

  return mark >= 0.85 ? 1 : mark >= 0.65 ? 2 : mark >= 0.4 ? 3 : 4;
};

export const startTurn = (question: TunnelQuestion) => ({
  options: shuffle(question.answers).map(
    (answer): TunnelOption => ({
      text: answer.label,
      ok: answer.state === 'success'
    })
  ),
  crossed: [] as number[],
  slip: null as number | null,
  last: null
});

export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
