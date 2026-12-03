import type {
  Battle,
  Defense,
  Enemy,
  Frame,
  GuardOption,
  GuardQuestion,
  Intruder,
  Kind,
  Point,
  Rank,
  Snapshot
} from '../types/types';

export const LETTERS = 'abcdef';
export const COLS = 7;
export const ROWS = 5;
/** Oleadas (y defensas) por red. */
export const PER_NETWORK = 5;
export const HEALTH = 10;
/** Con esta protección o más, la red termina protegida. */
export const SAFE = 7;
export const KINDS: Kind[] = ['firewall', 'antivirus', 'filter'];

/** Todas las defensas alcanzan las casillas que tocan (en cuadro). */
export const REACH = 1;
/** Daño de un disparo, el de más de las reforzadas y cuánto se multiplica contra su especialidad. */
export const POWER = 2;
export const EXTRA = 1;
export const BOOST = 3;

/** La especialidad de cada defensa: el intruso al que golpea mucho más fuerte. */
export const AGAINST: Record<Kind, Enemy> = { firewall: 'worm', antivirus: 'trojan', filter: 'bug' };

/** `gap`: pasos que tarda en entrar el siguiente. `cost`: protección que quita si llega al servidor. */
export const ENEMIES: Record<Enemy, { hp: number; cost: number; gap: number }> = {
  bug: { hp: 18, cost: 1, gap: 2 },
  worm: { hp: 7, cost: 1, gap: 1 },
  trojan: { hp: 40, cost: 2, gap: 3 }
};

const many = (count: number, enemy: Enemy) => Array<Enemy>(count).fill(enemy);

/** Las tres primeras traen un solo tipo (llegan en cualquier orden) y las dos últimas, mezclas más bravas. */
const SINGLES: Enemy[][] = [many(3, 'bug'), many(7, 'worm'), many(2, 'trojan')];
const MIXED: Enemy[][] = [
  [...many(6, 'worm'), ...many(3, 'bug')],
  ['trojan', ...many(5, 'worm'), 'bug', 'bug', 'trojan']
];

/** El recorrido de cada plano, por sus esquinas: de la entrada (internet) al servidor. */
const LAYOUTS: [number, number][][] = [
  [
    [0, 0],
    [0, 5],
    [2, 5],
    [2, 1],
    [4, 1],
    [4, 6]
  ],
  [
    [0, 0],
    [4, 0],
    [4, 2],
    [0, 2],
    [0, 4],
    [4, 4],
    [4, 6],
    [2, 6]
  ],
  [
    [4, 0],
    [0, 0],
    [0, 6],
    [4, 6],
    [4, 2],
    [2, 2],
    [2, 4]
  ]
];

export const LAYOUT_COUNT = LAYOUTS.length;

export const pointOf = (id: number): Point => ({ row: Math.floor(id / COLS), col: id % COLS });

/** Las casillas del camino, en orden. `flipped` lo refleja de arriba abajo. */
export const pathOf = (layout: number, flipped: boolean) => {
  const corners = LAYOUTS[layout % LAYOUT_COUNT];
  const cells: number[] = [];

  corners.forEach(([row, col], i) => {
    const [prevRow, prevCol] = corners[i - 1] ?? [row, col];
    const steps = Math.max(Math.abs(row - prevRow), Math.abs(col - prevCol));

    for (let step = i ? 1 : 0; step <= steps; step++) {
      const r = prevRow + Math.sign(row - prevRow) * step;
      const c = prevCol + Math.sign(col - prevCol) * step;

      cells.push((flipped ? ROWS - 1 - r : r) * COLS + c);
    }
  });

  return cells;
};

export const reaches = (from: number, to: number) => {
  const a = pointOf(from);
  const b = pointOf(to);

  return Math.max(Math.abs(a.row - b.row), Math.abs(a.col - b.col)) <= REACH;
};

/** Las casillas del camino que alcanza una defensa puesta en `cell` (sin contar el servidor, donde ya es tarde). */
export const coverOf = (path: number[], cell: number) => path.slice(0, -1).filter((to) => reaches(cell, to));

export const powerOf = ({ kind, strong }: Pick<Defense, 'kind' | 'strong'>, enemy: Enemy) =>
  (POWER + (strong ? EXTRA : 0)) * (AGAINST[kind] === enemy ? BOOST : 1);

export const isFree = (path: number[], defenses: Defense[], cell: number) =>
  !path.includes(cell) && !defenses.some((defense) => defense.cell === cell);

/** Cuántos de cada tipo trae una oleada, en el orden en que aparecen. */
export const countOf = (wave: Enemy[]) =>
  wave.reduce<{ enemy: Enemy; count: number }[]>((list, enemy) => {
    const found = list.find((item) => item.enemy === enemy);

    if (found) found.count++;
    else list.push({ enemy, count: 1 });

    return list;
  }, []);

/** En qué paso entra cada intruso. */
export const queueOf = (wave: Enemy[]): Intruder[] => {
  let spawn = 0;

  return wave.map((enemy) => {
    const intruder = { enemy, spawn };
    spawn += ENEMIES[enemy].gap;

    return intruder;
  });
};

/**
 * Una oleada completa, sin azar. En cada paso entran los que toquen, cada defensa dispara a un intruso (en el orden en
 * que se instalaron) y los que quedan avanzan una casilla.
 */
export const fight = (path: number[], defenses: Defense[], wave: Enemy[]): Battle => {
  const intruders = queueOf(wave);
  const units: Snapshot[] = intruders.map(({ enemy }) => {
    const { hp } = ENEMIES[enemy];

    return { stage: 'wait', at: 0, hp, left: hp };
  });
  const frames: Frame[] = [];
  const end = path.length - 1;
  const alive = () => units.some(({ stage }) => stage === 'wait' || stage === 'run');

  for (let step = 0; alive(); step++) {
    units.forEach((unit, i) => {
      if (unit.stage === 'wait' && intruders[i].spawn <= step) unit.stage = 'run';
      unit.hp = unit.left;
    });

    const shots: Frame['shots'] = [];

    defenses.forEach((defense, d) => {
      // Primero su especialidad y, entre iguales, el que vaya más adelante
      const [target] = units
        .map((unit, i) => ({ unit, i, mine: AGAINST[defense.kind] === intruders[i].enemy ? 1 : 0 }))
        .filter(({ unit }) => unit.stage === 'run' && unit.left > 0 && reaches(defense.cell, path[unit.at]))
        .sort((a, b) => b.mine - a.mine || b.unit.at - a.unit.at || a.i - b.i);

      if (!target) return;

      target.unit.left = Math.max(0, target.unit.left - powerOf(defense, intruders[target.i].enemy));
      shots.push({ defense: d, intruder: target.i });
    });

    frames.push({ intruders: units.map((unit) => ({ ...unit })), shots });

    for (const unit of units) {
      if (unit.stage !== 'run') continue;

      if (unit.left <= 0) unit.stage = 'stopped';
      else if (++unit.at >= end) unit.stage = 'in';
    }
  }

  // El último cuadro muestra cómo quedó todo
  frames.push({ intruders: units.map((unit) => ({ ...unit, hp: unit.left })), shots: [] });

  const passed = intruders.filter((_, i) => units[i].stage === 'in').map(({ enemy }) => enemy);

  return {
    frames,
    intruders,
    stopped: intruders.length - passed.length,
    passed,
    damage: passed.reduce((sum, enemy) => sum + ENEMIES[enemy].cost, 0)
  };
};

export const shuffle = <T>(list: T[], random: () => number = Math.random) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

/** Las oleadas de una red, en el orden en que van a llegar. */
export const wavesOf = (size: number, random: () => number = Math.random) =>
  [...shuffle(SINGLES, random), ...MIXED].slice(0, size);

export const networksFor = (total: number) => Math.ceil(total / PER_NETWORK);

/** Oleadas de una red: la última puede quedar corta. */
export const sizeOf = (network: number, total: number) => Math.min(PER_NETWORK, total - network * PER_NETWORK);

/** El plano de la red: se recorren en orden (desde uno cualquiera) y la segunda vuelta va reflejada. */
export const planOf = (network: number, first: number) => ({
  layout: (first + network) % LAYOUT_COUNT,
  flipped: Math.floor(network / LAYOUT_COUNT) % 2 === 1
});

/** La casilla libre más cercana al centro: allí empieza el teclado, sin revelar cuál es la mejor. */
export const startCell = (path: number[], defenses: Defense[]) => {
  const away = (cell: number) => {
    const { row, col } = pointOf(cell);

    return Math.abs(row - (ROWS - 1) / 2) + Math.abs(col - (COLS - 1) / 2);
  };

  return [...Array(COLS * ROWS).keys()]
    .filter((cell) => isFree(path, defenses, cell))
    .sort((a, b) => away(a) - away(b))[0];
};

export const SCORE = { first: 20, retry: 10, streak: 10, block: 3, clean: 15, safe: 40 };

/** Cada cuántos aciertos a la primera seguidos se repara el servidor, y cuánto. */
export const STREAK = 3;
export const REPAIR = 2;

export const isStreak = (streak: number) => streak > 0 && streak % STREAK === 0;

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

/** Pesan por igual acertar a la primera y haber defendido las redes. */
export const rankOf = (firstTry: number, total: number, safe: number, networks: number): Rank => {
  const rate = firstTry / total / 2 + safe / networks / 2;

  if (rate >= 0.9) return 1;
  if (rate >= 0.7) return 2;
  if (rate >= 0.4) return 3;

  return 4;
};

export const startTurn = (question: GuardQuestion) => ({
  options: shuffle<GuardOption>(question.answers.map(({ label, state }) => ({ text: label, ok: state === 'success' }))),
  crossed: [] as number[],
  slip: null,
  last: null
});

export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
