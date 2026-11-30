export interface TiraAnswer {
  /** Texto de la respuesta. Admite HTML básico (`<strong>`, `<em>`). */
  label: string;
  state: 'success' | 'wrong';
}

export interface TiraQuestion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Enunciado. Admite HTML básico. */
  question: string;
  /** De 2 a 4 respuestas, con una correcta. Salen revueltas. */
  answers: TiraAnswer[];
  /** Pista que da el capitán. Admite HTML básico. */
  hint?: string;
  /** Se muestra al acertar y en el repaso. Admite HTML básico. */
  explanation?: string;
}

/** Un pulso contra un equipo rival. */
export interface TiraRound {
  id: string;
  title: string;
  /** Nombre del equipo rival. */
  rival: string;
  questions: TiraQuestion[];
  /** Se muestra al ganar el pulso. Admite HTML básico. */
  explanation?: string;
}

export interface TiraResult {
  result: boolean;
  /** Id de la pregunta. */
  question: string;
  /** Id del pulso. */
  round: string;
  /** Texto de la respuesta elegida. */
  answer: string;
  /** Intentos con esta pregunta, contando este. */
  attempts: number;
  streak: number;
  /** Puntos ganados con esta respuesta (sin la bonificación del pulso). */
  points: number;
}

export interface TiraSummary {
  score: number;
  /** Preguntas de la partida. */
  total: number;
  /** Preguntas acertadas en el primer intento. */
  firstTry: number;
  bestStreak: number;
  attempts: number;
  /** Veces que el equipo cayó al barro. */
  falls: number;
  hintsUsed: number;
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'ask' | 'pulling' | 'landed' | 'wrong' | 'won' | 'done';

export interface LastPull {
  ok: boolean;
  /** Id de la pregunta. */
  id: string;
  /** Posición de la respuesta elegida en `answers`. */
  answer: number;
  points: number;
  /** Se unió un refuerzo. */
  earned: boolean;
  /** Un refuerzo aguantó el jalón del rival. */
  held: boolean;
}

export type FocusTarget = 'answer' | 'continue' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Pulso actual. */
  at: number;
  /** Preguntas pendientes: la primera es la que se muestra. */
  queue: string[];
  /** Orden en que salen las respuestas de la pregunta actual (posiciones en `answers`). */
  order: number[];
  /** Cuenta de preguntas mostradas. */
  turn: number;
  /** Respuesta elegida (posición en `answers`). */
  choice: number | null;
  /** Posición de la cuerda, en enteros: con `3 × preguntas` gana el equipo y con el negativo cae al barro. */
  rope: number;
  /** El equipo acaba de caer al barro. */
  mud: boolean;
  /** Refuerzos en el equipo. */
  backup: number;
  hinted: boolean;
  /** Respuesta que descartó el capitán. */
  discarded: number | null;
  /** El consejo de este pulso ya se usó. */
  advised: boolean;
  /** Intentos por pregunta. */
  tries: Record<string, number>;
  last: LastPull | null;
  roundMistakes: number;
  roundBonus: number;
  score: number;
  streak: number;
  bestStreak: number;
  firstTry: number;
  attempts: number;
  hintsUsed: number;
  falls: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
