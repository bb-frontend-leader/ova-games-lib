/** Una forma de decir la afirmación. */
export interface CucharaVersion {
  /** Afirmación. Admite HTML básico. */
  statement: string;
  /** `true` si la afirmación es verdadera. */
  answer: boolean;
  /** Por qué es verdadera o falsa. Admite HTML básico. */
  explanation?: string;
}

export interface CucharaStatement extends CucharaVersion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Pista que aparece al respirar hondo. Admite HTML básico. */
  hint?: string;
  /**
   * Otra forma de preguntar lo mismo: se alterna con la original cuando la afirmación vuelve tras un error, para que
   * no baste con marcar la opción contraria.
   */
  variant?: CucharaVersion;
}

/** Una carrera: cada afirmación es un tramo. */
export interface CucharaRound {
  id: string;
  title: string;
  /** De 3 a 8 afirmaciones. */
  statements: CucharaStatement[];
  /** Se muestra al llegar a la meta. Admite HTML básico. */
  explanation?: string;
}

export interface CucharaResult {
  result: boolean;
  /** Id de la afirmación. */
  question: string;
  /** Id de la carrera. */
  round: string;
  /** Lo que respondió. */
  answer: boolean;
  /** Intentos con esta afirmación, contando este. */
  attempts: number;
  streak: number;
  /** Puntos ganados con esta respuesta (sin la bonificación de la carrera). */
  points: number;
}

export interface CucharaSummary {
  score: number;
  /** Afirmaciones de la partida. */
  total: number;
  /** Afirmaciones acertadas en el primer intento. */
  firstTry: number;
  bestStreak: number;
  attempts: number;
  /** Huevos que se cayeron. */
  broken: number;
  breaths: number;
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'ask' | 'walking' | 'landed' | 'wrong' | 'won' | 'done';

export interface LastStep {
  ok: boolean;
  /** Id de la afirmación. */
  id: string;
  answer: boolean;
  points: number;
  /** El huevo se cayó. */
  fell: boolean;
  /** Con este acierto el huevo volvió a estar firme. */
  steadied: boolean;
}

export type FocusTarget = 'answer' | 'continue' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Partidas empezadas: al reiniciar la escena se vuelve a montar. */
  game: number;
  /** Carrera actual. */
  at: number;
  /** Afirmaciones pendientes: la primera es la que se muestra. */
  queue: string[];
  /** Cuenta de afirmaciones mostradas. */
  turn: number;
  /** Respuesta elegida. */
  choice: boolean | null;
  /** Aciertos que faltan para que el huevo vuelva a estar firme (0 = firme). */
  wobble: number;
  hinted: boolean;
  /** Ya se respiró hondo en esta carrera. */
  breathed: boolean;
  /** Intentos por afirmación. */
  tries: Record<string, number>;
  last: LastStep | null;
  roundMistakes: number;
  roundBroken: number;
  roundBonus: number;
  score: number;
  streak: number;
  bestStreak: number;
  firstTry: number;
  attempts: number;
  broken: number;
  breaths: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
