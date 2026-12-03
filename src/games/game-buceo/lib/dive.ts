import type { DiveQuestion, Move, Outcome, Rank, Safety, Sighting, Species, State, Water, Way } from '../types/types';

export const LETTERS = ['a', 'b', 'c', 'd', 'e', 'f'];

/** Metros de cada nivel; el 0 es el bote. */
export const DEPTHS = [0, 5, 10, 15, 22, 30];
export const BOTTOM = DEPTHS.length - 1;

/** Aire (bar) con el que empieza la inmersión. */
export const TANK = { full: 200, short: 150 } as const;
/** Lo que marca el manómetro lleno. */
export const GAUGE = 200;
/** Volver al bote con esto o más es bucear bien. */
export const RESERVE = 50;

/** Lo mínimo y lo máximo que puede costar bajar a cada nivel (de 5 en 5). */
export const DOWN: [number, number][] = [
  [0, 0],
  [15, 20],
  [15, 25],
  [20, 35],
  [25, 45],
  [30, 55]
];
/** Lo que cuesta volver al bote desde cada nivel, con su parada de seguridad: siempre es lo mismo. */
export const UP = [0, 10, 20, 30, 45, 60];
const STEP = 5;

/** Dos especies en cada nivel. */
export const SPECIES: Species[][] = [
  [],
  ['sergeant', 'star'],
  ['turtle', 'conch'],
  ['parrot', 'angel'],
  ['ray', 'moray'],
  ['shark', 'grouper']
];
export const ALBUM = SPECIES.flat();

export const SCORE = {
  first: 20,
  retry: 10,
  streak: 10,
  /** Lo que vale una foto según el nivel. */
  level: [0, 10, 15, 25, 40, 70],
  fresh: 10,
  reserve: 20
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

/** Lo que puede costar bajar a ese nivel, de menor a mayor. */
export const costs = (level: number) => {
  const [low, high] = DOWN[level];

  return Array.from({ length: (high - low) / STEP + 1 }, (_, i) => low + i * STEP);
};

export const spend = (level: number, random = Math.random) => {
  const all = costs(level);

  return all[Math.floor(random() * all.length)];
};

export const waterOf = (level: number, cost: number): Water =>
  cost === DOWN[level][0] ? 'calm' : cost === DOWN[level][1] ? 'current' : 'normal';

/** Cuántas de las bajadas posibles desde aquí dejarían menos de `margin` bar de sobra para volver. */
const shortfall = (depth: number, air: number, margin: number) => {
  const all = costs(depth + 1);

  return all.filter((cost) => air - cost - UP[depth + 1] < margin).length / all.length;
};

export const wayOf = (depth: number, air: number, move: Move): Way => {
  if (move === 'up') return depth === 0 ? 'top' : 'open';
  if (depth === BOTTOM) return 'bottom';

  return shortfall(depth, air, 0) === 1 ? 'air' : 'open';
};

/** El riesgo de la siguiente bajada: no alcanzar a volver, o volver sin la reserva. Solo si hay nivel siguiente. */
export const riskOf = (depth: number, air: number): { safety: Safety; risk: number } => {
  const risk = shortfall(depth, air, 0);
  const lost = shortfall(depth, air, RESERVE);

  return {
    safety: risk > 0 ? 'risk' : lost === 0 ? 'safe' : lost === 1 ? 'low' : 'doubt',
    risk: Math.round(risk * 100)
  };
};

/** No queda aire para volver: la pareja de buceo ayuda a subir. */
export const isStranded = (depth: number, air: number) => air < UP[depth];

/** La especie que aparece en un nivel: primero las que faltan en la bitácora. */
export const pickSpecies = (level: number, album: Species[], random = Math.random) => {
  const here = SPECIES[level];
  const fresh = here.filter((species) => !album.includes(species));
  const pool = fresh.length ? fresh : here;

  return pool[Math.floor(random() * pool.length)];
};

/** Lo que queda de una inmersión al llegar arriba. */
export const surface = (depth: number, air: number, seen: Sighting[], album: Species[], rescue: boolean) => {
  const left = rescue ? 0 : air - UP[depth];
  const outcome: Outcome = rescue ? 'rescue' : left >= RESERVE ? 'safe' : 'low';
  const kept = rescue ? [] : seen;
  const fresh = kept.map(({ species }) => species).filter((species) => !album.includes(species));
  const photos = kept.reduce((sum, { level }) => sum + SCORE.level[level], 0);
  const bonus = fresh.length * SCORE.fresh + (outcome === 'safe' ? SCORE.reserve : 0);

  return { depth, outcome, air: left, seen, fresh, photos, bonus };
};

export const isStreak = (streak: number) => streak > 0 && streak % STREAK === 0;

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

export const rankOf = (firstTry: number, safe: number, total: number): Rank => {
  const rate = (firstTry + safe) / (total * 2);

  return rate >= 0.9 ? 1 : rate >= 0.7 ? 2 : rate >= 0.4 ? 3 : 4;
};

export const startTurn = (
  question: DiveQuestion,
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
