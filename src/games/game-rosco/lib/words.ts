/** Reglas de las palabras del rosco: comparar respuestas y armar las pistas. */
import { MAX_LEVEL, NEAR_MIN_LENGTH } from './constant';

import type { RoscoWord, Rule } from '../types/types';

const ARTICLE = /^\s*(el|la|los|las|un|una|unos|unas|the|an?)\s+/i;

/** Minúsculas, sin tildes ni diéresis (la ñ se conserva) y sin espacios ni signos. */
export const normalize = (text: string) =>
  text
    .normalize('NFC')
    .toLowerCase()
    .replace(/ñ/g, '\uE000')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\uE000/g, 'ñ')
    .replace(/[^a-z0-9ñ]/g, '');

const accepted = (word: RoscoWord) => [word.answer, ...(word.accept ?? [])].map(normalize).filter(Boolean);

/** Lo escrito, tal cual y sin artículo inicial («el riesgo» vale por «riesgo»). */
const variants = (typed: string) => [normalize(typed), normalize(typed.replace(ARTICLE, ''))];

export const matches = (word: RoscoWord, typed: string) => {
  const options = accepted(word);

  return variants(typed).some((value) => options.includes(value));
};

/** ¿Difieren en una sola letra (cambiada, de más, de menos o dos vecinas invertidas)? */
const oneAway = (a: string, b: string) => {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;

  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;

  const rest = (x: string, from: number) => x.slice(from);

  return (
    rest(a, i + 1) === rest(b, i + 1) ||
    rest(a, i + 1) === rest(b, i) ||
    rest(a, i) === rest(b, i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(a, i + 2) === rest(b, i + 2))
  );
};

/** Casi correcta: un error de escritura en una palabra lo bastante larga como para no confundirse con otra. */
export const isNear = (word: RoscoWord, typed: string) => {
  const options = accepted(word).filter((option) => option.length >= NEAR_MIN_LENGTH);

  return variants(typed).some((value) => options.some((option) => oneAway(value, option)));
};

export const ruleOf = (word: RoscoWord): Rule =>
  word.rule ?? (normalize(word.answer).startsWith(normalize(word.letter)) ? 'starts' : 'contains');

/** Nivel de pista de una palabra: sube con cada fallo y con cada pista pedida. */
export const levelOf = (fails = 0, bought = 0) => Math.min(MAX_LEVEL, fails + bought);

export interface HintCell {
  /** Letra descubierta; `null` si sigue oculta. */
  char: string | null;
}

/**
 * Casillas de la pista, agrupadas por palabra. Nivel 1: cuántas letras (y la inicial si empieza por la letra del
 * rosco); nivel 2: una de cada dos y la última; nivel 3: la respuesta completa.
 */
export const hintCells = (word: RoscoWord, level: number): HintCell[][] => {
  const starts = ruleOf(word) === 'starts';
  let index = 0;

  return word.answer
    .trim()
    .split(/\s+/)
    .map((part) => {
      const chars = Array.from(part);

      return chars.map((char, k) => {
        const first = index++ === 0;
        const shown =
          level >= MAX_LEVEL || (first && starts) || (level === 2 && (index % 2 === 1 || k === chars.length - 1));

        return { char: shown ? char.toUpperCase() : null };
      });
    });
};
