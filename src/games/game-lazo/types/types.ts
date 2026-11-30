export interface LazoAnswer {
  /** Texto de la respuesta. Admite HTML básico (`<strong>`, `<em>`). */
  label: string;
  state: 'success' | 'wrong';
}

export interface LazoQuestion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Enunciado. Admite HTML básico. */
  question: string;
  /** De 2 a 4 respuestas, con una correcta. Salen revueltas. */
  answers: LazoAnswer[];
  /** Opcional: se muestra al acertar y en el repaso. */
  explanation?: string;
}

export interface LazoOption {
  text: string;
  ok: boolean;
}

/** `rhythm`: se salta a tiempo; `calm`: salta sola, con una probabilidad a la vista. */
export type Mode = 'rhythm' | 'calm';

export type Speed = 'soft' | 'light' | 'fire';

/** La cuerda en movimiento. */
export interface Rope {
  /** Cuándo empezó (según `performance.now`). */
  start: number;
  /** Cuándo pasa por los pies, una por vuelta. */
  passes: number[];
  /** En «sin ritmo», lo que ya se sabe de cada vuelta; con ritmo, `null`. */
  auto: boolean[] | null;
}

/** Una tanda ya terminada. */
export interface Tanda {
  mode: Mode;
  /** Saltos que le salieron. */
  jumps: number;
  /** Completó la tanda. */
  full: boolean;
  /** El salto de repuesto lo salvó de un tropiezo. */
  saved: boolean;
  points: number;
  /** Parte de los puntos que vino de completar varias tandas seguidas. */
  bonus: number;
}

export interface LazoResult {
  result: boolean;
  /** Id de la pregunta. */
  question: string;
  /** Texto de la respuesta elegida. */
  option: string;
  /** Cuántas veces se ha respondido esta pregunta. */
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface LazoSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Saltos que salieron. */
  jumps: number;
  /** Tandas jugadas. */
  rounds: number;
  /** Tandas completas. */
  completed: number;
  /** Más saltos seguidos sin tropezar. */
  bestRun: number;
  /** El premio (1 es el mayor). */
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'ready' | 'jump' | 'result' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'start' | 'leap' | 'flight' | 'next' | 'summary';

/** Lo que se grita tras cada vuelta: el número del salto o que se salvó. */
export type Call = number | 'saved' | null;

export interface State {
  phase: Phase;
  /** Cambia al reiniciar: vuelve a montar la escena. */
  game: number;
  /** Pregunta actual. */
  at: number;
  /** Las respuestas de la pregunta, ya revueltas. */
  options: LazoOption[];
  /** Respuestas descartadas. */
  crossed: number[];
  /** La respuesta equivocada que se acaba de elegir. */
  slip: number | null;
  mode: Mode;
  /** Esta tanda perdona un tropiezo. */
  spare: boolean;
  rope: Rope | null;
  /** Cómo va cada vuelta de la tanda: `true`, saltó. */
  marks: boolean[];
  call: Call;
  /** La última tanda. */
  tanda: Tanda | null;
  /** El último acierto. */
  last: { text: string; points: number } | null;
  /** Sube con cada paso mostrado. */
  turn: number;
  tries: Record<string, number>;
  /** Respuestas correctas seguidas. */
  run: number;
  /** Tandas completas seguidas. */
  streak: number;
  /** Saltos seguidos sin tropezar. */
  chain: number;
  score: number;
  firstTry: number;
  attempts: number;
  jumps: number;
  rounds: number;
  completed: number;
  bestRun: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
