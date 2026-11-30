import { SCORE } from './constant';

import type { Golosa, GolosaQuestion, GolosaSquare } from '../types/types';

/** Preguntas por golosa, como mucho. */
const PER_GOLOSA = 5;
/** Casillas que caben en un nivel. */
const MAX_SQUARES = 4;
/** Casillas libres que hacen falta para tirar la piedrita: con dos daría la respuesta. */
const STONE_MIN = 3;
/** Respuestas más largas que esto no caben escritas en las casillas. */
const FITS = { squares: 3, text: 24, word: 12 };

export const LETTERS = ['A', 'B', 'C', 'D'];

export const shuffle = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

export const squareKey = (level: number, square: number) => `${level}-${square}`;

/** Texto sin marcas, para medirlo y para los anuncios y las etiquetas. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Si las respuestas no caben en las casillas, estas llevan letras y el texto va debajo. */
export const hasLetters = ({ answers }: GolosaQuestion) =>
  answers.length > FITS.squares ||
  answers.some(({ label }) => {
    const text = plain(label);

    return text.length > FITS.text || text.split(' ').some((word) => word.length > FITS.word);
  });

/** Reparte las preguntas, en orden, en golosas de tamaño parejo. */
export const buildGolosas = (questions: GolosaQuestion[]): Golosa[] => {
  const total = Math.max(1, Math.ceil(questions.length / PER_GOLOSA));
  let from = 0;

  return Array.from({ length: total }, (_, i) => {
    const size = Math.ceil((questions.length - from) / (total - i));
    const group = questions.slice(from, from + size);
    from += size;

    return { id: `golosa-${i + 1}`, questions: group };
  });
};

/** Las casillas de una pregunta, revueltas. Si sobran respuestas, se quedan fuera algunas equivocadas. */
const squaresOf = ({ answers }: GolosaQuestion): GolosaSquare[] => {
  const right = answers.filter(({ state }) => state === 'success');
  const wrong = shuffle(answers.filter(({ state }) => state !== 'success'));

  return shuffle([...right, ...wrong].slice(0, MAX_SQUARES)).map(({ label, state }) => ({
    text: label,
    ok: state === 'success'
  }));
};

/** Cómo empieza una golosa. */
export const startGolosa = ({ questions }: Golosa) => ({
  layout: questions.map(squaresOf),
  level: 0,
  path: [] as number[],
  slip: null,
  crossed: [] as string[],
  stone: null,
  recallAt: -1,
  chips: [] as string[],
  recalled: questions.map(() => null) as (boolean | null)[],
  echo: null,
  helpUsed: false,
  tries: {} as Record<string, number>,
  misses: 0,
  last: null,
  skyBonus: 0
});

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

/** La casilla falsa donde puede caer la piedrita, dejando al menos otra falsa en juego. */
export const stoneFor = (squares: GolosaSquare[], level: number, crossed: string[]) => {
  const free = squares.map((square, i) => ({ ...square, i })).filter(({ i }) => !crossed.includes(squareKey(level, i)));

  if (free.length < STONE_MIN) return undefined;

  return shuffle(free.filter(({ ok }) => !ok))[0]?.i;
};

/** Lo que se ofrece al recordar un nivel: las respuestas de su pregunta, en otro orden. */
export const chipsFor = (squares: GolosaSquare[]) => shuffle(squares.map(({ text }) => text));

/** En cuántas columnas caben unas respuestas en pantalla ancha. */
export const columnsFor = (texts: string[]) => {
  const longest = Math.max(...texts.map((text) => plain(text).length));

  if (longest > 60) return 1;

  return texts.length === 3 && longest <= FITS.text ? 3 : 2;
};
