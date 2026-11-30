import { SCORE } from './constant';

import type { Cell, Content, EsmeraldasOption, EsmeraldasQuestion, GemKind, Haul, State } from '../types/types';

const MAX_OPTIONS = 4;
export const COLS = 6;
export const ROWS = 4;
const SIZE = COLS * ROWS;

export const LETTERS = ['A', 'B', 'C', 'D'];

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

export const rowOf = (index: number) => Math.floor(index / COLS);
export const colOf = (index: number) => index % COLS;

/** Las rocas pegadas por los lados. */
export const neighbors = (index: number) => {
  const row = rowOf(index);
  const col = colOf(index);

  return [
    row > 0 ? index - COLS : -1,
    row < ROWS - 1 ? index + COLS : -1,
    col > 0 ? index - 1 : -1,
    col < COLS - 1 ? index + 1 : -1
  ].filter((other) => other >= 0);
};

/** Las rocas que rompe un golpe dado en `index`. */
export const reachOf = (index: number, big: boolean) => [index, ...(big ? neighbors(index) : [])];

export const isGem = (content: Content): content is GemKind =>
  content === 'chip' || content === 'gem' || content === 'drop';

const ALL = Array.from({ length: SIZE }, (_, i) => i);

/** Un camino de rocas pegadas que no pase por las ocupadas. */
const veinPath = (length: number, blocked: Set<number>) => {
  const path = shuffle(ALL.filter((i) => !blocked.has(i))).slice(0, 1);

  while (path.length && path.length < length) {
    const next = shuffle(neighbors(path[path.length - 1])).find((i) => !blocked.has(i) && !path.includes(i));

    if (next === undefined) return null;

    path.push(next);
  }

  return path.length ? path : null;
};

/** Reparte las esmeraldas y los destellos: dos vetas (una de tres rocas y otra de dos) y dos chispas sueltas. */
const fill = (long: number[], short: number[], singles: number[]) => {
  const wall: Cell[] = ALL.map(() => ({ content: 'rock', glint: 0, vein: null, open: false, lead: false }));
  const set = (index: number, next: Partial<Cell>) => (wall[index] = { ...wall[index], ...next });

  // La gota de aceite queda al final de la veta larga, que nunca brilla ahí: es el premio por seguirla
  long.forEach((index, i) => set(index, { content: i === 2 ? 'drop' : 'gem', vein: 0 }));
  set(shuffle(long.slice(0, 2))[0], { glint: 2 });

  const mixed = shuffle<GemKind>(['gem', 'chip']);
  short.forEach((index, i) => set(index, { content: mixed[i], vein: 1 }));
  set(shuffle(short)[0], { glint: 2 });

  singles.forEach((index) => set(index, { content: 'chip', glint: 1 }));

  // El cuarzo también brilla y engaña: uno fuerte y tres débiles
  shuffle(ALL.filter((i) => wall[i].content === 'rock'))
    .slice(0, 4)
    .forEach((index, i) => set(index, { content: 'quartz', glint: i === 0 ? 2 : 1 }));

  return wall;
};

export const buildWall = (): Cell[] => {
  for (let attempt = 0; attempt < 200; attempt++) {
    const long = veinPath(3, new Set());

    if (!long) continue;

    // Las vetas y las chispas no se tocan, para que cada marca se entienda
    const blocked = new Set(long.flatMap((i) => [i, ...neighbors(i)]));
    const short = veinPath(2, blocked);

    if (!short) continue;

    short.flatMap((i) => [i, ...neighbors(i)]).forEach((i) => blocked.add(i));
    const singles = shuffle(ALL.filter((i) => !blocked.has(i))).slice(0, 2);

    if (singles.length === 2) return fill(long, short, singles);
  }

  return fill([0, 1, 2], [15, 16], [5, 20]);
};

/** Rompe las rocas del golpe y marca por dónde siguen las vetas descubiertas. */
export const dig = (wall: Cell[], index: number, big: boolean): { wall: Cell[]; haul: Haul } => {
  const targets = reachOf(index, big).filter((i) => !wall[i].open);
  const opened = wall.map((cell, i) => (targets.includes(i) ? { ...cell, open: true, lead: false } : cell));
  const next = opened.map((cell, i) =>
    !cell.open && cell.vein !== null && neighbors(i).some((n) => opened[n].open && opened[n].vein === cell.vein)
      ? { ...cell, lead: true }
      : cell
  );
  const found = targets.map((i) => wall[i].content).filter(isGem);
  const cleared = found.length > 0 && next.every((cell) => cell.open || !isGem(cell.content));

  return {
    wall: next,
    haul: {
      targets,
      found,
      quartz: targets.filter((i) => wall[i].content === 'quartz').length,
      leads: next.filter((cell, i) => cell.lead && !wall[i].lead).length,
      cleared,
      points: found.reduce((sum, kind) => sum + SCORE[kind], 0) + (cleared ? SCORE.cleared : 0)
    }
  };
};

/** La roca sin romper más cercana a `from`. */
export const closedNear = (wall: Cell[], from: number) => {
  if (!wall[from]?.open) return from;

  const distance = (i: number) => Math.abs(rowOf(i) - rowOf(from)) + Math.abs(colOf(i) - colOf(from));

  return ALL.filter((i) => !wall[i].open).sort((a, b) => distance(a) - distance(b))[0] ?? from;
};

/** Las respuestas de una pregunta, revueltas. Si sobran, se quedan fuera algunas equivocadas. */
const optionsOf = ({ answers }: EsmeraldasQuestion): EsmeraldasOption[] => {
  const right = answers.filter(({ state }) => state === 'success');
  const wrong = shuffle(answers.filter(({ state }) => state !== 'success'));

  return shuffle([...right, ...wrong].slice(0, MAX_OPTIONS)).map(({ label, state }) => ({
    text: label,
    ok: state === 'success'
  }));
};

/** Cómo empieza una pregunta. */
export const startTurn = (question: EsmeraldasQuestion) => ({
  options: optionsOf(question),
  crossed: [] as number[],
  slip: null,
  strike: null,
  haul: null,
  last: null,
  fresh: false
});

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

/** La jornada: pesa más haber respondido bien que haber atinado con la pica. */
export const rankOf = (state: State, total: number): 1 | 2 | 3 | 4 => {
  const day =
    total && state.blows ? (0.65 * state.firstTry) / total + (0.35 * state.hits) / Math.max(1, state.blows) : 0;

  if (day >= 0.85) return 1;
  if (day >= 0.65) return 2;

  return day >= 0.4 ? 3 : 4;
};
