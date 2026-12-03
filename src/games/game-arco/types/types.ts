import type { Shot } from '../lib/physics';

export interface ArcoAnswer {
  /** Admite HTML en línea (negritas, cursivas…). */
  label: string;
  state: 'success' | 'wrong';
}

export interface ArcoQuestion {
  id: string;
  question: string;
  answers: ArcoAnswer[];
  /** Se muestra al acertar. */
  explanation?: string;
}

export interface ArcoOption {
  text: string;
  ok: boolean;
}

export interface ArcoResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface ArcoSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Flechas que no dieron en ningún objetivo. */
  misses: number;
  bullseyes: number;
  rank: Rank;
}

/** `aim`: se apunta; `flight`: la flecha vuela; `wrong` y `correct`: se detiene para leer; `done`: el marcador. */
export type Phase = 'aim' | 'flight' | 'wrong' | 'correct' | 'done';

export type FocusTarget = 'scene' | 'continue' | 'summary';

export interface State {
  phase: Phase;
  /** Número de partida: al reiniciar cambia. */
  game: number;
  at: number;
  options: ArcoOption[];
  crossed: number[];
  /** La respuesta equivocada que se está viendo. */
  slip: number | null;
  /** La respuesta correcta que se golpeó. */
  hit: number | null;
  last: { text: string; points: number; bonus: number; bull: number } | null;
  /** El viento de esta pregunta: de −4 (hacia la izquierda) a 4 (hacia la derecha). */
  wind: number;
  /** En qué lugar de la mesa va cada respuesta. */
  spots: number[];
  /** Qué pasó con la última flecha perdida (se borra al seguir). */
  missNote: string;
  /** La flecha que vuela. */
  flight: { id: number; shot: Shot } | null;
  /** Cambia con cada paso: sirve para la pausa contra dobles toques. */
  turn: number;
  tries: Record<string, number>;
  /** Aciertos a la primera seguidos. */
  streak: number;
  score: number;
  firstTry: number;
  attempts: number;
  shots: number;
  misses: number;
  bullseyes: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
