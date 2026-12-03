import type { Thermal } from './flight';
import { GROUND, WIND_MAX } from './flight';

import type { ParaOption, ParaQuestion, Rank } from '../types/types';

export const LETTERS = 'abcd';
export const STREAK = 3;
export const SCORE = { first: 20, retry: 10, perfect: 10, thermal: 5, streak: 10 };
/** Cuántas térmicas dan bono por pregunta. */
export const THERMAL_BONUS_MAX = 2;
/** Aterrizando dentro de este tramo de la mitad de la zona, es perfecto. */
export const PERFECT = 0.3;

/** El color de cada respuesta: el mismo en la zona y en la lista. */
export const TARGET_COLORS = ['#ff5d73', '#ffc233', '#2ed3b3', '#a493ff'];

const random = (max: number) => Math.floor(Math.random() * max);

export const shuffle = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

/** El viento de una pregunta: al comienzo suave y cada vez más fuerte; nunca en calma. */
export const windFor = (at: number) => {
  const max = Math.min(WIND_MAX, 1 + Math.floor(at / 3));
  const strength = 1 + random(max);

  return Math.random() < 0.5 ? -strength : strength;
};

/** Dos térmicas, una a cada lado del centro, a distinta altura. */
export const thermalsFor = (): Thermal[] => {
  const left = { x: 120 + random(130), y: GROUND - 130 - random(80), rx: 46, ry: 60 };
  const right = { x: 350 + random(130), y: GROUND - 130 - random(80), rx: 46, ry: 60 };

  return Math.random() < 0.5 ? [left, right] : [right, left];
};

/** Las opciones de la pregunta, revueltas. El valle tiene lugar para cuatro: siempre se queda la correcta. */
export const startTurn = (question: ParaQuestion, at: number) => {
  const right = question.answers.filter(({ state }) => state === 'success');
  const wrong = shuffle(question.answers.filter(({ state }) => state !== 'success')).slice(
    0,
    Math.max(0, 4 - right.length)
  );
  const options = shuffle(
    [...right, ...wrong].map(({ label, state }): ParaOption => ({ text: label, ok: state === 'success' }))
  );

  return {
    options,
    crossed: [] as number[],
    slip: null,
    hit: null,
    last: null,
    missNote: '',
    wind: windFor(at),
    spots: shuffle(options.map((_, i) => i)),
    thermals: thermalsFor(),
    flight: null
  };
};

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

export const isStreak = (streak: number) => streak > 0 && streak % STREAK === 0;

/** Quita las etiquetas HTML para los avisos del lector de pantalla. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();

/** Lo que cuenta es acertar a la primera; aterrizar fuera de las zonas ayuda un poco menos. */
export const rankOf = (firstTry: number, total: number, misses: number): Rank => {
  const mark = firstTry / Math.max(total, 1) - Math.min(misses, 10) * 0.01;

  return mark >= 0.85 ? 1 : mark >= 0.65 ? 2 : mark >= 0.45 ? 3 : 4;
};
