export interface GolosaAnswer {
  /** Texto de la respuesta. Admite HTML básico (`<strong>`, `<em>`). */
  label: string;
  state: 'success' | 'wrong';
}

export interface GolosaQuestion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Enunciado. Admite HTML básico. */
  question: string;
  /** De 2 a 4 respuestas, con una correcta. Salen revueltas. */
  answers: GolosaAnswer[];
  /** Opcional: se muestra al acertar y en el repaso. */
  explanation?: string;
}

/** Un tramo de preguntas: las casillas de una golosa, de abajo hacia arriba. El juego las arma solo. */
export interface Golosa {
  id: string;
  questions: GolosaQuestion[];
}

export interface GolosaSquare {
  text: string;
  ok: boolean;
}

export interface GolosaResult {
  result: boolean;
  /** Id de la pregunta. */
  question: string;
  /** Texto de la respuesta pisada. */
  option: string;
  /** Cuántas veces se ha saltado en esta pregunta. */
  attempts: number;
  points: number;
}

export interface GolosaSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Casillas recordadas al bajar, de `recallable`. */
  remembered: number;
  recallable: number;
  bestRun: number;
  /** Subidas sin pisar ninguna equivocada. */
  clean: number;
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'ask' | 'wrong' | 'sky' | 'recall' | 'home' | 'done';

export type FocusTarget = 'square' | 'continue' | 'sky' | 'chip' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar: vuelve a montar la golosa. */
  game: number;
  /** Golosa actual. */
  at: number;
  /** Las casillas de cada nivel, ya revueltas. */
  layout: GolosaSquare[][];
  /** Casillas subidas: el nivel que se está jugando. */
  level: number;
  /** La casilla pisada en cada nivel subido. */
  path: number[];
  /** La casilla equivocada que se acaba de pisar. */
  slip: number | null;
  /** Casillas tachadas, como «nivel-casilla». */
  crossed: string[];
  /** Dónde cayó la piedrita. */
  stone: string | null;
  /** El nivel que se está recordando al bajar. */
  recallAt: number;
  /** Las respuestas que se ofrecen al recordar. */
  chips: string[];
  /** Si se recordó cada nivel (`null`: aún no). */
  recalled: (boolean | null)[];
  /** El último recuerdo, para comentarlo. */
  echo: { ok: boolean; level: number } | null;
  /** Sube con cada paso mostrado. */
  turn: number;
  helpUsed: boolean;
  tries: Record<string, number>;
  misses: number;
  /** El último acierto: id de la pregunta y puntos. */
  last: { id: string; points: number } | null;
  /** Premio por subir sin errores. */
  skyBonus: number;
  run: number;
  score: number;
  firstTry: number;
  attempts: number;
  remembered: number;
  bestRun: number;
  clean: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
