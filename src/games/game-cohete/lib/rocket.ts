/* Las reglas del cohete: lo que aporta cada pieza, el equilibrio entre empuje y peso y hasta dónde llega */
import type { Balance, CoheteOption, CoheteQuestion, Destination, Kind, Part, Rank, Stats, Zone } from '../types/types';

export const LETTERS = ['A', 'B', 'C', 'D'];

export const SCORE = { first: 20, retry: 10, streak: 10 };

/** Puntos por lo más lejos que se llega (solo se suma la mejora entre un lanzamiento y otro). */
export const DESTINATION_POINTS: Record<Destination, number> = { 0: 0, 1: 10, 2: 30, 3: 60, 4: 90, 5: 130 };

export const LAUNCHES = 3;

/** Empuje, en veces el peso, con el que se despega con fuerza. */
export const IDEAL = 1.3;
/** Con los tanques llenos, desde aquí sobra empuje. */
const SPARE = 1.8;
/** Toneladas que cambia cada botón de la carga. */
export const FUEL_STEP = 10;

/** Lo que ya viene montado: la cápsula, un motor y un tanque. */
export const BASE: Stats = { thrust: 120, capacity: 60, dry: 20 };

/** El regalo por tres respuestas seguidas a la primera. */
export const BOOSTER: Stats = { thrust: 80, capacity: 40, dry: 2 };

/** Qué parte del recorrido del mejor cohete posible hay que lograr para llegar a cada destino. */
const REACH: [Destination, number][] = [
  [5, 0.96],
  [4, 0.86],
  [3, 0.7],
  [2, 0.45],
  [1, 0.2]
];

/**
 * Lo que aporta una pieza. Con más preguntas hay más piezas y cada una aporta menos, para que el cohete terminado sea
 * parecido. La reparada rinde menos y pesa más.
 */
export const specOf = (kind: Kind, fine: boolean, total: number): Stats => {
  const size = 10 / Math.max(1, total);
  const gives = fine ? 1 : 0.6;
  const heavy = fine ? 1 : 1.5;
  const whole = (value: number) => Math.max(1, Math.round(value));

  return kind === 'engine'
    ? { thrust: whole(70 * size * gives), capacity: 0, dry: whole(2 * size * heavy) }
    : { thrust: 0, capacity: whole(60 * size * gives), dry: whole(3 * size * heavy) };
};

export const statsOf = (parts: Part[], booster: boolean, total: number): Stats =>
  [...parts.map(({ kind, fine }) => specOf(kind, fine, total)), ...(booster ? [BOOSTER] : [])].reduce(
    (sum, spec) => ({
      thrust: sum.thrust + spec.thrust,
      capacity: sum.capacity + spec.capacity,
      dry: sum.dry + spec.dry
    }),
    BASE
  );

/** Cuántas veces su peso empujan los motores. */
export const ratioOf = ({ thrust, dry }: Stats, fuel: number) => thrust / (dry + fuel);

/** Con dos decimales y sin redondear hacia arriba: «1,29» nunca se muestra como «1,30». */
export const shownRatio = (ratio: number) => Math.floor(ratio * 100 + 1e-7) / 100;

/** Siempre con las dos cifras: «1,30», «1,29». */
export const ratioText = (ratio: number, locale: string) =>
  shownRatio(ratio).toLocaleString(locale, { minimumFractionDigits: 2 });

export const zoneOf = (ratio: number): Zone => (ratio <= 1 ? 'none' : ratio < IDEAL - 1e-9 ? 'lazy' : 'ideal');

export const balanceOf = (stats: Stats): Balance => {
  const full = ratioOf(stats, stats.capacity);

  return full < IDEAL - 1e-9 ? 'short' : full > SPARE ? 'spare' : 'even';
};

/** La carga que más lejos lleva a este cohete: toda la que cabe sin bajar del empuje ideal. */
export const idealFuel = (stats: Stats) =>
  Math.max(0, Math.min(stats.capacity, Math.floor(stats.thrust / IDEAL - stats.dry + 1e-9)));

/**
 * El recorrido: crece con la proporción de combustible frente al peso vacío (la idea de la ecuación del cohete) y se
 * castiga si el empuje apenas supera al peso, porque se quema combustible casi sin subir. Es un modelo simplificado.
 */
export const reachOf = (stats: Stats, fuel: number) => {
  const ratio = ratioOf(stats, fuel);

  if (ratio <= 1) return 0;

  const effort = ratio >= IDEAL - 1e-9 ? 1 : 0.2 + (0.8 * (ratio - 1)) / (IDEAL - 1);

  return Math.log(1 + fuel / stats.dry) * effort;
};

/** El mejor recorrido posible jugando perfecto: todas las piezas nuevas (y los propulsores, si hay racha). */
export const bestReach = (total: number) => {
  let best = 0;

  for (let tanks = 0; tanks <= total; tanks++) {
    const parts: Part[] = Array.from({ length: total }, (_, i) => ({
      kind: i < tanks ? 'tank' : 'engine',
      fine: true
    }));
    const stats = statsOf(parts, isStreak(Math.min(total, 3)), total);

    best = Math.max(best, reachOf(stats, idealFuel(stats)));
  }

  return best;
};

export const destinationOf = (stats: Stats, fuel: number, best: number): Destination => {
  const part = best ? reachOf(stats, fuel) / best : 0;

  return REACH.find(([, least]) => part >= least)?.[0] ?? 0;
};

/** Tres respuestas seguidas a la primera. */
export const isStreak = (run: number) => run > 0 && run % 3 === 0;

/** Hasta dónde llega este cohete con su mejor carga. */
export const furthestOf = (stats: Stats, best: number) => {
  let far: Destination = 0;

  for (let fuel = 1; fuel <= stats.capacity; fuel++) {
    const to = destinationOf(stats, fuel, best);

    if (to > far) far = to;
  }

  return far;
};

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

export const rankOf = (firstTry: number, total: number, destination: Destination): Rank => {
  const knew = total ? firstTry / total : 0;

  if (destination === 5 && knew >= 0.8) return 1;
  if (destination >= 4 || (destination === 3 && knew >= 0.5)) return 2;

  return destination >= 2 ? 3 : 4;
};

export const shuffle = <T>(list: T[]): T[] => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Lo que empieza de cero con cada pregunta. */
export const startTurn = ({ answers }: CoheteQuestion) => ({
  options: shuffle(answers.map(({ label, state }): CoheteOption => ({ text: label, ok: state === 'success' }))),
  crossed: [] as number[],
  slip: null,
  placed: null,
  last: null
});
