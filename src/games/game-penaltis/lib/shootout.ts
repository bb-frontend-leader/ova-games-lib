import { SCORE } from './constant';

import type { Column, Outcome, PenaltisOption, PenaltisQuestion, Tanda, Zone } from '../types/types';

/** Cobros por tanda, como mucho. */
const PER_TANDA = 5;
const MAX_OPTIONS = 4;
/** Probabilidad de que el arquero se lance hacia donde se inclinó. */
const LEAN_CHANCE = 0.65;
/** Probabilidad de que un tiro al ángulo pegue en el palo, y de que el arquero lo alcance si va para allá. */
const POST_CHANCE = 0.3;
const REACH_HIGH = 0.5;

export const LETTERS = ['A', 'B', 'C', 'D'];

export const COLUMNS: Column[] = ['left', 'center', 'right'];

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

/** Reparte las preguntas, en orden, en tandas de tamaño parejo. */
export const buildTandas = (questions: PenaltisQuestion[]): Tanda[] => {
  const total = Math.max(1, Math.ceil(questions.length / PER_TANDA));
  let from = 0;

  return Array.from({ length: total }, (_, i) => {
    const size = Math.ceil((questions.length - from) / (total - i));
    const group = questions.slice(from, from + size);
    from += size;

    return { id: `tanda-${i + 1}`, questions: group };
  });
};

/** Las respuestas de una pregunta, revueltas. Si sobran, se quedan fuera algunas equivocadas. */
const optionsOf = ({ answers }: PenaltisQuestion): PenaltisOption[] => {
  const right = answers.filter(({ state }) => state === 'success');
  const wrong = shuffle(answers.filter(({ state }) => state !== 'success'));

  return shuffle([...right, ...wrong].slice(0, MAX_OPTIONS)).map(({ label, state }) => ({
    text: label,
    ok: state === 'success'
  }));
};

/** Cómo empieza un cobro. */
export const startKick = (question: PenaltisQuestion) => ({
  options: optionsOf(question),
  crossed: [] as number[],
  slip: null,
  shot: null,
  golden: false,
  last: null,
  goalPoints: 0,
  bonus: 0
});

/** Cómo empieza una tanda. */
export const startTanda = ({ questions }: Tanda) => ({
  ...startKick(questions[0]),
  kick: 0,
  marks: questions.map(() => null) as (Outcome | null)[],
  goals: 0,
  stops: 0
});

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

export const columnOf = (zone: Zone): Column => {
  if (zone === 'c') return 'center';

  return zone.endsWith('l') ? 'left' : 'right';
};

export const isHigh = (zone: Zone) => zone.startsWith('h');

export const goalPoints = (zone: Zone) => (isHigh(zone) ? SCORE.angle : SCORE.goal);

const pickOther = (column: Column) => shuffle(COLUMNS.filter((other) => other !== column))[0];

export const pickColumn = () => shuffle(COLUMNS)[0];

/** Cómo termina un cobro: el arquero suele lanzarse hacia donde se inclinó. */
export const resolveShot = (zone: Zone, lean: Column, golden: boolean) => {
  const column = columnOf(zone);

  if (golden) return { zone, dive: pickOther(column), outcome: 'goal' as Outcome };

  const dive = Math.random() < LEAN_CHANCE ? lean : pickOther(lean);
  const high = isHigh(zone);
  let outcome: Outcome = 'goal';

  if (high && Math.random() < POST_CHANCE) outcome = 'post';
  else if (dive === column && (!high || Math.random() < REACH_HIGH)) outcome = 'saved';

  return { zone, dive, outcome };
};
