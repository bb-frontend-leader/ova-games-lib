import { SCORE } from './constant';

import type { SilletaItem, SilletaRound } from '../types/types';

export const shuffle = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

/** Columnas de la silleta según cuántas flores lleva: las filas quedan lo más completas posible. */
export const colsFor = (size: number) => {
  if (size <= 4) return 2;
  if (size <= 6 || size === 9) return 3;
  if (size === 10) return 5;

  return 4;
};

/** Las casillas que tocan a una (arriba, abajo y a los lados). La última fila puede quedar incompleta. */
export const neighbors = (index: number, size: number) => {
  const cols = colsFor(size);
  const col = index % cols;

  return [col > 0 ? index - 1 : -1, col < cols - 1 ? index + 1 : -1, index - cols, index + cols].filter(
    (i) => i >= 0 && i < size
  );
};

export const itemOf = (round: SilletaRound, id: string | null | undefined): SilletaItem | undefined =>
  round.items.find((item) => item.id === id);

/** Posición del grupo en la ronda: decide su flor y su color. */
export const groupIndex = (round: SilletaRound, id: string | undefined) =>
  round.groups.findIndex((group) => group.id === id);

/** ¿Toca esta casilla alguna flor del grupo? */
export const beside = (round: SilletaRound, cells: (string | null)[], index: number, group: string) =>
  neighbors(index, cells.length).some((i) => itemOf(round, cells[i])?.group === group);

/** Las casillas sembradas con flores de un grupo. */
export const cellsOf = (round: SilletaRound, cells: (string | null)[], group: string) =>
  cells.flatMap((id, i) => (itemOf(round, id)?.group === group ? [i] : []));

/** Un grupo está reunido cuando ya tiene todas sus flores y forman una sola mancha. */
export const isPatch = (round: SilletaRound, cells: (string | null)[], group: string) => {
  const mine = cellsOf(round, cells, group);
  const total = round.items.filter((item) => item.group === group).length;

  if (!total || mine.length < total) return false;

  const seen = new Set([mine[0]]);
  const pending = [mine[0]];

  while (pending.length) {
    neighbors(pending.pop() as number, cells.length).forEach((i) => {
      if (mine.includes(i) && !seen.has(i)) {
        seen.add(i);
        pending.push(i);
      }
    });
  }

  return seen.size === mine.length;
};

/** Los grupos reunidos. */
export const patchesOf = (round: SilletaRound, cells: (string | null)[]) =>
  round.groups.filter(({ id }) => isPatch(round, cells, id)).map(({ id }) => id);

/** Grupos con al menos una flor: los que pueden dar premio. */
export const usedGroups = (round: SilletaRound) =>
  round.groups.filter(({ id }) => round.items.some((item) => item.group === id)).length;

/** Cómo empieza una silleta. */
export const startRound = (round: SilletaRound) => ({
  queue: shuffle(round.items.map(({ id }) => id)),
  cells: round.items.map(() => null) as (string | null)[],
  picked: null,
  fresh: [] as number[],
  ruled: [] as string[],
  helpUsed: false,
  tries: {} as Record<string, number>,
  misses: 0,
  last: null,
  patchBonus: 0,
  cleanBonus: 0
});

export const totalItems = (rounds: SilletaRound[]) => rounds.reduce((sum, round) => sum + round.items.length, 0);

export const totalGroups = (rounds: SilletaRound[]) => rounds.reduce((sum, round) => sum + usedGroups(round), 0);

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

/** El grupo equivocado que se puede descartar, dejando al menos otro equivocado en juego. */
export const adviceFor = (round: SilletaRound, item: SilletaItem, ruled: string[]) => {
  const wrong = round.groups.filter(({ id }) => id !== item.group && !ruled.includes(id));

  return wrong.length > 1 ? shuffle(wrong)[0].id : undefined;
};

/** Texto sin marcas, para los anuncios y las etiquetas. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
