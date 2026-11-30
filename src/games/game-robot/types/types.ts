export interface RobotAnswer {
  /** Admite HTML en línea (negritas, cursivas…). */
  label: string;
  state: 'success' | 'wrong';
}

export interface RobotQuestion {
  id: string;
  question: string;
  answers: RobotAnswer[];
  /** Se muestra al acertar. */
  explanation?: string;
}

export interface RobotOption {
  text: string;
  ok: boolean;
}

export type Theme = 'coffee' | 'flowers' | 'library' | 'hospital' | 'lab';

/** Hacia dónde mira el robot: 0 arriba, 1 derecha, 2 abajo, 3 izquierda. */
export type Heading = 0 | 1 | 2 | 3;

/** Giro visto desde el robot: -1 a su izquierda, 1 a su derecha. */
export type Turn = 1 | -1;

export interface Cell {
  x: number;
  y: number;
}

/** Una instrucción del recorrido que se sabe que funciona. */
export type Move = { kind: 'move'; cells: number } | { kind: 'turn'; turn: Turn };

/** Una instrucción puesta en el programa. `block` es cuál de los bloques ganados usa. */
export type Step = { key: number } & ({ kind: 'move'; block: number } | { kind: 'turn'; turn: Turn });

export interface Mission {
  theme: Theme;
  start: Cell;
  heading: Heading;
  goal: Cell;
  /** Casillas ocupadas. */
  walls: Cell[];
  /** Casillas que avanza cada bloque, en el orden en que se ganan: uno por pregunta de la misión. */
  blocks: number[];
  /** Un programa que llega: de él salen las pistas. */
  solution: Move[];
}

/** Cómo terminó un programa: llegó, se salió, chocó o acabó en otra casilla. */
export type Ending = 'goal' | 'edge' | 'wall' | 'short';

/** Un movimiento del robot para dibujarlo. `angle` se acumula, así cada giro va por el lado corto. */
export interface Frame extends Cell {
  step: number;
  kind: 'turn' | 'move' | 'bump';
  angle: number;
}

export interface Run {
  end: Ending;
  /** El paso del programa donde falló; si falló al terminar, el último. */
  at: number;
  frames: Frame[];
  /** Las casillas pisadas, empezando por la de salida. */
  path: Cell[];
}

export interface RobotResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface RobotSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  missions: number;
  /** Misiones que salieron en la primera ejecución. */
  clean: number;
  /** Veces que se ejecutó un programa. */
  runs: number;
  hints: number;
  /** Bloques dorados: preguntas acertadas a la primera. */
  gold: number;
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'earned' | 'build' | 'run' | 'crash' | 'arrived' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'next' | 'palette' | 'step' | 'run' | 'summary';

export interface State {
  phase: Phase;
  /** Número de partida: al reiniciar cambia. */
  game: number;
  missions: Mission[];
  /** Pregunta en juego. */
  at: number;
  options: RobotOption[];
  crossed: number[];
  /** La respuesta equivocada que se está viendo. */
  slip: number | null;
  /** Por pregunta: si su bloque es dorado. */
  gold: boolean[];
  last: { text: string; points: number; bonus: number } | null;
  /** Cambia con cada paso: sirve para la pausa contra dobles toques. */
  turn: number;
  tries: Record<string, number>;
  /** Aciertos a la primera seguidos. */
  streak: number;
  score: number;
  firstTry: number;
  attempts: number;
  program: Step[];
  /** Para dar una llave nueva a cada paso. */
  key: number;
  /** Ejecuciones de la misión en juego. */
  tried: number;
  /** Pasos fijados por las pistas en la misión en juego. */
  locked: number;
  /** El último programa ejecutado. */
  result: Run | null;
  /** Paso que el robot está cumpliendo. */
  cursor: number | null;
  /** Paso que se quiere enfocar al volver a corregir. */
  spot: number;
  /** Puntos de la misión recién cumplida. */
  prize: number;
  built: number;
  clean: number;
  runs: number;
  hints: number;
  /** El recorrido de cada misión cumplida, para el informe. */
  routes: Cell[][];
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
