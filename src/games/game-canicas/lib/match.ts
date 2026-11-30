import { SCORE } from './constant';
import { FIELD } from './physics';

import type { CanicasOption, CanicasQuestion, Color, Haul, Marble } from '../types/types';

const MAX_OPTIONS = 4;
const RING: Color[] = ['red', 'blue', 'green', 'purple', 'orange', 'teal'];
/** Separación entre la canica dorada del centro y las que la rodean. */
const SPREAD = 36;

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

/** El ruedo lleno: seis canicas alrededor de la dorada. */
export const buildRack = (rack: number): Marble[] => {
  const turn = Math.random() * 60;
  const ring = shuffle(RING).map((color, i) => {
    const angle = ((turn + i * 60) * Math.PI) / 180;

    return {
      id: `m${rack}-${color}`,
      color,
      x: Math.round(FIELD.cx + Math.cos(angle) * SPREAD + Math.random() * 6 - 3),
      y: Math.round(FIELD.cy + Math.sin(angle) * SPREAD + Math.random() * 6 - 3)
    };
  });

  return [{ id: `m${rack}-gold`, color: 'gold', x: FIELD.cx, y: FIELD.cy }, ...ring];
};

/** Las respuestas de una pregunta, revueltas. Si sobran, se quedan fuera algunas equivocadas. */
const optionsOf = ({ answers }: CanicasQuestion): CanicasOption[] => {
  const right = answers.filter(({ state }) => state === 'success');
  const wrong = shuffle(answers.filter(({ state }) => state !== 'success'));

  return shuffle([...right, ...wrong].slice(0, MAX_OPTIONS)).map(({ label, state }) => ({
    text: label,
    ok: state === 'success'
  }));
};

/** Cómo empieza una pregunta. */
export const startTurn = (question: CanicasQuestion) => ({
  options: optionsOf(question),
  crossed: [] as number[],
  slip: null,
  shot: null,
  big: false,
  last: null,
  haul: null
});

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

export const valueOf = (color: Color) => (color === 'gold' ? SCORE.gold : SCORE.marble);

/** Lo que dio un tiro: las canicas que salieron y el premio si no quedó ninguna. */
export const haulOf = (marbles: Marble[]): Haul => {
  const out = marbles.filter((marble) => marble.out);
  const cleared = out.length && out.length === marbles.length ? SCORE.cleared : 0;

  return {
    count: out.length,
    points: out.reduce((sum, { color }) => sum + valueOf(color), cleared),
    gold: out.some(({ color }) => color === 'gold'),
    cleared
  };
};
