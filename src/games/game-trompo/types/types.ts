export interface TrompoAnswer {
  label: string;
  state: 'success' | 'wrong';
}

export interface TrompoQuestion {
  id: string;
  question: string;
  answers: TrompoAnswer[];
  explanation?: string;
}

export interface TrompoOption {
  text: string;
  ok: boolean;
}

/** Con pulso se detiene la aguja; sin pulso siempre sale un buen tiro. */
export type Mode = 'pulse' | 'calm';

/** Cómo salió el tiro. */
export type Throw = 'clean' | 'good' | 'weak';

export type TrickId = 'sleep' | 'palm' | 'swing' | 'walk';

/** El turno que se está jugando (o el que acaba de terminar). */
export interface Turn {
  kind: Throw;
  /** Los trucos hechos, en orden. */
  done: TrickId[];
  points: number;
  /** Hizo el truco que pedía el parche. */
  pleased: boolean;
  /** Hizo los cuatro trucos. */
  full: boolean;
}

export interface TrompoResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface TrompoSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Trucos hechos en toda la partida. */
  tricks: number;
  turns: number;
  /** Turnos con los cuatro trucos. */
  full: number;
  /** Tiros limpios. */
  clean: number;
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'ready' | 'aim' | 'throw' | 'dance' | 'result' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'start' | 'throw' | 'flight' | 'trick' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar, para montar de nuevo la escena. */
  game: number;
  at: number;
  options: TrompoOption[];
  crossed: number[];
  slip: number | null;
  mode: Mode;
  /** La punta está encerada: más giro en este turno. */
  wax: boolean;
  /** El truco que pide el parche. */
  request: TrickId;
  /** El giro que le queda al trompo. */
  spin: number;
  /** Cuándo se empezó a enrollar la pita. */
  aim: number | null;
  /** El turno en juego. */
  play: Turn | null;
  /** El último truco ya no deja hacer más: el trompo está por acostarse. */
  ending: boolean;
  last: { text: string; points: number } | null;
  turn: number;
  tries: Record<string, number>;
  /** Respuestas correctas seguidas. */
  run: number;
  score: number;
  firstTry: number;
  attempts: number;
  tricks: number;
  turns: number;
  full: number;
  clean: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
