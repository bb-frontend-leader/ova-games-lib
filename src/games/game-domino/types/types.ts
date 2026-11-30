/** Un concepto y su definición: una unión de la cadena. */
export interface DominoPair {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  term: string;
  definition: string;
  /** Pista que aparece tras un error. Admite HTML básico. */
  hint?: string;
}

/** Ficha trampa: ninguna de sus mitades encaja en la cadena. */
export interface DominoDecoy {
  term: string;
  definition: string;
}

export interface DominoRound {
  id: string;
  title: string;
  /** Tema de la mesa. Admite HTML básico. */
  prompt: string;
  /** De 3 a 6 parejas (una cara de dado tiene hasta 6 puntos). */
  pairs: DominoPair[];
  /** Fichas de más: evitan que la última jugada sea obvia. */
  decoys?: DominoDecoy[];
  /** Se muestra al completar la cadena. Admite HTML básico. */
  explanation?: string;
}

/** Extremo de la cadena. */
export type End = 'left' | 'right';

export interface DominoTileData {
  id: string;
  /** Posición correcta en la cadena; `null` si es una ficha trampa. */
  index: number | null;
  /** Mitad izquierda; `null` en la ficha que cierra la cadena por la izquierda. */
  definition: string | null;
  /** Mitad derecha; `null` en la ficha que cierra la cadena por la derecha. */
  term: string | null;
}

export interface DominoResult {
  result: boolean;
  /** Id de la pareja que se intentaba unir. */
  question: string;
  /** Id de la ronda. */
  round: string;
  end: End;
  /** Intentos con esta unión, contando este. */
  attempts: number;
  streak: number;
  /** Puntos ganados con este intento. */
  points: number;
}

export interface DominoSummary {
  score: number;
  /** Uniones de la partida. */
  total: number;
  /** Uniones logradas al primer intento. */
  firstTry: number;
  bestStreak: number;
  attempts: number;
  hintsUsed: number;
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'pick' | 'flying' | 'wrong' | 'round' | 'done';

/** Por qué una ficha ya no se puede elegir para una unión. */
export type Excluded = 'wrong' | 'whisper';

export interface LastMove {
  ok: boolean;
  /** Pareja que se intentaba unir. */
  pair: string;
  tile: string;
  end: End;
  points: number;
  /** Se ganó un soplo. */
  earned: boolean;
}

export type FocusTarget = 'hand' | 'continue' | 'next' | 'summary';

/** La mesa de la ronda en curso. */
export interface Table {
  /** Parejas en el orden (revuelto) de la cadena. */
  chain: DominoPair[];
  /** Todas las fichas: las de la cadena (en orden) y las trampa. */
  tiles: DominoTileData[];
  /** Fichas en la mano, revueltas. */
  hand: string[];
  /** Primera y última posición ya puestas de la cadena. */
  lo: number;
  hi: number;
  /** Extremo al que irá la ficha que se toque. */
  end: End;
}

export interface State extends Table {
  phase: Phase;
  /** Ronda actual. */
  at: number;
  /** Fichas descartadas por pareja. */
  excluded: Record<string, Record<string, Excluded>>;
  /** Intentos por pareja. */
  tries: Record<string, number>;
  /** Ficha en el aire (o recién rechazada). */
  chosen: string | null;
  last: LastMove | null;
  roundMistakes: number;
  roundBonus: number;
  score: number;
  streak: number;
  bestStreak: number;
  firstTry: number;
  attempts: number;
  whispers: number;
  whispersUsed: number;
  focus: { to: FocusTarget; n: number; at?: number } | null;
  notice: string;
}
