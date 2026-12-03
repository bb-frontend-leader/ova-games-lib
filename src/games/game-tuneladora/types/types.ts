export interface TunnelAnswer {
  /** Admite HTML en línea (negritas, cursivas…). */
  label: string;
  state: 'success' | 'wrong';
}

export interface TunnelQuestion {
  id: string;
  question: string;
  answers: TunnelAnswer[];
  /** Se muestra al acertar. */
  explanation?: string;
}

export interface TunnelOption {
  text: string;
  ok: boolean;
}

/** Lo que hay en un punto de la montaña. */
export type Ground = 'soil' | 'rock' | 'water' | 'sample';

/** Un punto del dibujo: la `y` crece hacia abajo. */
export interface Point {
  x: number;
  y: number;
}

/** Subir (-1), seguir (0) o bajar (1): la tuneladora solo cambia un nivel por anillo. */
export type Move = -1 | 0 | 1;

/** Por qué se puede, o no, hacer un movimiento. */
export type Way = 'open' | 'edge' | 'exit' | 'end';

/** Cuánto terreno muestra el radar. */
export type Radar = 'full' | 'short';

/** Un tramo de montaña: una columna por anillo, de arriba abajo. */
export interface Stretch {
  /** Nivel donde empieza la máquina. */
  start: number;
  cells: Ground[][];
  /** Nivel de la salida (solo en el último tramo). */
  exit: number | null;
}

/** Un tramo ya excavado: el terreno y los niveles por donde pasó la máquina. */
export interface Dug {
  stretch: Stretch;
  route: number[];
}

export interface TunnelResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface TunnelSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Metros de túnel. */
  length: number;
  /** Tramos excavados sin tocar roca ni agua. */
  clean: number;
  /** Muestras recogidas y muestras que había. */
  samples: number;
  found: number;
  /** Veces que se tocó roca dura o agua. */
  rock: number;
  water: number;
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'right' | 'steer' | 'move' | 'dug' | 'drive' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'next' | 'steer' | 'summary';

export interface State {
  phase: Phase;
  /** Número de partida: al reiniciar cambia. */
  game: number;
  /** Pregunta en juego (y tramo en excavación). */
  at: number;
  options: TunnelOption[];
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
  /** Los tramos anteriores. */
  done: Dug[];
  /** El tramo actual y por dónde va la máquina en él. */
  stretch: Stretch;
  route: number[];
  radar: Radar;
  /** Puntos del tramo recién terminado (sin contar las muestras). */
  prize: number;
  clean: number;
  samples: number;
  rock: number;
  water: number;
  /** Los vehículos ya cruzaron el túnel. */
  arrived: boolean;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
