export interface EncostaladosAnswer {
  /** Texto de la respuesta. Admite HTML básico (`<strong>`, `<em>`). */
  label: string;
  state: 'success' | 'wrong';
}

export interface EncostaladosQuestion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Enunciado. Admite HTML básico. */
  question: string;
  /** De 2 a 4 respuestas, con una correcta. Salen revueltas. */
  answers: EncostaladosAnswer[];
  /** Se muestra al acertar y en el repaso. Admite HTML básico. */
  explanation?: string;
}

/** Una serie: cada pregunta resuelta es un salto. */
export interface EncostaladosRound {
  id: string;
  title: string;
  /** De 3 a 8 preguntas. */
  questions: EncostaladosQuestion[];
  /** Se muestra al cruzar la meta. Admite HTML básico. */
  explanation?: string;
}

export type Jump = 'short' | 'long';

export interface EncostaladosResult {
  result: boolean;
  /** Id de la pregunta. */
  question: string;
  /** Id de la serie. */
  round: string;
  /** Texto de la respuesta elegida. */
  answer: string;
  /** El salto con el que se respondió. */
  jump: Jump;
  /** Intentos con esta pregunta, contando este. */
  attempts: number;
  /** Puntos ganados con esta respuesta (sin el premio por el puesto). */
  points: number;
}

export interface EncostaladosSummary {
  score: number;
  /** Preguntas de la partida. */
  total: number;
  /** Preguntas acertadas en el primer intento. */
  firstTry: number;
  attempts: number;
  /** Saltos largos intentados y cuántos salieron bien. */
  longs: number;
  longHits: number;
  /** Caídas (saltos largos fallados). */
  falls: number;
  /** Series ganadas. */
  wins: number;
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'ask' | 'jumping' | 'landed' | 'wrong' | 'won' | 'done';

export interface LastJump {
  ok: boolean;
  /** Id de la pregunta. */
  id: string;
  /** Posición de la respuesta elegida en `answers`. */
  answer: number;
  jump: Jump;
  points: number;
  /** Metros ganados (negativos si retrocedió). */
  gain: number;
}

export type FocusTarget = 'jump' | 'continue' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Partidas empezadas: al reiniciar la pista se vuelve a montar. */
  game: number;
  /** Serie actual. */
  at: number;
  /** Preguntas pendientes: la primera es la que se muestra. */
  queue: string[];
  /** Orden en que salen las respuestas de la pregunta actual (posiciones en `answers`). */
  order: number[];
  /** Cuenta de preguntas mostradas. */
  turn: number;
  /** Respuesta elegida (posición en `answers`). */
  choice: number | null;
  /** Salto preparado para la próxima respuesta. */
  jump: Jump;
  /** Se acaba de caer: en la siguiente pregunta solo puede saltar corto. */
  sore: boolean;
  /** Metros recorridos en la serie. */
  meters: number;
  /** Respuestas dadas en la serie: los rivales saltan una vez por cada una. */
  jumps: number;
  /** Ya se escuchó a la barra en esta serie. */
  cheered: boolean;
  /** Respuesta que descartó la barra. */
  discarded: number | null;
  /** Intentos por pregunta. */
  tries: Record<string, number>;
  last: LastJump | null;
  /** Premio por el puesto en la serie. */
  roundBonus: number;
  score: number;
  firstTry: number;
  attempts: number;
  longs: number;
  longHits: number;
  falls: number;
  wins: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
