export interface PinAnswer {
  /** Admite HTML en línea (negritas, cursivas…). */
  label: string;
  state: 'success' | 'wrong';
}

export interface PinQuestion {
  id: string;
  question: string;
  answers: PinAnswer[];
  /** Se muestra al acertar. */
  explanation?: string;
}

export interface PinOption {
  text: string;
  ok: boolean;
}

export interface PinResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface PinSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Bolas que se fueron por el desagüe. */
  lost: number;
  bestHeat: number;
  rank: Rank;
}

/** `play`: la bola está en juego; `wrong` y `correct`: el tablero se detiene para leer; `done`: el marcador. */
export type Phase = 'play' | 'wrong' | 'correct' | 'done';

export type FocusTarget = 'table' | 'continue' | 'summary';

export interface State {
  phase: Phase;
  /** Número de partida: al reiniciar cambia. */
  game: number;
  at: number;
  options: PinOption[];
  crossed: number[];
  /** La respuesta equivocada que se está viendo. */
  slip: number | null;
  /** La respuesta correcta que se golpeó. */
  hit: number | null;
  last: { text: string; points: number; bonus: number; heat: number } | null;
  /** Cambia con cada paso: sirve para la pausa contra dobles toques. */
  turn: number;
  tries: Record<string, number>;
  /** Aciertos a la primera seguidos. */
  streak: number;
  score: number;
  firstTry: number;
  attempts: number;
  /** Choques con los topes desde que salió la pregunta: dan un bono al acertar. */
  heat: number;
  /** El máximo de choques en una sola pregunta. */
  bestHeat: number;
  lost: number;
  /** Cuenta las bolas extra pedidas (partida múltiple): al cambiar, la mesa suelta bolas. */
  spawn: number;
  /** Cuenta los saques: al cambiar, la mesa pone una bola nueva en el carril. */
  serve: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
