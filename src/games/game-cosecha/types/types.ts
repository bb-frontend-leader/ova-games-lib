/** Un grano: una afirmación verdadera (maduro) o falsa (verde). */
export interface CosechaStatement {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  text: string;
  truth: boolean;
  /** Pista que muestra el tinto. Admite HTML básico. */
  hint?: string;
  /** Por qué es verdadera o falsa. Admite HTML básico. */
  explanation?: string;
}

export interface CosechaRound {
  id: string;
  title: string;
  /** Tema del surco. Admite HTML básico. */
  prompt: string;
  statements: CosechaStatement[];
  /** Se muestra al terminar el surco. Admite HTML básico. */
  explanation?: string;
}

/** `calm`: el grano espera la decisión. `rhythm`: el grano cae y decidir pronto da más puntos. */
export type Pace = 'calm' | 'rhythm';

/** `basket`: al canasto (verdadera). `drop`: dejar caer (falsa). */
export type Choice = 'basket' | 'drop';

export interface CosechaResult {
  result: boolean;
  /** Id de la afirmación. */
  question: string;
  /** Id de la ronda. */
  round: string;
  choice: Choice;
  /** Intentos con esta afirmación, contando este. */
  attempts: number;
  streak: number;
  /** Puntos ganados con este intento (incluye los de altura). */
  points: number;
}

export interface CosechaSummary {
  score: number;
  /** Afirmaciones de la partida. */
  total: number;
  /** Afirmaciones resueltas al primer intento. */
  firstTry: number;
  bestStreak: number;
  attempts: number;
  hintsUsed: number;
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'ready' | 'drop' | 'falling' | 'landed' | 'wrong' | 'missed' | 'harvested' | 'done';

export interface LastMove {
  ok: boolean;
  id: string;
  choice: Choice;
  points: number;
  /** Puntos extra por decidir pronto. */
  height: number;
  /** Se ganó un tinto. */
  earned: boolean;
}

export type FocusTarget = 'pace' | 'answer' | 'continue' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Ronda actual. */
  at: number;
  /** Afirmaciones pendientes: la primera es la del grano en la rama. */
  queue: string[];
  /** Cuenta de granos mostrados: cambia con cada grano nuevo. */
  turn: number;
  choice: Choice | null;
  pace: Pace;
  paused: boolean;
  /** El tinto detuvo el grano. */
  frozen: boolean;
  /** Se pausó o se cambió la forma de cosechar con este grano: ya no da puntos por pronto. */
  still: boolean;
  hinted: boolean;
  /** Granos maduros recogidos y verdes bien dejados en el surco. */
  caught: number;
  dropped: number;
  /** Intentos por afirmación. */
  tries: Record<string, number>;
  last: LastMove | null;
  roundMistakes: number;
  roundBonus: number;
  score: number;
  streak: number;
  bestStreak: number;
  firstTry: number;
  attempts: number;
  tintos: number;
  tintosUsed: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
