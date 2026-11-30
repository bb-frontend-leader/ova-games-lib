export interface HidroAnswer {
  /** Admite HTML en línea (negritas, cursivas…). */
  label: string;
  state: 'success' | 'wrong';
}

export interface HidroQuestion {
  id: string;
  question: string;
  answers: HidroAnswer[];
  /** Se muestra al acertar. */
  explanation?: string;
}

export interface HidroOption {
  text: string;
  ok: boolean;
}

/** Lo que hay que resolver en una maniobra. */
export interface Forecast {
  /** Cuánto sube el embalse con la lluvia que llega. */
  rain: number;
  /** Cuánta energía pide el barrio: tiene que salir por lo menos esa agua. */
  demand: number;
  /** Cuánta agua hay que soltar para quedar justo en el nivel ideal. */
  ideal: number;
}

/** Cómo queda el embalse: en la franja, muy lleno, rebosado o muy bajo. */
export type Mark = 'ok' | 'high' | 'spill' | 'low';

export interface Outcome {
  /** El nivel con el que queda (puede pasar del tope: se rebosa). */
  after: number;
  flow: number;
  mark: Mark;
  /** Salió menos agua de la que pide el barrio. */
  lack: boolean;
}

export interface HidroResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface HidroSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Barrios encendidos. */
  districts: number;
  /** Maniobras que salieron al primer intento. */
  clean: number;
  /** Maniobras que dejaron el embalse justo en el nivel ideal sin pista. */
  exact: number;
  /** Veces que se soltó el agua. */
  releases: number;
  hints: number;
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'right' | 'gates' | 'flow' | 'failed' | 'lit' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'next' | 'gate' | 'summary';

export interface State {
  phase: Phase;
  /** Número de partida: al reiniciar cambia. */
  game: number;
  /** Pregunta en juego. */
  at: number;
  options: HidroOption[];
  crossed: number[];
  /** La respuesta equivocada que se está viendo. */
  slip: number | null;
  last: { text: string; points: number; bonus: number } | null;
  /** Cambia con cada paso: sirve para la pausa contra dobles toques. */
  turn: number;
  tries: Record<string, number>;
  /** Aciertos a la primera seguidos. */
  streak: number;
  score: number;
  firstTry: number;
  attempts: number;
  /** El nivel del embalse en reposo. */
  level: number;
  forecast: Forecast | null;
  /** Qué compuertas están abiertas. */
  open: boolean[];
  /** Veces que se soltó el agua en la maniobra en juego. */
  tried: number;
  /** Se pidió la pista: se ve cómo quedaría el embalse. */
  hinted: boolean;
  /** La última vez que se soltó el agua. */
  outcome: Outcome | null;
  /** Puntos de la maniobra recién cumplida. */
  prize: number;
  bonus: number;
  clean: number;
  exact: number;
  releases: number;
  hints: number;
  /** El nivel con el que quedó el embalse tras cada maniobra, para el informe. */
  history: number[];
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
