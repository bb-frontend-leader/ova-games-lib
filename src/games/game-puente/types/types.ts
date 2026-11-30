export interface PuenteAnswer {
  label: string;
  state: 'success' | 'wrong';
}

export interface PuenteQuestion {
  id: string;
  question: string;
  answers: PuenteAnswer[];
  explanation?: string;
}

export interface PuenteOption {
  text: string;
  ok: boolean;
}

export type Material = 'steel' | 'wood';

/** Cuánto trabaja una barra: bajo, medio o alto. */
export type Effort = 1 | 2 | 3;

/** Diagonal que sube, diagonal que baja y viga de arriba (de izquierda a derecha). */
export type SlotKind = 'rise' | 'fall' | 'top';

/** Cómo trabaja la barra con la carga encima: se aprieta, se estira o casi nada. */
export type Stress = 'push' | 'pull' | 'none';

/** Un hueco de la cercha. */
export interface Slot {
  id: number;
  kind: SlotKind;
  /** Tramo (diagonales) o posición (vigas de arriba), desde la izquierda. */
  panel: number;
  /** Número con el que se nombra, desde 1. */
  n: number;
  effort: Effort;
  stress: Stress;
}

export interface Piece {
  material: Material;
  /** Ya estaba montada cuando empezó la obra. */
  preset?: boolean;
}

export type Pieces = (Piece | null)[];

export type VehicleId = 'moto' | 'carro' | 'chiva' | 'volqueta' | 'mula';

/** Lo que pasó con la viga ganada. */
export interface Placement {
  /** Nulo si no había dónde ponerla y quedó de repuesto. */
  slot: number | null;
  material: Material;
  /** El hueco cuya madera cambió la cuadrilla por acero (cada tres aciertos seguidos a la primera). */
  reinforced: number | null;
  /** Premio de la cuadrilla cuando no hay nada que reforzar. */
  bonus: number;
  points: number;
}

export interface PuenteResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface PuenteSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Vehículos que cruzaron en la prueba de carga. */
  passed: number;
  /** Toneladas que aguanta el puente. */
  capacity: number;
  steel: number;
  wood: number;
  /** Cruzaron todos. */
  approved: boolean;
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'place' | 'result' | 'test' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'slot' | 'next' | 'send' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar, para montar de nuevo la escena. */
  game: number;
  at: number;
  options: PuenteOption[];
  crossed: number[];
  slip: number | null;
  pieces: Pieces;
  /** La viga que cuelga de la grúa. */
  hand: Material | null;
  placed: Placement | null;
  last: { text: string; points: number } | null;
  turn: number;
  tries: Record<string, number>;
  /** Respuestas seguidas acertadas a la primera. */
  run: number;
  score: number;
  firstTry: number;
  attempts: number;
  /** Prueba de carga: vehículos que ya cruzaron, si uno va en camino y si alguno no pudo. */
  passed: number;
  driving: boolean;
  failed: boolean;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
