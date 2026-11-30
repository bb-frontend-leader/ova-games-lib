export interface YermisAnswer {
  /** Texto de la respuesta. Admite HTML básico (`<strong>`, `<em>`). */
  label: string;
  state: 'success' | 'wrong';
}

export interface YermisQuestion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Enunciado. Admite HTML básico. */
  question: string;
  /** De 2 a 4 respuestas, con una correcta. Salen revueltas. */
  answers: YermisAnswer[];
  /** Opcional: se muestra al acertar y en el repaso. */
  explanation?: string;
}

export interface YermisOption {
  text: string;
  ok: boolean;
}

/** A qué altura va la pelota: a la cabeza, al pecho o a los pies. */
export type Height = 'high' | 'chest' | 'low';

/** Lo que se puede hacer: cada movida sirve para una sola altura. */
export type Move = 'duck' | 'catch' | 'jump';

/** El pelotazo que viene: el brazo puede engañar; la mirada no. */
export interface Pitch {
  arm: Height;
  look: Height;
}

/** Un pelotazo ya resuelto. */
export interface Throw extends Pitch {
  move: Move;
  /** Se libró: la esquivó o la atajó. */
  safe: boolean;
  /** Tapas que suben a la torre. */
  caps: number;
  points: number;
  /** Parte de los puntos que vino de librarse varias veces seguidas. */
  bonus: number;
}

export interface YermisResult {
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

export interface YermisSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Pelotazos recibidos. */
  throws: number;
  /** Veces que se libró. */
  dodges: number;
  /** Pelotazos atajados. */
  catches: number;
  /** Más veces seguidas sin que lo poncharan. */
  bestStreak: number;
  /** El premio (1 es el mayor). */
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'dodge' | 'throw' | 'result' | 'yermis' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'move' | 'flight' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar: vuelve a montar la escena. */
  game: number;
  /** Pregunta actual. */
  at: number;
  /** Las respuestas de la pregunta, ya revueltas. */
  options: YermisOption[];
  /** Respuestas descartadas. */
  crossed: number[];
  /** La respuesta equivocada que se acaba de elegir. */
  slip: number | null;
  /** Tapas puestas en la torre. */
  stacked: number;
  /** Tapas que quedaron en el suelo porque lo poncharon. */
  pending: number;
  /** El pelotazo que viene. */
  pitch: Pitch | null;
  /** El pelotazo en el aire (o el último). */
  shot: Throw | null;
  /** Un compañero avisa qué hacer en este pelotazo. */
  tip: boolean;
  /** El último acierto. */
  last: { text: string; points: number } | null;
  /** Sube con cada paso mostrado. */
  turn: number;
  tries: Record<string, number>;
  /** Respuestas correctas seguidas. */
  run: number;
  /** Veces seguidas librándose. */
  streak: number;
  score: number;
  firstTry: number;
  attempts: number;
  throws: number;
  dodges: number;
  catches: number;
  bestStreak: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
