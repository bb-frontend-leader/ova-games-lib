export interface TuberiaOption {
  /** Texto de la respuesta. Admite HTML básico (`<strong>`, `<em>`). */
  label: string;
  state: 'success' | 'wrong';
}

export interface TuberiaQuestion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Enunciado. Admite HTML básico. */
  question: string;
  /** De 2 a 4 opciones, con una correcta. Salen revueltas. */
  options: TuberiaOption[];
  /** Se muestra al acertar y en el repaso. Admite HTML básico. */
  explanation?: string;
}

/** Una finca: cada pregunta entrega una de las piezas que faltan para llevarle el agua. */
export interface TuberiaRound {
  id: string;
  title: string;
  /** De 3 a 6 preguntas. */
  questions: TuberiaQuestion[];
  /** Se muestra cuando el agua llega. Admite HTML básico. */
  explanation?: string;
}

export interface TuberiaResult {
  result: boolean;
  /** Id de la pregunta. */
  question: string;
  /** Id de la ronda. */
  round: string;
  /** Texto de la opción elegida. */
  option: string;
  /** Intentos con esta pregunta, contando este. */
  attempts: number;
  /** Puntos ganados con la respuesta (sin contar la instalación ni el premio de la ronda). */
  points: number;
}

export interface TuberiaSummary {
  score: number;
  /** Preguntas de la partida. */
  total: number;
  /** Preguntas acertadas en el primer intento. */
  firstTry: number;
  attempts: number;
  /** Piezas que encajaron en el primer intento. */
  fitted: number;
  /** La mayor cantidad de preguntas acertadas seguidas. */
  bestRun: number;
  /** Rondas sin respuestas equivocadas. */
  clean: number;
  rank: 1 | 2 | 3 | 4;
}

/** Los lados de una casilla, en el sentido del reloj: arriba, derecha, abajo, izquierda. */
export type Side = 0 | 1 | 2 | 3;

export type Shape = 'straight' | 'elbow';

/** Una casilla del recorrido: el agua entra por un lado y sale por otro. */
export interface Cell {
  col: number;
  row: number;
  from: Side;
  to: Side;
}

export type Phase = 'ask' | 'place' | 'laying' | 'wrong' | 'won' | 'done';

export interface LastAnswer {
  /** Id de la pregunta. */
  id: string;
  /** Posición en `options` de la que se eligió. */
  option: number;
  points: number;
}

export type FocusTarget = 'option' | 'rotate' | 'continue' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Partidas empezadas. */
  game: number;
  /** Ronda actual. */
  at: number;
  /** Preguntas pendientes: la primera es la que se muestra. */
  queue: string[];
  /** Orden en que salen las opciones (posiciones en `options`). */
  order: number[];
  /** Opciones que descartó el fontanero (posiciones en `options`). */
  ruled: number[];
  /** Cuenta de preguntas mostradas. */
  turn: number;
  /** El recorrido de la tubería, desde el nacimiento hasta la finca. */
  route: Cell[];
  /** Casillas del recorrido (posiciones en `route`) a las que les falta la pieza. */
  gaps: number[];
  /** Huecos ya instalados. */
  placed: number[];
  /** Cuartos de vuelta que lleva la pieza en la mano (se acumulan, para que gire siempre hacia el mismo lado). */
  turns: number;
  /** El último intento de instalar que no encajó. */
  leak: { index: number; n: number } | null;
  /** La pieza en la mano ya falló alguna vez. */
  missedFit: boolean;
  /** Ya se pidió consejo en esta ronda. */
  helpUsed: boolean;
  /** Intentos por pregunta. */
  tries: Record<string, number>;
  /** Respuestas equivocadas en la ronda. */
  misses: number;
  last: LastAnswer | null;
  /** Premio de la ronda. */
  bonus: number;
  /** Aciertos seguidos. */
  run: number;
  score: number;
  fitted: number;
  firstTry: number;
  attempts: number;
  bestRun: number;
  clean: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
