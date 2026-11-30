import type { CarnavalOption, CarnavalQuestion, ColorId, Paint, PartId, Rank, State, Stroke } from '../types/types';

const MAX_OPTIONS = 4;

export const LETTERS = ['A', 'B', 'C', 'D'];

/** Las piezas de la carroza, en el orden en que se ofrecen: de arriba abajo. */
export const PARTS: PartId[] = [
  'sun',
  'crest',
  'beak',
  'body',
  'chest',
  'wingL',
  'wingR',
  'tail',
  'flags',
  'flowers',
  'skirt',
  'wheels'
];

export const COLOR_IDS: ColorId[] = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink'];

export const SCORE = { first: 20, retry: 10, wish: 10, golden: 20 };

/** Aciertos seguidos que cargan la brocha de escarcha. */
const GOLDEN_RUN = 3;

export const isGolden = (run: number) => run > 0 && run % GOLDEN_RUN === 0;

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

/**
 * Brochazos que da la pregunta `at`: repartidos para que, acertando todas, la carroza quede completa. Con más preguntas
 * que piezas, cada una da un brochazo y los que sobran sirven para retocar.
 */
export const strokesFor = (at: number, total: number) => {
  const upTo = (n: number) => Math.floor((n * PARTS.length) / total);

  return Math.max(1, upTo(at + 1) - upTo(at));
};

export const painted = (paint: Paint) => PARTS.filter((part) => paint[part]).length;

/** Mientras haya piezas sin pintar solo se pueden pintar esas; después, cualquiera (retoque). */
export const canPaint = (paint: Paint, part: PartId) => !paint[part] || painted(paint) === PARTS.length;

/** El siguiente color que pide el público: distinto del anterior y, si se puede, uno que aún no esté en la carroza. */
export const nextWish = (previous: ColorId, paint: Paint, random = Math.random): ColorId => {
  const used = new Set(PARTS.map((part) => paint[part]?.color));
  const others = COLOR_IDS.filter((color) => color !== previous);
  const fresh = others.filter((color) => !used.has(color));
  const pool = fresh.length ? fresh : others;

  return pool[Math.floor(random() * pool.length)];
};

/** Un brochazo del color elegido sobre una pieza. */
export const brush = (state: State, part: PartId) => {
  const before = state.paint[part];
  const wished = state.color === state.wish;
  const retouch = !!before;
  const stroke: Stroke = {
    part,
    color: state.color,
    before: before?.color,
    wished,
    golden: state.golden,
    retouch,
    points: (wished ? SCORE.wish : 0) + (state.golden ? SCORE.golden : 0)
  };
  // La brocha de premio deja escarcha, y retocar también (así la que ya había no se pierde)
  const glitter = state.golden || retouch;

  return { stroke, paint: { ...state.paint, [part]: { color: state.color, glitter } } };
};

export const summaryStats = (paint: Paint) => ({
  glitter: PARTS.filter((part) => paint[part]?.glitter).length,
  colors: new Set(PARTS.flatMap((part) => paint[part]?.color ?? [])).size
});

/** El premio: pesan sobre todo las respuestas y algo haber complacido al público. */
export const rankOf = (firstTry: number, total: number, wishes: number, strokes: number): Rank => {
  const mark = (firstTry / Math.max(1, total)) * 0.7 + (wishes / Math.max(1, strokes)) * 0.3;

  return mark >= 0.85 ? 1 : mark >= 0.6 ? 2 : mark >= 0.35 ? 3 : 4;
};

/** Las respuestas de una pregunta, revueltas. Si sobran, se quedan fuera algunas equivocadas. */
const optionsOf = ({ answers }: CarnavalQuestion): CarnavalOption[] => {
  const right = answers.filter(({ state }) => state === 'success');
  const wrong = shuffle(answers.filter(({ state }) => state !== 'success'));

  return shuffle([...right, ...wrong].slice(0, MAX_OPTIONS)).map(({ label, state }) => ({
    text: label,
    ok: state === 'success'
  }));
};

/** Cómo empieza una pregunta. */
export const startTurn = (question: CarnavalQuestion) => ({
  options: optionsOf(question),
  crossed: [] as number[],
  slip: null,
  left: 0,
  turnStrokes: [] as Stroke[],
  stroke: null,
  golden: false,
  last: null
});

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);
