export interface LabAnswer {
  /** Admite HTML en línea (negritas, cursivas…). */
  label: string;
  state: 'success' | 'wrong';
}

export interface LabQuestion {
  id: string;
  question: string;
  answers: LabAnswer[];
  /** Se muestra al acertar. */
  explanation?: string;
}

export interface LabOption {
  text: string;
  ok: boolean;
}

/** Una pipeta: cuántos mL vierte. */
export type Dose = 5 | 10 | 20;

/** El matraz de un experimento: la marca que hay que alcanzar y lo que se ha vertido. */
export interface Flask {
  /** Nivel de la marca, en mL. */
  target: number;
  /** Lo vertido hasta ahora, en orden. */
  pours: Dose[];
  /** Vertidos que lleva el experimento. */
  size: number;
}

/** Cómo salió la reacción de un experimento. */
export type Outcome = 'exact' | 'short' | 'over';

export interface Reaction {
  experiment: number;
  level: number;
  target: number;
  outcome: Outcome;
  /** Diferencia absoluta con la marca, en mL. */
  gap: number;
  /** Puntos del experimento. */
  points: number;
}

/** Un experimento ya hecho. */
export interface Trial {
  experiment: number;
  size: number;
  level: number;
  target: number;
  outcome: Outcome;
}

/** Dónde va la partida: el experimento y el vertido que toca. */
export interface Journey {
  /** Experimento (desde 0) y cuántos hay. */
  experiment: number;
  experiments: number;
  /** Vertido dentro del experimento (desde 0) y cuántos lleva. */
  pour: number;
  size: number;
}

/** El último vertido. */
export interface Poured {
  dose: Dose;
  from: number;
  to: number;
}

export interface LabResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface LabSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Reacciones perfectas y experimentos hechos. */
  exact: number;
  experiments: number;
  /** Mililitros de más o de menos, sumados, en todos los experimentos. */
  gap: number;
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'pour' | 'mix' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'next' | 'pipette' | 'summary';

export interface State {
  phase: Phase;
  /** Número de partida: al reiniciar cambia. */
  game: number;
  /** Pregunta en juego (y vertido). */
  at: number;
  options: LabOption[];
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
  /** La pregunta salió a la primera: las pipetas dicen si aún se llega a la marca. */
  guided: boolean;
  flask: Flask;
  /** El último vertido (se ve en el paso de la mezcla). */
  poured: Poured | null;
  /** Cómo salió el experimento, cuando el vertido fue el último. */
  reaction: Reaction | null;
  trials: Trial[];
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
