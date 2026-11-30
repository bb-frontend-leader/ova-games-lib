export interface CanicasAnswer {
  /** Texto de la respuesta. Admite HTML básico (`<strong>`, `<em>`). */
  label: string;
  state: 'success' | 'wrong';
}

export interface CanicasQuestion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Enunciado. Admite HTML básico. */
  question: string;
  /** De 2 a 4 respuestas, con una correcta. Salen revueltas. */
  answers: CanicasAnswer[];
  /** Opcional: se muestra al acertar y en el repaso. */
  explanation?: string;
}

export interface CanicasOption {
  text: string;
  ok: boolean;
}

export type Color = 'red' | 'blue' | 'green' | 'purple' | 'orange' | 'teal' | 'gold';

export interface Marble {
  id: string;
  color: Color;
  x: number;
  y: number;
  /** Quedó fuera del ruedo con el último tiro. */
  out?: boolean;
}

export interface Shot {
  id: number;
  big: boolean;
  /** Orden de las bolas en cada cuadro; la primera es la tiradora. */
  ids: string[];
  /** Posiciones `[x, y, x, y, …]` a 60 cuadros por segundo. */
  frames: number[][];
  /** Lo que dura la rodada. */
  ms: number;
  /** Cómo quedan las canicas. */
  marbles: Marble[];
}

/** Lo que dio un tiro. */
export interface Haul {
  count: number;
  points: number;
  gold: boolean;
  /** Premio por vaciar el ruedo (0 si quedaron canicas). */
  cleared: number;
}

export type Mood = 'idle' | 'focus' | 'cheer' | 'sad';

export interface CanicasResult {
  result: boolean;
  /** Id de la pregunta. */
  question: string;
  /** Texto de la respuesta elegida. */
  option: string;
  /** Cuántas veces se ha respondido esta pregunta. */
  attempts: number;
  points: number;
}

export interface CanicasSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Canicas sacadas del ruedo. */
  marbles: number;
  /** Las que más salieron con un solo tiro. */
  bestShot: number;
  bestRun: number;
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'ask' | 'wrong' | 'aim' | 'roll' | 'result' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'aim' | 'roll' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar: vuelve a montar el ruedo. */
  game: number;
  /** Pregunta actual. */
  at: number;
  /** Las respuestas de la pregunta, ya revueltas. */
  options: CanicasOption[];
  /** Respuestas descartadas. */
  crossed: number[];
  /** La respuesta equivocada que se acaba de elegir. */
  slip: number | null;
  marbles: Marble[];
  /** Cuántas veces se ha llenado el ruedo. */
  rack: number;
  shot: Shot | null;
  shots: number;
  /** Tiro con el bolón. */
  big: boolean;
  /** Dirección en grados (0 al frente, negativo a la izquierda) y fuerza de 1 a 100. */
  angle: number;
  power: number;
  /** El último acierto. */
  last: { text: string; points: number } | null;
  haul: Haul | null;
  /** Sube con cada paso mostrado. */
  turn: number;
  tries: Record<string, number>;
  run: number;
  score: number;
  firstTry: number;
  attempts: number;
  /** Las canicas ganadas, en orden. */
  bag: Color[];
  bestShot: number;
  bestRun: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
