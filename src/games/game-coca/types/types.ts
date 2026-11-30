export interface CocaAnswer {
  /** Texto de la respuesta. Admite HTML básico (`<strong>`, `<em>`). */
  label: string;
  state: 'success' | 'wrong';
}

export interface CocaQuestion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Enunciado. Admite HTML básico. */
  question: string;
  /** De 2 a 4 respuestas, con una correcta. Salen revueltas. */
  answers: CocaAnswer[];
  /** Opcional: se muestra al acertar y en el repaso. */
  explanation?: string;
}

export interface CocaOption {
  text: string;
  ok: boolean;
}

/** La jugada: cuanto más difícil, más golpes de ritmo pide y más puntos da. */
export type TrickId = 'single' | 'double' | 'world';

/** Con ritmo: la bola se mece y hay que jalar a tiempo. Sin ritmo: se lanza de una, con una probabilidad. */
export type Mode = 'rhythm' | 'calm';

/** Un lanzamiento. */
export interface Throw {
  trick: TrickId;
  mode: Mode;
  /** Encajó en el palo. */
  caught: boolean;
  /** Llevaba pulso firme. */
  steady: boolean;
  /** El ángulo del que salió la bola, en grados desde la vertical. */
  angle: number;
  points: number;
  /** Parte de los puntos que vino de encajar seguido. */
  bonus: number;
}

export interface CocaResult {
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

export interface CocaSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Lanzamientos hechos. */
  throws: number;
  /** Veces que la bola encajó. */
  catches: number;
  /** Vueltas al mundo encajadas. */
  worlds: number;
  /** Más encajadas seguidas. */
  bestStreak: number;
  /** El premio (1 es el mayor). */
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'aim' | 'swing' | 'flight' | 'result' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'trick' | 'pull' | 'flight' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar: vuelve a montar la escena. */
  game: number;
  /** Pregunta actual. */
  at: number;
  /** Las respuestas de la pregunta, ya revueltas. */
  options: CocaOption[];
  /** Respuestas descartadas. */
  crossed: number[];
  /** La respuesta equivocada que se acaba de elegir. */
  slip: number | null;
  /** La forma de lanzar elegida. */
  mode: Mode;
  /** La jugada en curso (o la última). */
  trick: TrickId;
  /** Golpes de ritmo que van. */
  beat: number;
  /** Cuándo empezó el vaivén (`performance.now()`). */
  swingAt: number;
  /** El lanzamiento en el aire (o el último). */
  shot: Throw | null;
  /** El próximo lanzamiento lleva pulso firme. */
  steady: boolean;
  /** El último acierto. */
  last: { text: string; points: number } | null;
  /** Sube con cada paso mostrado. */
  turn: number;
  tries: Record<string, number>;
  /** Respuestas correctas seguidas. */
  run: number;
  /** Encajadas seguidas. */
  streak: number;
  score: number;
  firstTry: number;
  attempts: number;
  throws: number;
  catches: number;
  worlds: number;
  bestStreak: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
