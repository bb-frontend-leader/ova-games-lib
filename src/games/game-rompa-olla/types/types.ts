export interface OllaAnswer {
  /** Texto de la respuesta. Admite HTML básico (`<strong>`, `<em>`). */
  label: string;
  state: 'success' | 'wrong';
}

export interface OllaQuestion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Enunciado. Admite HTML básico. */
  question: string;
  /** De 3 a 6 respuestas, una por olla: una o varias correctas y al menos una incorrecta. Salen revueltas. */
  answers: OllaAnswer[];
  /** Se muestra al acertar y en el repaso. Admite HTML básico. */
  explanation?: string;
}

/** Una ronda de la fiesta: se recorre rompiendo las ollas de cada pregunta. */
export interface OllaRound {
  id: string;
  title: string;
  /** De 2 a 6 preguntas. */
  questions: OllaQuestion[];
  /** Se muestra al terminar la ronda. Admite HTML básico. */
  explanation?: string;
}

export interface OllaResult {
  /** Acertó solo si rompió todas las ollas con dulces y ninguna otra. */
  result: boolean;
  /** Id de la pregunta. */
  question: string;
  /** Id de la ronda. */
  round: string;
  /** Textos de las ollas que rompió. */
  selected: string[];
  /** Respuestas correctas que dejó sin romper. */
  missed: number;
  /** Respuestas incorrectas que rompió. */
  extra: number;
  /** Intentos con esta pregunta, contando este. */
  attempts: number;
  /** Puntos ganados con esta respuesta (sin el premio de la ronda). */
  points: number;
}

export interface OllaSummary {
  score: number;
  /** Preguntas de la partida. */
  total: number;
  /** Preguntas acertadas en el primer intento. */
  firstTry: number;
  attempts: number;
  /** Ollas con dulces rotas en respuestas correctas. */
  candies: number;
  /** Ollas con agua o harina rotas. */
  splashes: number;
  /** La mayor cantidad de preguntas acertadas seguidas. */
  bestRun: number;
  /** Rondas sin ningún error. */
  clean: number;
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'aim' | 'swinging' | 'hit' | 'wrong' | 'won' | 'done';

/** Un palazo: la olla (su lugar de izquierda a derecha) y si tenía dulces. */
export interface Strike {
  slot: number;
  ok: boolean;
}

export interface LastSwing {
  ok: boolean;
  /** Id de la pregunta. */
  id: string;
  /** Posiciones en `answers` de las ollas con dulces y de las demás que se rompieron. */
  hits: number[];
  fails: number[];
  /** Correctas que quedaron colgando. */
  missed: number;
  points: number;
}

export type FocusTarget = 'pot' | 'continue' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Partidas empezadas. */
  game: number;
  /** Ronda actual. */
  at: number;
  /** Preguntas pendientes: la primera es la que se muestra. */
  queue: string[];
  /** Qué respuesta cuelga en cada lugar (posiciones en `answers`). */
  order: number[];
  /** Cuenta de preguntas mostradas: con cada una cuelgan ollas nuevas. */
  turn: number;
  /** Lugares de las ollas marcadas. */
  picked: number[];
  /** Los palazos de la respuesta en curso, de izquierda a derecha. */
  strikes: Strike[];
  /** Ya se miró por la venda en esta ronda. */
  peekUsed: boolean;
  /** Se está viendo cuántas ollas de la pregunta actual tienen dulces. */
  peeking: boolean;
  /** Intentos por pregunta. */
  tries: Record<string, number>;
  /** Errores en la ronda. */
  misses: number;
  last: LastSwing | null;
  /** Premio de la ronda. */
  bonus: number;
  /** Aciertos seguidos. */
  run: number;
  score: number;
  candies: number;
  splashes: number;
  firstTry: number;
  attempts: number;
  bestRun: number;
  clean: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
