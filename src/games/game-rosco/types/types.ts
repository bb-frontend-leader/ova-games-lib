export interface RoscoWord {
  /** Identificador estable: la página lo recibe en `onResult` y el juego lo usa para recordar los fallos. */
  id: string;
  /** Letra del rosco (una sola, p. ej. `'A'` o `'Ñ'`). */
  letter: string;
  /** Definición que se lee. Admite HTML básico (`<strong>`, `<em>`). No debe contener la respuesta. */
  definition: string;
  /** Palabra (o expresión corta) correcta. Al comparar no cuentan las mayúsculas, las tildes ni los espacios. */
  answer: string;
  /** Otras respuestas que también valen (sinónimos, siglas, plural…). */
  accept?: string[];
  /**
   * `starts`: la palabra empieza por la letra. `contains`: la lleva dentro. Si no se indica, se deduce de `answer`.
   */
  rule?: Rule;
}

export type Rule = 'starts' | 'contains';

export interface RoscoResult {
  result: boolean;
  /** Id de la palabra respondida. */
  question: string;
  letter: string;
  /** Racha de aciertos seguidos tras esta respuesta. */
  streak: number;
  /** Cuántas veces se ha respondido esta palabra, contando esta. */
  attempts: number;
  /** Puntos ganados con esta respuesta. */
  points: number;
}

export interface RoscoSummary {
  score: number;
  total: number;
  /** Palabras acertadas al primer intento y sin pistas. */
  firstTry: number;
  bestStreak: number;
  /** Respuestas comprobadas en total (aciertos y fallos). */
  attempts: number;
  /** Vueltas al rosco necesarias para completarlo. */
  laps: number;
  passes: number;
  hintsUsed: number;
  /** Nivel alcanzado, de 1 (rosco perfecto) a 4, según los aciertos a la primera. */
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'answer' | 'checked' | 'done';

export type LetterState = 'pending' | 'passed' | 'failed' | 'solved';

export interface Verdict {
  ok: boolean;
  firstTry: boolean;
  points: number;
  /** La racha de aciertos dio una pista más. */
  hint: boolean;
  /** Lo que escribió el estudiante. */
  typed: string;
}

export interface State {
  phase: Phase;
  /** Índice de la letra en turno. */
  at: number;
  input: string;
  solved: string[];
  /** Letras saltadas que aún no se han vuelto a responder. */
  passed: string[];
  fails: Record<string, number>;
  /** Pistas pedidas por palabra. */
  bought: Record<string, number>;
  /** Pistas disponibles para pedir. */
  hints: number;
  /** En este turno ya se avisó de un «casi» (la siguiente respuesta cuenta). */
  near: boolean;
  score: number;
  streak: number;
  bestStreak: number;
  firstTry: number;
  attempts: number;
  passes: number;
  hintsUsed: number;
  lap: number;
  last: Verdict | null;
  notice: string;
}
