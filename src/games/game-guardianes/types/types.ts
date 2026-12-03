export interface GuardAnswer {
  /** Admite HTML en línea (negritas, cursivas…). */
  label: string;
  state: 'success' | 'wrong';
}

export interface GuardQuestion {
  id: string;
  question: string;
  answers: GuardAnswer[];
  /** Se muestra al acertar. */
  explanation?: string;
}

export interface GuardOption {
  text: string;
  ok: boolean;
}

/** Las defensas: cada una golpea mucho más fuerte a un tipo de intruso (ver AGAINST en lib/net). */
export type Kind = 'firewall' | 'antivirus' | 'filter';

/** Los intrusos: virus (normal), gusano (débil y en grupo) o troyano (muy resistente). */
export type Enemy = 'bug' | 'worm' | 'trojan';

export interface Point {
  row: number;
  col: number;
}

export interface Defense {
  cell: number;
  kind: Kind;
  /** Reforzada: el premio por acertar a la primera. */
  strong: boolean;
}

/** Un intruso de una oleada: cuál es y en qué paso entra. */
export interface Intruder {
  enemy: Enemy;
  spawn: number;
}

/** Dónde está un intruso en un paso: aún no entra, recorre el camino, fue bloqueado o llegó al servidor. */
export type Stage = 'wait' | 'run' | 'stopped' | 'in';

export interface Snapshot {
  stage: Stage;
  /** Casilla del camino (desde 0). */
  at: number;
  /** Resistencia que le queda antes de los disparos del paso. */
  hp: number;
  /** La que le queda después. */
  left: number;
}

export interface Shot {
  defense: number;
  intruder: number;
}

export interface Frame {
  intruders: Snapshot[];
  shots: Shot[];
}

export interface Battle {
  frames: Frame[];
  intruders: Intruder[];
  stopped: number;
  /** Los que llegaron al servidor. */
  passed: Enemy[];
  /** Puntos de protección que quitan. */
  damage: number;
}

export interface Report extends Omit<Battle, 'frames'> {
  /** Ninguno llegó al servidor. */
  clean: boolean;
  /** Protección recuperada por la racha. */
  repaired: number;
  points: number;
  /** Si fue la última oleada de la red, cómo quedó. */
  network: Network | null;
}

export interface Network {
  layout: number;
  flipped: boolean;
  defenses: Defense[];
  health: number;
  safe: boolean;
}

export interface GuardResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface GuardSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Intrusos bloqueados y cuántos hubo. */
  stopped: number;
  intruders: number;
  /** Redes que terminaron protegidas. */
  safe: number;
  networks: number;
  /** Oleadas en las que no pasó ninguno. */
  clean: number;
  /** Defensas reforzadas. */
  strong: number;
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'right' | 'place' | 'wave' | 'report' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'next' | 'map' | 'skip' | 'summary';

export interface State {
  phase: Phase;
  /** Número de partida: al reiniciar cambia. */
  game: number;
  /** Pregunta en juego. */
  at: number;
  options: GuardOption[];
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
  /** La defensa que toca instalar es reforzada. */
  strong: boolean;
  /** La racha reparó el servidor antes de esta oleada. */
  repaired: number;
  /** Red en defensa (desde 0) y la oleada dentro de ella (desde 0). */
  network: number;
  wave: number;
  /** El plano de la primera red: los demás siguen en orden. */
  first: number;
  layout: number;
  flipped: boolean;
  /** Las oleadas de esta red, en el orden en que llegan. */
  waves: Enemy[][];
  defenses: Defense[];
  health: number;
  /** El tipo de defensa escogido. */
  kind: Kind;
  /** La casilla que se está estudiando. */
  selected: number | null;
  /** La casilla a la que llega el teclado. */
  cursor: number;
  /** La oleada que está pasando. */
  battle: Battle | null;
  report: Report | null;
  /** Las redes terminadas. */
  networks: Network[];
  stopped: number;
  intruders: number;
  clean: number;
  strongs: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
