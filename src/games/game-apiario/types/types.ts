export interface ApiaryAnswer {
  /** Admite HTML en línea (negritas, cursivas…). */
  label: string;
  state: 'success' | 'wrong';
}

export interface ApiaryQuestion {
  id: string;
  question: string;
  answers: ApiaryAnswer[];
  /** Se muestra al acertar. */
  explanation?: string;
}

export interface ApiaryOption {
  text: string;
  ok: boolean;
}

/** Una celda del panal. */
export interface Cell {
  /** Posición en el panal, de arriba abajo y de izquierda a derecha. */
  i: number;
  /** Fila y celda dentro de la fila (desde 0). */
  row: number;
  col: number;
  /** Centro de la celda, en unidades del lado del hexágono. */
  x: number;
  y: number;
}

/** El panal de un tramo: el néctar de cada celda y lo que ya se hizo en él. */
export interface Hive {
  nectar: number[];
  /** Celdas ya cosechadas. */
  taken: boolean[];
  /** Celdas donde hay una abeja, en orden. */
  bees: number[];
  /** Abejas que se pondrán en este panal. */
  size: number;
}

/** Lo que cosechó una abeja al ponerse. */
export interface Harvest {
  cell: number;
  drops: number;
  /** Las gotas que se ven sin contar las celdas tapadas con cera. */
  known: number;
  /** Las celdas que cosechó: la suya y las vecinas que todavía no estaban cosechadas. */
  cells: number[];
  /** Cuántas de ellas estaban tapadas con cera. */
  hidden: number;
}

/** Cómo salió un panal. */
export interface Report {
  panal: number;
  honey: number;
  best: number;
  /** Una mejor colocación (o la misma, si fue la mejor). */
  bestCells: number[];
  perfect: boolean;
  /** Puntos del panal (las gotas y el bono). */
  points: number;
}

/** Un panal ya cosechado. */
export interface Stop {
  panal: number;
  size: number;
  honey: number;
  best: number;
  perfect: boolean;
}

/** Dónde va la partida: el panal y la abeja que toca. */
export interface Journey {
  /** Panal (desde 0) y cuántos hay. */
  panal: number;
  panals: number;
  /** Abeja dentro del panal (desde 0) y cuántas lleva el panal. */
  bee: number;
  size: number;
}

export interface ApiaryResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface ApiarySummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Gotas cosechadas y las que se podían cosechar. */
  honey: number;
  best: number;
  /** Panales con la mejor cosecha posible. */
  perfect: number;
  panals: number;
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'plan' | 'harvest' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'next' | 'cell' | 'summary';

export interface State {
  phase: Phase;
  /** Número de partida: al reiniciar cambia. */
  game: number;
  /** Pregunta en juego (y abeja). */
  at: number;
  options: ApiaryOption[];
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
  /** La pregunta salió a la primera: el panal se destapa entero. */
  clear: boolean;
  hive: Hive;
  /** Celdas tapadas con cera ahora mismo (solo cuentan mientras se escoge la celda). */
  veiled: number[];
  /** La celda escogida, a la espera de «Poner la abeja». */
  pick: number | null;
  /** Lo que cosechó la última abeja. */
  harvest: Harvest | null;
  /** Cómo salió el panal, cuando la abeja fue la última. */
  report: Report | null;
  stops: Stop[];
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
