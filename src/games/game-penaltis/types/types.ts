export interface PenaltisAnswer {
  /** Texto de la respuesta. Admite HTML básico (`<strong>`, `<em>`). */
  label: string;
  state: 'success' | 'wrong';
}

export interface PenaltisQuestion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Enunciado. Admite HTML básico. */
  question: string;
  /** De 2 a 4 respuestas, con una correcta. Salen revueltas. */
  answers: PenaltisAnswer[];
  /** Opcional: se muestra al acertar y en el repaso. */
  explanation?: string;
}

/** Un tramo de preguntas: los cobros de una tanda. El juego las arma solo. */
export interface Tanda {
  id: string;
  questions: PenaltisQuestion[];
}

export interface PenaltisOption {
  text: string;
  ok: boolean;
}

/** Las zonas del arco: ángulos (`h`), rasos (`l`) y el centro. */
export type Zone = 'hl' | 'c' | 'hr' | 'll' | 'lr';

export type Column = 'left' | 'center' | 'right';

export type Outcome = 'goal' | 'saved' | 'post';

export interface Shot {
  id: number;
  zone: Zone;
  /** Hacia dónde se lanza el arquero. */
  dive: Column;
  outcome: Outcome;
}

export interface PenaltisResult {
  result: boolean;
  /** Id de la pregunta. */
  question: string;
  /** Texto de la respuesta elegida. */
  option: string;
  /** Cuántas veces se ha respondido esta pregunta. */
  attempts: number;
  points: number;
}

export interface PenaltisSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  goals: number;
  /** Cobros hechos (uno por pregunta acertada). */
  kicks: number;
  bestRun: number;
  /** Tandas ganadas al arquero, de `tandas`. */
  won: number;
  tandas: number;
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'ask' | 'wrong' | 'aim' | 'shot' | 'result' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'zone' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar: vuelve a montar la cancha. */
  game: number;
  /** Tanda actual. */
  at: number;
  /** Pregunta de la tanda. */
  kick: number;
  /** Las respuestas de la pregunta, ya revueltas. */
  options: PenaltisOption[];
  /** Respuestas descartadas. */
  crossed: number[];
  /** La respuesta equivocada que se acaba de elegir. */
  slip: number | null;
  /** Hacia dónde se inclina el arquero antes del cobro. */
  lean: Column;
  shot: Shot | null;
  /** Número del último disparo. */
  shots: number;
  /** El cobro de oro: gol seguro. */
  golden: boolean;
  /** Cómo terminó cada cobro de la tanda (`null`: aún no). */
  marks: (Outcome | null)[];
  /** Goles y puntos del arquero en la tanda. */
  goals: number;
  stops: number;
  /** El último acierto. */
  last: { text: string; points: number } | null;
  /** Puntos del último gol y premio por ganar la tanda. */
  goalPoints: number;
  bonus: number;
  /** Sube con cada paso mostrado. */
  turn: number;
  tries: Record<string, number>;
  run: number;
  score: number;
  firstTry: number;
  attempts: number;
  totalGoals: number;
  kicks: number;
  bestRun: number;
  won: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
