// Las reglas y la geometría: la ladera, los sitios para la torre, la curva del cable y cuántos puntos vale cada cosa

import type {
  Hit,
  Kind,
  MetroOption,
  MetroQuestion,
  Obstacle,
  Point,
  Rank,
  Segment,
  Span,
  Survey
} from '../types/types';

/** El marco de un tramo, en unidades del dibujo. */
export const VIEW = { width: 480, height: 360 };
/** El suelo donde arranca cada tramo. */
export const START: Point = { x: 60, y: 290 };
/** Unidades del dibujo por cada metro. */
export const UNIT = 3;
/** Alto de las torres y estaciones: a esa altura va el cable. */
export const TOWER = 96;
/** La cabina: su ancho y cuánto cuelga por debajo del cable. */
export const CABIN = { width: 26, drop: 40 };
/** Media planicie que queda al pie de cada torre y de cada estorbo. */
const PAD = 16;

export const SIZES: Record<Kind, { width: number; height: number }> = {
  house: { width: 38, height: 34 },
  tree: { width: 32, height: 56 },
  block: { width: 32, height: 80 }
};
const KINDS: Kind[] = ['house', 'tree', 'block'];

/** Entre qué distancias queda cada sitio: cerca, en la mitad y lejos. */
const REACH = [
  [150, 172],
  [248, 268],
  [346, 372]
];
/** Cuánto puede subir un sitio respecto al arranque (los negativos quedan en una hondonada). */
const RISE = [-40, 120];
/** El sitio bueno deja por lo menos esta holgura y los malos chocan por lo menos con esta fuerza: que se note a ojo. */
export const MARGIN = { pass: 12, fail: 14 };

export const SCORE = { first: 20, retry: 10, streak: 10, build: [30, 15], late: 5, eye: 10 };
/** Cada cuántos aciertos a la primera seguidos hay puntos de más. */
export const STREAK = 3;
export const LETTERS = ['a', 'b', 'c', 'd', 'e', 'f'];
export const SPOTS = ['A', 'B', 'C'];

type Random = () => number;

export const shuffle = <T>(list: T[], random: Random = Math.random) => {
  const out = [...list];

  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));

    [out[i], out[j]] = [out[j], out[i]];
  }

  return out;
};

const range = (from: number, to: number, random: Random) => Math.round(from + (to - from) * random());

/** La flecha del cable en la mitad del tramo: crece con el cuadrado de la distancia. */
export const sagOf = (length: number) => 22 * (length / 400) ** 2;

export const topOf = ({ x, y }: Point): Point => ({ x, y: y - TOWER });

/** Un punto del cable entre dos torres (`u` de 0 a 1). */
export const cableAt = (from: Point, to: Point, u: number, sag = sagOf(to.x - from.x)): Point => {
  const a = topOf(from);
  const b = topOf(to);

  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u + 4 * sag * u * (1 - u) };
};

/** El cable como curva del dibujo: una cuadrática es justo la misma parábola. */
export const cablePath = (from: Point, to: Point, sag = sagOf(to.x - from.x)) => {
  const a = topOf(from);
  const b = topOf(to);
  const round = (n: number) => Math.round(n * 10) / 10;

  return `M${a.x} ${a.y}Q${round((a.x + b.x) / 2)} ${round((a.y + b.y) / 2 + 2 * sag)} ${b.x} ${b.y}`;
};

/** La altura del suelo en `x`. */
export const groundAt = (ground: Point[], x: number) => {
  if (x <= ground[0].x) return ground[0].y;

  for (let i = 1; i < ground.length; i++) {
    const b = ground[i];

    if (x <= b.x) {
      const a = ground[i - 1];

      return b.x === a.x ? b.y : a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
    }
  }

  return ground[ground.length - 1].y;
};

/** Lo más alto que hay en `x` y qué es. */
const surfaceAt = ({ ground, obstacles }: Segment, x: number): { y: number; kind: Hit } => {
  const under = obstacles.find((o) => Math.abs(x - o.x) <= SIZES[o.kind].width / 2);

  return under ? { y: under.y - SIZES[under.kind].height, kind: under.kind } : { y: groundAt(ground, x), kind: 'hill' };
};

/** Recorre el tramo con la cabina hasta ese sitio. */
export const survey = (segment: Segment, spot: number): Survey => {
  const to = segment.spots[spot];
  const length = to.x - START.x;
  const steps = Math.ceil(length / 2);
  const sag = sagOf(length);
  const half = CABIN.width / 2;
  let clearance = Infinity;
  let closest = 0;
  let hit: Hit | null = null;
  let first = 0;

  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const point = cableAt(START, to, u, sag);

    for (const dx of [-half, 0, half]) {
      const surface = surfaceAt(segment, point.x + dx);
      const gap = surface.y - (point.y + CABIN.drop);

      if (gap < clearance) {
        clearance = gap;
        closest = u;
      }

      if (gap < 0 && !hit) {
        hit = surface.kind;
        first = u;
      }
    }
  }

  return { clearance, hit, at: hit ? first : closest };
};

export const passes = ({ hit }: Survey) => hit === null;

/** La ladera: una planicie al pie de cada sitio y de cada estorbo. */
const assemble = (spots: Point[], obstacles: Obstacle[]): Segment => {
  const flats = [
    ...[START, ...spots].map(({ x, y }) => ({ x, y, half: PAD })),
    ...obstacles.map(({ x, y, kind }) => ({ x, y, half: SIZES[kind].width / 2 }))
  ].sort((a, b) => a.x - b.x);

  return {
    spots,
    obstacles,
    ground: flats.flatMap(({ x, y, half }) => [
      { x: x - half, y },
      { x: x + half, y }
    ])
  };
};

/** Lo más bajo que pasa la cabina, camino a `to`, mientras está sobre un estorbo de ese ancho en `x`. */
const lowest = (to: Point, x: number, width: number) => {
  const reach = (width + CABIN.width) / 2;
  let deepest = -Infinity;

  for (let center = x - reach; center <= x + reach; center += 3) {
    const u = (center - START.x) / (to.x - START.x);

    if (u >= 0 && u <= 1) deepest = Math.max(deepest, cableAt(START, to, u).y + CABIN.drop);
  }

  return deepest;
};

/** Entre qué alturas puede pisar un estorbo: alrededor de la pendiente y sin salirse del dibujo. */
const FOOT = { above: 64, below: 40, min: 160, max: 342 };

/**
 * Un estorbo en el hueco `gap` (entre un sitio y el anterior). Si se pide, su punta queda entre el cable que debe pasar
 * (`keep`) y el que debe chocar (`block`); `null` si ahí no cabe.
 */
const place = (stops: Point[], gap: number, random: Random, block?: Point, keep?: Point): Obstacle | null => {
  const kind = KINDS[Math.floor(random() * KINDS.length)];
  const { width, height } = SIZES[kind];
  const side = width / 2 + PAD + 2;
  const left = stops[gap].x + side;
  const right = stops[gap + 1].x - side;

  if (right < left) return null;

  const x = range(left, right, random);
  const slope = groundAt([stops[gap], stops[gap + 1]], x);
  let low = Math.max(FOOT.min, slope - FOOT.above) - height;
  let high = Math.min(FOOT.max, slope + FOOT.below) - height;

  // La `y` crece hacia abajo: para chocar, la punta va más arriba (menor) que la cabina
  if (block) high = Math.min(high, lowest(block, x, width) - MARGIN.fail - 1);
  if (keep) low = Math.max(low, lowest(keep, x, width) + MARGIN.pass + 1);

  return high < low ? null : { kind, x, y: Math.round(Math.ceil(low) + (high - low) * random()) + height };
};

/** Un tramo al azar en el que se intenta que solo sirva el sitio `answer` (hay que comprobarlo). */
const draft = (random: Random, answer: number): Segment => {
  const spots = REACH.map(([from, to]) => ({
    x: START.x + range(from, to, random),
    y: START.y - range(RISE[0], RISE[1], random)
  }));
  // Casi siempre hay un sitio malo más alto que el bueno: no basta con escoger el más alto
  if (answer < spots.length - 1 && random() < 0.85) {
    const later = range(answer + 1, spots.length - 1, random);

    spots[later].y = Math.max(START.y - RISE[1], Math.min(spots[later].y, spots[answer].y - range(10, 60, random)));
  }

  const stops = [START, ...spots];
  const gaps: (Obstacle | null)[] = spots.map(() => null);
  const current = () =>
    assemble(
      spots,
      gaps.filter((o): o is Obstacle => o !== null)
    );

  // Un estorbo que corte cada sitio que no debe servir, si ninguno de los puestos lo corta ya
  for (let spot = 0; spot < spots.length; spot++) {
    if (spot === answer || survey(current(), spot).clearance <= -MARGIN.fail) continue;

    const free = shuffle(
      Array.from({ length: spot + 1 }, (_, gap) => gap).filter((gap) => !gaps[gap]),
      random
    );

    for (const gap of free) {
      // El estorbo solo afecta al sitio bueno si queda antes de él
      gaps[gap] = place(stops, gap, random, spots[spot], gap <= answer ? spots[answer] : undefined);

      if (gaps[gap]) break;
    }
  }

  // Y en los huecos libres, a veces, algo que despiste
  gaps.forEach((taken, gap) => {
    if (!taken && random() < 0.55) {
      gaps[gap] = place(stops, gap, random, undefined, gap <= answer ? spots[answer] : undefined);
    }
  });

  return current();
};

/** Si solo el sitio `answer` sirve, y con diferencia suficiente para verlo. */
export const solvable = (segment: Segment, answer: number) =>
  segment.spots.every((_, i) => {
    const { clearance } = survey(segment, i);

    return i === answer ? clearance >= MARGIN.pass : clearance <= -MARGIN.fail;
  });

/**
 * El tramo siguiente: se sortea cuál sitio sirve y se arman laderas hasta dar con una donde solo ese deje pasar la
 * cabina.
 */
export const makeSegment = (random: Random = Math.random): Segment => {
  const answer = Math.floor(random() * REACH.length);
  let segment = draft(random, answer);

  for (let i = 0; i < 4000 && !solvable(segment, answer); i++) segment = draft(random, answer);

  return segment;
};

export const answerOf = (segment: Segment) => segment.spots.findIndex((_, i) => passes(survey(segment, i)));

/** Dónde cae el tramo en construcción dentro de toda la línea. */
export const originOf = (line: Span[]): Point => {
  const end = line.length ? line[line.length - 1].to : START;

  return { x: end.x - START.x, y: end.y - START.y };
};

const move = <T extends Point>(point: T, by: Point): T => ({ ...point, x: point.x + by.x, y: point.y + by.y });

/** El tramo recién construido: se queda con la ladera hasta la torre. */
export const toSpan = (segment: Segment, spot: number, origin: Point): Span => {
  const to = segment.spots[spot];

  return {
    from: move(START, origin),
    to: move(to, origin),
    ground: segment.ground.filter(({ x }) => x <= to.x + PAD).map((p) => move(p, origin)),
    obstacles: segment.obstacles.filter(({ x }) => x < to.x).map((o) => move(o, origin))
  };
};

/**
 * El perfil de toda la ladera: lo ya construido, el tramo en construcción (si lo hay) y las orillas que se pierden a
 * cada lado.
 */
export const profileOf = (line: Span[], segment: Segment | null): Point[] => {
  const origin = originOf(line);
  const built = line.flatMap(({ ground, to }, i) =>
    i === line.length - 1 && !segment ? ground : ground.filter(({ x }) => x < to.x - PAD - 0.5)
  );
  const ahead = segment ? segment.ground.map((p) => move(p, origin)) : [];
  const all = [...built, ...ahead];
  const end = all[all.length - 1];

  return [
    { x: -700, y: 372 },
    { x: -170, y: 322 },
    { x: -30, y: START.y },
    ...all,
    { x: end.x + 70, y: end.y - 16 },
    { x: end.x + 240, y: end.y - 42 },
    { x: end.x + 900, y: end.y - 190 }
  ];
};

export const meters = (units: number) => Math.round(units / UNIT);

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

export const isStreak = (streak: number) => streak > 0 && streak % STREAK === 0;

/** Puntos de una torre: menos cuantas más veces haya habido que levantarla. */
export const prizeFor = (tried: number) => SCORE.build[tried - 1] ?? SCORE.late;

export const rankOf = (firstTry: number, clean: number, total: number): Rank => {
  const mark = (firstTry + clean) / (2 * Math.max(1, total));

  return mark >= 0.85 ? 1 : mark >= 0.65 ? 2 : mark >= 0.4 ? 3 : 4;
};

export const startTurn = (question: MetroQuestion) => ({
  options: shuffle(question.answers).map(
    (answer): MetroOption => ({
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
