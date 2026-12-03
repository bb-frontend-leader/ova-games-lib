import type { Island, Journey, Leg, Rank, RiverOption, RiverQuestion, Side, Trip } from '../types/types';

export const LETTERS = 'abcdef';
export const ISLANDS = 3;
/** El brazo más hondo, en metros. */
export const DEEPEST = 4;
/** Cuántos brazos tapa el agua turbia cuando la pregunta no sale a la primera. */
export const MURKY = 2;
export const MAX_TUGS = 2;
export const STREAK = 3;

export const SCORE = { first: 20, retry: 10, streak: 10, box: 5, perfect: 10 };

/** El viaje baja por el río: sale de Honda y termina en Barranquilla. */
export const ORIGIN = 'Honda';
export const PORTS = [
  'La Dorada',
  'Puerto Boyacá',
  'Puerto Berrío',
  'Barrancabermeja',
  'Gamarra',
  'El Banco',
  'Mompox',
  'Magangué',
  'Plato',
  'Calamar',
  'Barranquilla'
];

/** El agua que necesita el barco: 1 m vacío y 1 m más por cada caja. */
export const draftOf = (load: number) => 1 + load;

/** Todas las maneras de rodear las islas. */
export const ROUTES: Side[][] = Array.from({ length: 2 ** ISLANDS }, (_, n) =>
  Array.from({ length: ISLANDS }, (_, i) => ((n >> (ISLANDS - 1 - i)) & 1) as Side)
);

/**
 * El recorrido completo, sin azar. En cada isla: si el brazo tiene menos agua de la que pide el barco, encalla (el
 * remolcador lo saca; sin él, se deja toda la carga) y no alcanza a cargar. Si pasa, sube la caja del muelle.
 */
export const sail = (islands: Island[], route: Side[], tugs: number): Trip => {
  let load = 0;
  let left = tugs;

  const legs = route.map((side, i): Leg => {
    const arm = islands[i][side];
    const draft = draftOf(load);
    const grounded = arm.depth < draft;
    const towed = grounded && left > 0;
    let lost = 0;

    if (towed) {
      left--;
    } else if (grounded) {
      lost = load;
      load = 0;
    }

    const loaded = !grounded && arm.cargo;

    if (loaded) load++;

    return { side, draft, grounded, towed, lost, loaded, load };
  });

  return { legs, delivered: load, grounded: legs.filter((leg) => leg.grounded).length, used: tugs - left };
};

/** La mayor carga que se puede entregar sin encallar y las rutas que la consiguen. */
export const bestOf = (islands: Island[]) => {
  let best = 0;
  let routes: Side[][] = [];

  ROUTES.forEach((route) => {
    const { delivered, grounded } = sail(islands, route, 0);

    if (grounded || delivered < best) return;
    if (delivered > best) routes = [];

    best = delivered;
    routes.push(route);
  });

  return { best, routes };
};

/** La ruta de quien sube cada caja que ve, sin hacer cuentas. */
const greedyOf = (islands: Island[]) => islands.map(([north]) => (north.cargo ? 0 : 1) as Side);

const random = (max: number) => Math.floor(Math.random() * max);

export const shuffle = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

/** Un tramo de respaldo, por si el azar no diera con uno bueno. */
const SPARE = (): Island[] => [
  [
    { depth: 3, cargo: true, hidden: false },
    { depth: 4, cargo: false, hidden: false }
  ],
  [
    { depth: 2, cargo: false, hidden: false },
    { depth: 1, cargo: true, hidden: false }
  ],
  [
    { depth: 3, cargo: true, hidden: false },
    { depth: 1, cargo: false, hidden: false }
  ]
];

/** Con qué frecuencia el tramo deja entregar las tres cajas. */
const FULL_ODDS = 0.25;

/**
 * Un tramo vale la pena si deja entregar justo `target` cajas y hay pocas rutas ganadoras. Cuando no se pueden entregar
 * todas, subir cada caja que se ve no puede ser la mejor ruta.
 */
const worthIt = (islands: Island[], target: number) => {
  const { best, routes } = bestOf(islands);

  if (best !== target || routes.length > 2) return false;

  return target === ISLANDS || sail(islands, greedyOf(islands), 0).delivered < best;
};

/**
 * Las islas de un tramo: cada una con un muelle en uno de sus brazos. Con `clear` falso, el agua turbia tapa la
 * profundidad de dos brazos de islas distintas.
 */
export const makeIslands = (clear: boolean): Island[] => {
  const target = Math.random() < FULL_ODDS ? ISLANDS : ISLANDS - 1;
  let islands = SPARE();

  for (let attempt = 0; attempt < 400; attempt++) {
    const made = Array.from({ length: ISLANDS }, (): Island => {
      const cargo = random(2);
      const arm = (side: number) => ({ depth: 1 + random(DEEPEST), cargo: side === cargo, hidden: false });

      return [arm(0), arm(1)];
    });

    if (worthIt(made, target)) {
      islands = made;
      break;
    }
  }

  if (!clear) {
    shuffle([...islands.keys()])
      .slice(0, MURKY)
      .forEach((i) => {
        islands[i][random(2)].hidden = true;
      });
  }

  return islands;
};

/** Puertos por los que pasa un tramo: las preguntas se reparten en viajes de Honda a Barranquilla. */
export const journeyOf = (at: number, total: number): Journey => {
  const voyages = Math.max(1, Math.ceil(total / PORTS.length));
  const base = Math.floor(total / voyages);
  const extra = total % voyages;
  let voyage = 0;
  let index = Math.min(at, total - 1);
  let size = base + (extra > 0 ? 1 : 0);

  while (index >= size && voyage < voyages - 1) {
    index -= size;
    voyage++;
    size = base + (voyage < extra ? 1 : 0);
  }

  // Con pocas preguntas los puertos se escogen repartidos, y el último siempre es Barranquilla
  const ports = Array.from({ length: size }, (_, i) => PORTS[Math.round(((i + 1) * PORTS.length) / size) - 1]);

  return { voyage, voyages, index, ports, from: index ? ports[index - 1] : ORIGIN, port: ports[index] };
};

export const startTurn = (question: RiverQuestion) => ({
  options: shuffle(question.answers.map(({ label, state }): RiverOption => ({ text: label, ok: state === 'success' }))),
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

/** La mitad la ponen las respuestas a la primera y la otra mitad, la carga entregada. */
export const rankOf = (firstTry: number, total: number, delivered: number, cargo: number): Rank => {
  const mark = (firstTry / total + (cargo ? delivered / cargo : 1)) / 2;

  return mark >= 0.85 ? 1 : mark >= 0.65 ? 2 : mark >= 0.45 ? 3 : 4;
};
