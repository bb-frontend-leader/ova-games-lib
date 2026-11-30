export interface ArgollaOption {
  /** El texto de la respuesta (admite HTML escrito por quien hace el curso). */
  label: string;
  state: 'success' | 'wrong';
}

export interface ArgollaQuestion {
  id: string;
  question: string;
  /** De 2 a 4 opciones, una sola correcta: cada una es una argolla. */
  options: ArgollaOption[];
  /** Se muestra al acertar. */
  explanation?: string;
}

export interface ArgollaRound {
  id: string;
  title: string;
  /** De 3 a 6 preguntas: una argolla ganada por cada una. */
  questions: ArgollaQuestion[];
  /** Se muestra al terminar la carrera. */
  explanation?: string;
}

export interface ArgollaResult {
  result: boolean;
  /** Id de la pregunta. */
  question: string;
  /** Id de la ronda. */
  round: string;
  /** Texto de la opción elegida. */
  option: string;
  /** Cuántas veces se ha respondido esta pregunta. */
  attempts: number;
  /** Puntos que dio la respuesta (incluye el premio de pulso). */
  points: number;
}

export interface ArgollaSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Argollas ensartadas con buen pulso. */
  steady: number;
  bestRun: number;
  /** Rondas sin respuestas equivocadas. */
  clean: number;
  rank: 1 | 2 | 3 | 4;
}

/** Cómo salió el pulso: a tiempo, antes de tiempo o sin pulsar. */
export type Press = 'clean' | 'early' | 'none';

export type Phase = 'ask' | 'run' | 'hit' | 'miss' | 'won' | 'done';

export interface LastAnswer {
  id: string;
  option: number;
  points: number;
  /** `null` cuando la carrera se resolvió sin movimiento (no hay premio de pulso). */
  press: Press | null;
}

export type FocusTarget = 'option' | 'strike' | 'continue' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar: vuelve a montar el escenario. */
  game: number;
  /** Ronda actual. */
  at: number;
  /** Preguntas pendientes de la ronda; la primera es la que está en pantalla. */
  queue: string[];
  /** Orden de las argollas: índices de las opciones. */
  order: number[];
  /** Opciones descartadas por el pregonero. */
  ruled: number[];
  /** Sube con cada pregunta mostrada. */
  turn: number;
  /** Argolla elegida (posición en `order`). */
  aim: number | null;
  /** El pulso de la carrera en curso. */
  press: Press | null;
  /** El caballo va a paso fino: más despacio y con más margen. */
  smooth: boolean;
  helpUsed: boolean;
  tries: Record<string, number>;
  misses: number;
  last: LastAnswer | null;
  bonus: number;
  run: number;
  score: number;
  steady: number;
  firstTry: number;
  attempts: number;
  bestRun: number;
  clean: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
