import type {
  ByRider,
  MoveId,
  RiderId,
  RivalId,
  Segment,
  State,
  Terrain,
  VueltaOption,
  VueltaQuestion
} from '../types/types';

const MAX_OPTIONS = 4;
export const MAX_ENERGY = 6;

export const LETTERS = ['A', 'B', 'C', 'D'];
export const RIVALS: RivalId[] = ['gacela', 'puma', 'flecha'];
export const RIDERS: RiderId[] = ['me', ...RIVALS];
export const MOVE_IDS: MoveId[] = ['follow', 'push', 'attack'];

/** Cuánto avanza cada jugada y cuánta energía cuesta en el plano. */
export const MOVES: Record<MoveId, { gain: number; cost: number }> = {
  follow: { gain: 2, cost: 0 },
  push: { gain: 3, cost: 2 },
  attack: { gain: 5, cost: 5 }
};

/** En la subida cuesta más y en la bajada menos. */
const EXTRA: Record<Terrain, number> = { climb: 1, flat: 0, descent: -1 };

export const costOf = (move: MoveId, terrain: Terrain) => (MOVES[move].cost ? MOVES[move].cost + EXTRA[terrain] : 0);

/** Puntos por puesto en cada premio. */
export const PRIZES = { mountain: [30, 15, 5, 0], finish: [60, 35, 20, 10] };

/** Energía por acertar: al primer intento, después y por tres aciertos seguidos. */
export const FUEL = { start: 2, first: 2, retry: 1, panela: 1, rival: 2, rivalPanela: 1 };

export const SCORE = { first: 20, retry: 10 };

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

/** La etapa: dos premios de montaña (uno si es corta), cada uno tras una subida y seguido de una bajada, y la meta. */
export const stageFor = (total: number): Segment[] => {
  const stage: Segment[] = Array.from({ length: total }, () => ({ terrain: 'flat', prize: null }));
  const shares = total >= 6 ? [0.4, 0.8] : total >= 3 ? [0.5] : [];
  const peaks = shares.map((share) => Math.round(total * share) - 1).filter((i) => i >= 0 && i < total - 1);

  peaks.forEach((peak) => {
    stage[peak] = { terrain: 'climb', prize: 'mountain' };
    if (peak > 0 && !stage[peak - 1].prize) stage[peak - 1].terrain = 'climb';
    if (peak + 1 < total - 1) stage[peak + 1].terrain = 'descent';
  });

  if (total) stage[total - 1] = { terrain: 'flat', prize: 'finish' };

  return stage;
};

/** Qué tanto se anima cada rival: la Gacela sube, el Puma tira en el plano y la Flecha se guarda para el final. */
export const STYLE: Record<RivalId, { climb: number; flat: number; peak: number; save: number }> = {
  gacela: { climb: 0.9, flat: 0.55, peak: 0.75, save: 0.6 },
  puma: { climb: 0.6, flat: 0.85, peak: 0.45, save: 0.75 },
  flecha: { climb: 0.5, flat: 0.65, peak: 0.35, save: 0.65 }
};

/** Lo que decide cada rival en un tramo. */
export const planFor = (rival: RivalId, stage: Segment[], at: number, energy: number, random = Math.random): MoveId => {
  const { terrain, prize } = stage[at];
  const style = STYLE[rival];
  const can = (move: MoveId) => costOf(move, terrain) <= energy;
  const wants = (move: MoveId, chance: number) => can(move) && random() < chance;
  const push = terrain === 'climb' ? style.climb : style.flat;

  if (prize === 'finish') return can('attack') ? 'attack' : can('push') ? 'push' : 'follow';
  if (prize && wants('attack', style.peak)) return 'attack';
  // Antes de un premio se guardan fuerzas, salvo que ya no quepa más
  if (!prize && stage[at + 1]?.prize && energy < MAX_ENERGY && random() < style.save) return 'follow';

  return wants('push', push) ? 'push' : 'follow';
};

/** Cada rival toma aire y decide qué hará en el tramo. */
export const planAll = (stage: Segment[], at: number, energy: ByRider<number>) => {
  const next = { ...energy };
  const plans = {} as Record<RivalId, MoveId>;

  RIVALS.forEach((rival) => {
    // Como quien juega, cada tres tramos reciben un poco más
    next[rival] = Math.min(MAX_ENERGY, next[rival] + FUEL.rival + (at % 3 === 2 ? FUEL.rivalPanela : 0));
    plans[rival] = planFor(rival, stage, at, next[rival]);
  });

  return { energy: next, plans };
};

/** El orden de la carrera. En un empate pasa primero quien hizo la jugada más fuerte, y luego quien juega. */
export const standings = (distance: ByRider<number>, moves: ByRider<MoveId>) =>
  [...RIDERS].sort(
    (a, b) =>
      distance[b] - distance[a] || MOVES[moves[b]].gain - MOVES[moves[a]].gain || RIDERS.indexOf(a) - RIDERS.indexOf(b)
  );

export const placeOf = (distance: ByRider<number>, moves: ByRider<MoveId>, rider: RiderId = 'me') =>
  standings(distance, moves).indexOf(rider) + 1;

/** Todos pedalean el tramo a la vez. */
export const ride = (state: State, stage: Segment[], move: MoveId) => {
  const { terrain, prize } = stage[state.at];
  const moves: ByRider<MoveId> = { ...state.plans, me: move };
  const distance = { ...state.distance };
  const energy = { ...state.energy };

  RIDERS.forEach((rider) => {
    distance[rider] += MOVES[moves[rider]].gain;
    energy[rider] -= costOf(moves[rider], terrain);
  });

  const place = placeOf(distance, moves);

  return {
    moves,
    distance,
    energy,
    leg: {
      move,
      from: placeOf(state.distance, state.moves),
      place,
      prize,
      points: prize ? PRIZES[prize][place - 1] : 0
    }
  };
};

/** Las respuestas de una pregunta, revueltas. Si sobran, se quedan fuera algunas equivocadas. */
const optionsOf = ({ answers }: VueltaQuestion): VueltaOption[] => {
  const right = answers.filter(({ state }) => state === 'success');
  const wrong = shuffle(answers.filter(({ state }) => state !== 'success'));

  return shuffle([...right, ...wrong].slice(0, MAX_OPTIONS)).map(({ label, state }) => ({
    text: label,
    ok: state === 'success'
  }));
};

/** Cómo empieza una pregunta. */
export const startTurn = (question: VueltaQuestion) => ({
  options: optionsOf(question),
  crossed: [] as number[],
  slip: null,
  gained: 0,
  panela: false,
  leg: null,
  last: null
});

/** La salida: todos juntos y los rivales ya pensando en el primer tramo. */
export const startRace = (stage: Segment[]) => {
  const { start } = FUEL;
  const energy: ByRider<number> = { me: start, gacela: start, puma: start, flecha: start };

  return {
    distance: { me: 0, gacela: 0, puma: 0, flecha: 0 } as ByRider<number>,
    moves: { me: 'follow', gacela: 'follow', puma: 'follow', flecha: 'follow' } as ByRider<MoveId>,
    ...planAll(stage, 0, energy)
  };
};

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);
