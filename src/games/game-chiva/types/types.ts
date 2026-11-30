export interface ChivaStep {
  id: string;
  /** Texto corto del paso (idealmente menos de 50 caracteres). */
  text: string;
}

/** Un tramo del viaje: una secuencia que hay que ordenar para llegar al pueblo. */
export interface ChivaTrip {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Pueblo al que se llega al ordenar la secuencia. */
  town: string;
  /** Qué hay que ordenar. Admite HTML básico (`<strong>`, `<em>`). */
  prompt: string;
  /** Los pasos **en el orden correcto**: el juego los desordena. */
  steps: ChivaStep[];
  /** Se muestra al llegar. Admite HTML básico. */
  explanation?: string;
}

export interface ChivaResult {
  /** `true` si todos los pasos iban en su puesto. */
  result: boolean;
  /** Id del tramo. */
  question: string;
  /** Salidas de este tramo, contando esta. */
  attempts: number;
  /** Pasos en su puesto y total de pasos. */
  correct: number;
  total: number;
  /** Ids de los pasos en el orden en que salieron. */
  order: string[];
  /** Puntos ganados con esta salida. */
  points: number;
}

export interface ChivaSummary {
  score: number;
  /** Tramos del viaje. */
  total: number;
  /** Tramos ordenados en la primera salida. */
  firstTry: number;
  departures: number;
  helpsUsed: number;
  bestStreak: number;
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'boarding' | 'driving' | 'checked' | 'done';

export interface Verdict {
  ok: boolean;
  /** Por puesto: si el paso va en su lugar. */
  right: boolean[];
  points: number;
  bonus: number;
  /** Se ganó una ayuda. */
  earned: boolean;
}

/** A dónde debe ir el foco tras la última acción. */
export type FocusTarget = { to: 'step'; id: string } | { to: 'depart' | 'verdict' | 'prompt' | 'summary' };

export interface State {
  phase: Phase;
  /** Tramo actual. */
  at: number;
  /** Ids de los pasos del tramo en el orden (desordenado) del paradero. */
  queue: string[];
  /** Quién va en cada puesto. */
  seats: (string | null)[];
  /** Puestos confirmados: ya no se pueden cambiar. */
  locked: boolean[];
  attempts: number;
  /** Ayudas pedidas en este tramo. */
  tripHelps: number;
  score: number;
  helps: number;
  streak: number;
  bestStreak: number;
  firstTry: number;
  departures: number;
  helpsUsed: number;
  verdict: Verdict | null;
  focus: { target: FocusTarget; n: number } | null;
  notice: string;
}
