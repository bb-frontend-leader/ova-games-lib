export interface SancochoAnswer {
  /** Texto de la respuesta. Admite HTML básico (`<strong>`, `<em>`). */
  label: string;
  state: 'success' | 'wrong';
}

export interface SancochoQuestion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Enunciado. Admite HTML básico. */
  question: string;
  /** De 2 a 4 respuestas, con una correcta. Salen revueltas. */
  answers: SancochoAnswer[];
  /** Opcional: se muestra al acertar y en el repaso. */
  explanation?: string;
}

export interface SancochoOption {
  text: string;
  ok: boolean;
}

export type IngredientId =
  | 'yuca'
  | 'mazorca'
  | 'gallina'
  | 'platano'
  | 'papa'
  | 'ahuyama'
  | 'cebolla'
  | 'tomate'
  | 'cilantro';

/** 0: demora mucho; 1: demora un rato; 2: se cocina rápido. También es el momento de la receta. */
export type Stage = 0 | 1 | 2;

export type Timing = 'point' | 'early' | 'late';

/** Lo que dejó echar un ingrediente. */
export interface Serving {
  ingredient: IngredientId;
  timing: Timing;
  /** Puntos por el fuego y premio por echarlo en su momento. */
  firePoints: number;
  bonus: number;
}

export interface Toss {
  id: number;
  ingredient: IngredientId;
  /** Puesto del ingrediente en la hoja: de ahí sale volando. */
  slot: number;
}

export type Mood = 'idle' | 'happy' | 'worried' | 'cheer';

export interface SancochoResult {
  result: boolean;
  /** Id de la pregunta. */
  question: string;
  /** Texto de la respuesta elegida. */
  option: string;
  /** Cuántas veces se ha respondido esta pregunta. */
  attempts: number;
  points: number;
}

export interface SancochoSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Ingredientes que entraron en su momento. */
  onPoint: number;
  bestRun: number;
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'ask' | 'wrong' | 'pick' | 'toss' | 'result' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'pick' | 'toss' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar: vuelve a montar la escena. */
  game: number;
  /** Pregunta actual. */
  at: number;
  /** Las respuestas de la pregunta, ya revueltas. */
  options: SancochoOption[];
  /** Respuestas descartadas. */
  crossed: number[];
  /** La respuesta equivocada que se acaba de elegir. */
  slip: number | null;
  /** Fuerza del fuego: 1 (brasas) a 3 (vivo). */
  fire: number;
  /** El fuego cambió con la última respuesta. */
  fireMoved: boolean;
  /** Los ingredientes que se pueden echar. */
  offer: IngredientId[];
  /** Los que ya están en la olla, en orden. */
  pot: IngredientId[];
  toss: Toss | null;
  tosses: number;
  /** El último acierto. */
  last: { text: string; points: number } | null;
  serving: Serving | null;
  /** Sube con cada paso mostrado. */
  turn: number;
  tries: Record<string, number>;
  run: number;
  score: number;
  firstTry: number;
  attempts: number;
  onPoint: number;
  /** Suma del fuego con que entró cada ingrediente. */
  heat: number;
  bestRun: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
