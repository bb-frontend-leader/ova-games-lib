// Las reglas: cómo se arman las misiones, qué hace el robot con un programa y cuántos puntos vale

import type {
  Cell,
  Heading,
  Mission,
  Move,
  Rank,
  RobotOption,
  RobotQuestion,
  Run,
  Step,
  Theme,
  Turn
} from '../types/types';

export const COLS = 6;
export const ROWS = 5;
/** Lado de una casilla en el dibujo. */
export const TILE = 100;

export const SCORE = { first: 20, retry: 10, streak: 10, run: [30, 15], late: 5 };
/** Cada cuántos aciertos a la primera seguidos hay puntos de más. */
export const STREAK = 3;
export const LETTERS = ['a', 'b', 'c', 'd', 'e', 'f'];
export const THEMES: Theme[] = ['coffee', 'flowers', 'library', 'hospital', 'lab'];
/** Pasos que caben en un programa. */
export const MAX_STEPS = 12;
/** Ejecuciones fallidas antes de que se pueda pedir una pista. */
export const HINT_AFTER = 2;
/** Pasos que fija cada pista. */
const HINT_STEPS = 2;

const PER_MISSION = 3;
/** Obstáculos de cada tablero. */
const WALLS = 6;

export const AHEAD: Cell[] = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 }
];

type Random = () => number;

export const turned = (heading: Heading, turn: Turn) => ((heading + turn + 4) % 4) as Heading;

export const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;

/** El centro de una casilla en el dibujo. */
export const center = ({ x, y }: Cell) => ({ x: x * TILE + TILE / 2, y: y * TILE + TILE / 2 });

const inside = ({ x, y }: Cell) => x >= 0 && x < COLS && y >= 0 && y < ROWS;

/** Reparte las preguntas en misiones de dos o tres. */
export const groupsOf = (total: number) => {
  const count = Math.max(1, Math.ceil(total / PER_MISSION));
  const base = Math.floor(total / count);

  return Array.from({ length: count }, (_, i) => base + (i < total % count ? 1 : 0));
};

export const shuffle = <T>(list: T[], random: Random = Math.random) => {
  const out = [...list];

  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));

    [out[i], out[j]] = [out[j], out[i]];
  }

  return out;
};

const pick = <T>(list: T[], random: Random) => list[Math.floor(random() * list.length)];

/** Hace que el robot cumpla las instrucciones, una por una, hasta terminar o chocar. */
export const walk = (board: Pick<Mission, 'start' | 'heading' | 'goal' | 'walls'>, moves: Move[]): Run => {
  let at = board.start;
  let heading = board.heading;
  let angle = heading * 90;
  const frames: Run['frames'] = [];
  const path = [at];

  for (let step = 0; step < moves.length; step++) {
    const move = moves[step];

    if (move.kind === 'turn') {
      heading = turned(heading, move.turn);
      angle += move.turn * 90;
      frames.push({ ...at, step, angle, kind: 'turn' });
      continue;
    }

    for (let i = 0; i < move.cells; i++) {
      const next = { x: at.x + AHEAD[heading].x, y: at.y + AHEAD[heading].y };
      const out = !inside(next);

      if (out || board.walls.some((wall) => same(wall, next))) {
        frames.push({ ...next, step, angle, kind: 'bump' });

        return { end: out ? 'edge' : 'wall', at: step, frames, path };
      }

      at = next;
      path.push(at);
      frames.push({ ...at, step, angle, kind: 'move' });
    }
  }

  return { end: same(at, board.goal) ? 'goal' : 'short', at: moves.length - 1, frames, path };
};

/** El programa puesto, en instrucciones. */
export const movesOf = (mission: Mission, program: Step[]): Move[] =>
  program.map((step) =>
    step.kind === 'turn' ? { kind: 'turn', turn: step.turn } : { kind: 'move', cells: mission.blocks[step.block] }
  );

/** Todos los órdenes posibles de una lista. */
const orders = <T>(list: T[]): T[][] =>
  list.length < 2 ? [list] : list.flatMap((head, i) => orders(list.filter((_, j) => j !== i)).map((t) => [head, ...t]));

/** Un recorrido al azar de `count` tramos que no se sale del tablero ni se cruza. */
const route = (count: number, random: Random) => {
  const lengths = shuffle([1, 2, 3], random).slice(0, count);
  const solution: Move[] = [];

  lengths.forEach((cells, i) => {
    // Entre tramos siempre se gira; al salir, a veces (con un solo tramo, siempre: si no, no habría qué programar)
    if (i || count === 1 || random() < 0.35) solution.push({ kind: 'turn', turn: pick<Turn>([1, -1], random) });

    solution.push({ kind: 'move', cells });
  });

  const start = { x: Math.floor(random() * COLS), y: Math.floor(random() * ROWS) };
  const heading = Math.floor(random() * 4) as Heading;
  const run = walk({ start, heading, goal: start, walls: [] }, solution);
  const { path } = run;
  const goal = path[path.length - 1];
  const crosses = path.some((cell, i) => path.findIndex((other) => same(cell, other)) !== i);

  if (run.end === 'edge' || crosses || Math.abs(goal.x - start.x) + Math.abs(goal.y - start.y) < 2) return null;

  return { start, heading, goal, solution, path, lengths };
};

/** Obstáculos fuera del recorrido: primero donde cierran los atajos de cambiar el orden, luego al azar. */
const wallsFor = (plan: NonNullable<ReturnType<typeof route>>, random: Random) => {
  const walls: Cell[] = [];
  const free = (cell: Cell) => !plan.path.some((c) => same(c, cell)) && !walls.some((c) => same(c, cell));
  const moveAt = plan.solution.flatMap((move, i) => (move.kind === 'move' ? [i] : []));

  orders(plan.lengths).forEach((order) => {
    const other = plan.solution.map((move, i) =>
      move.kind === 'move' ? { kind: 'move' as const, cells: order[moveAt.indexOf(i)] } : move
    );
    const run = walk({ ...plan, walls }, other);

    if (run.end === 'goal') {
      const spots = run.path.filter(free);

      if (spots.length) walls.push(pick(spots, random));
    }
  });

  const all = Array.from({ length: COLS * ROWS }, (_, i) => ({ x: i % COLS, y: Math.floor(i / COLS) }));

  shuffle(all.filter(free), random)
    .slice(0, Math.max(0, WALLS - walls.length))
    .forEach((cell) => walls.push(cell));

  return walls;
};

/** Los bloques en el orden en que se ganan: si se puede, distinto del que resuelve. */
const mixed = (lengths: number[], random: Random) => {
  const options = orders(lengths).filter((order) => order.some((cells, i) => cells !== lengths[i]));

  return options.length ? pick(options, random) : [...lengths];
};

const buildMission = (theme: Theme, count: number, random: Random): Mission => {
  let plan = route(count, random);

  // Casi siempre sale en pocos intentos: el tope es solo para no quedarse dando vueltas
  for (let i = 0; !plan && i < 2000; i++) plan = route(count, random);

  const found = plan as NonNullable<typeof plan>;

  return {
    theme,
    start: found.start,
    heading: found.heading,
    goal: found.goal,
    walls: wallsFor(found, random),
    blocks: mixed(found.lengths, random),
    solution: found.solution
  };
};

export const buildMissions = (total: number, random: Random = Math.random) => {
  const first = Math.floor(random() * THEMES.length);

  return groupsOf(total).map((count, i) => buildMission(THEMES[(first + i) % THEMES.length], count, random));
};

/** En qué misión va una pregunta y qué lugar ocupa dentro de ella. */
export const placeOf = (missions: Mission[], at: number) => {
  let index = 0;
  let slot = at;

  while (index < missions.length - 1 && slot >= missions[index].blocks.length) {
    slot -= missions[index].blocks.length;
    index++;
  }

  return { index, slot };
};

/** Bloques ganados que el programa todavía no usa. */
export const unused = (mission: Mission, program: Step[]) =>
  mission.blocks.flatMap((_, block) =>
    program.some((step) => step.kind === 'move' && step.block === block) ? [] : [block]
  );

/** Pasos que quedan fijos tras pedir otra pista. */
export const nextLock = (mission: Mission, locked: number) => Math.min(mission.solution.length, locked + HINT_STEPS);

/** El comienzo del programa que funciona, con los bloques ganados que le corresponden. */
export const hintProgram = (mission: Mission, locked: number, from: number): Step[] => {
  const taken: number[] = [];

  return mission.solution.slice(0, locked).map((move, i) => {
    if (move.kind === 'turn') return { key: from + i, kind: 'turn', turn: move.turn };

    const block = mission.blocks.findIndex((cells, b) => cells === move.cells && !taken.includes(b));

    taken.push(block);

    return { key: from + i, kind: 'move', block };
  });
};

export const isStreak = (streak: number) => streak > 0 && streak % STREAK === 0;

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

/** Lo que vale cumplir la misión según la ejecución en que salió; con pista vale lo mínimo. */
export const prizeFor = (tried: number, hinted: boolean) =>
  hinted ? SCORE.late : (SCORE.run[tried - 1] ?? SCORE.late);

export const rankOf = (firstTry: number, clean: number, total: number, missions: number): Rank => {
  const knew = firstTry / Math.max(1, total);
  const skill = clean / Math.max(1, missions);

  if (knew >= 0.8 && skill >= 0.8) return 1;

  const mean = (knew + skill) / 2;

  if (mean >= 0.65) return 2;

  return mean >= 0.4 ? 3 : 4;
};

/** Texto sin etiquetas, para los anuncios. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const startTurn = (
  question: RobotQuestion
): { options: RobotOption[]; crossed: number[]; slip: null; last: null } => ({
  options: shuffle(question.answers.map(({ label, state }) => ({ text: label, ok: state === 'success' }))),
  crossed: [],
  slip: null,
  last: null
});
