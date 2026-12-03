export interface RiverAnswer {
  /** Admite HTML en línea (negritas, cursivas…). */
  label: string;
  state: 'success' | 'wrong';
}

export interface RiverQuestion {
  id: string;
  question: string;
  answers: RiverAnswer[];
  /** Se muestra al acertar. */
  explanation?: string;
}

export interface RiverOption {
  text: string;
  ok: boolean;
}

/** El brazo de una isla: 0 el del norte y 1 el del sur. */
export type Side = 0 | 1;

export interface Arm {
  /** Metros de agua. */
  depth: number;
  /** Su muelle tiene una caja. */
  cargo: boolean;
  /** El agua turbia no deja ver cuánto hay. */
  hidden: boolean;
}

export type Island = [Arm, Arm];

/** Lo que pasó al rodear una isla. */
export interface Leg {
  side: Side;
  /** Agua que necesitaba el barco al entrar al brazo. */
  draft: number;
  grounded: boolean;
  /** El remolcador lo sacó sin perder la carga. */
  towed: boolean;
  /** Cajas que hubo que dejar. */
  lost: number;
  /** Subió la caja del muelle. */
  loaded: boolean;
  /** Cajas a bordo al salir del brazo. */
  load: number;
}

export interface Trip {
  legs: Leg[];
  /** Cajas que llegan al puerto. */
  delivered: number;
  /** Veces que encalló. */
  grounded: number;
  /** Remolcadores usados. */
  used: number;
}

export interface Report extends Trip {
  port: string;
  /** La mayor carga que se podía entregar y una ruta que la consigue. */
  best: number;
  bestRoute: Side[];
  /** Entregó la mayor carga sin encallar. */
  perfect: boolean;
  points: number;
}

/** Un tramo ya navegado. */
export interface Stop {
  voyage: number;
  port: string;
  delivered: number;
  best: number;
  grounded: number;
  perfect: boolean;
}

/** Dónde va el viaje en un tramo. */
export interface Journey {
  /** Viaje (desde 0) y cuántos hay. */
  voyage: number;
  voyages: number;
  /** Tramo dentro del viaje (desde 0). */
  index: number;
  /** Los puertos de este viaje, en orden. */
  ports: string[];
  from: string;
  port: string;
}

export interface RiverResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface RiverSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Cajas entregadas y las que se podían entregar. */
  delivered: number;
  cargo: number;
  /** Tramos con la carga completa. */
  perfect: number;
  /** Veces que encalló. */
  grounded: number;
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'right' | 'plan' | 'sail' | 'port' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'next' | 'map' | 'skip' | 'summary';

export interface State {
  phase: Phase;
  /** Número de partida: al reiniciar cambia. */
  game: number;
  /** Pregunta en juego (y tramo). */
  at: number;
  options: RiverOption[];
  crossed: number[];
  /** La respuesta equivocada que se está viendo. */
  slip: number | null;
  last: { text: string; points: number; bonus: number } | null;
  /** Cambia con cada paso: sirve para la pausa contra dobles toques. */
  turn: number;
  tries: Record<string, number>;
  /** Aciertos a la primera seguidos. */
  streak: number;
  score: number;
  firstTry: number;
  attempts: number;
  /** El tramo se ve completo: la pregunta salió a la primera. */
  clear: boolean;
  tugs: number;
  /** La racha acaba de traer un remolcador. */
  towed: boolean;
  /** Las islas del tramo (`null` mientras está bajo la niebla). */
  islands: Island[] | null;
  /** El brazo escogido en cada isla. */
  route: (Side | null)[];
  /** El recorrido que se está navegando o que acaba de terminar. */
  report: Report | null;
  stops: Stop[];
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
