/**
 * Reglas de la cadena. Con las parejas `q[0..n-1]` en orden revuelto hay `n + 1` fichas: la ficha `i` lleva a la
 * izquierda la definición de `q[i-1]` y a la derecha el concepto de `q[i]` (las de las puntas llevan un cierre). Así,
 * cada vecindad de la cadena une un concepto con su definición.
 */
import { MAX_PAIRS, SCORE, WHISPER_LEAVES } from './constant';

import type { DominoPair, DominoRound, DominoTileData, End, State, Table } from '../types/types';

const randomInt = (max: number) => Math.floor(Math.random() * max);

const shuffle = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);

    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

export const pairsOf = (round: DominoRound) => round.pairs.slice(0, MAX_PAIRS);

export const totalPairs = (rounds: DominoRound[]) => rounds.reduce((sum, round) => sum + pairsOf(round).length, 0);

/** Reparte una mesa: orden de la cadena, ficha de salida (siempre con los dos extremos abiertos) y la mano. */
export const deal = (round: DominoRound): Table => {
  const chain = shuffle(pairsOf(round));
  const n = chain.length;
  const links: DominoTileData[] = Array.from({ length: n + 1 }, (_, i) => ({
    id: `t${i}`,
    index: i,
    definition: i > 0 ? chain[i - 1].definition : null,
    term: i < n ? chain[i].term : null
  }));
  const decoys: DominoTileData[] = (round.decoys ?? []).map((decoy, i) => ({ id: `d${i}`, index: null, ...decoy }));
  const start = n > 1 ? 1 + randomInt(n - 1) : 0;
  const tiles = [...links, ...decoys];

  return {
    chain,
    tiles,
    hand: shuffle(tiles.filter((tile) => tile.index !== start).map((tile) => tile.id)),
    lo: start,
    hi: start,
    end: 'right'
  };
};

export const isOpen = ({ lo, hi, chain }: Table, end: End) => (end === 'left' ? lo > 0 : hi < chain.length);

/** Pareja que se une al jugar en un extremo y la posición de la ficha que la completa. */
export const needOf = (table: Table, end: End): { pair: DominoPair; index: number; text: string } | null => {
  if (!isOpen(table, end)) return null;

  const { chain, lo, hi } = table;

  return end === 'left'
    ? { pair: chain[lo - 1], index: lo - 1, text: chain[lo - 1].definition }
    : { pair: chain[hi], index: hi + 1, text: chain[hi].term };
};

export const tileOf = ({ tiles }: Table, id?: string | null) => tiles.find((tile) => tile.id === id);

export const pointsFor = (first: boolean, streak: number) =>
  first ? SCORE.first + Math.min(streak - 1, SCORE.streakCap) * SCORE.streakStep : SCORE.retry;

/** Fichas que el soplo puede descartar en el extremo en juego; vacío si ya quedan pocas candidatas. */
export const whisperTargets = (state: State) => {
  const need = needOf(state, state.end);

  if (!need) return [];

  const open = state.hand.filter((id) => !state.excluded[need.pair.id]?.[id]);

  if (open.length <= WHISPER_LEAVES) return [];

  const right = `t${need.index}`;
  const wrong = shuffle(open.filter((id) => id !== right));

  return wrong.slice(WHISPER_LEAVES - 1);
};
