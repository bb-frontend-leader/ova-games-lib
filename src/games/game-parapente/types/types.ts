import type { Thermal } from '../lib/flight';

export interface ParaAnswer {
  /** Admite HTML en línea (negritas, cursivas…). */
  label: string;
  state: 'success' | 'wrong';
}

export interface ParaQuestion {
  id: string;
  question: string;
  answers: ParaAnswer[];
  /** Se muestra al acertar. */
  explanation?: string;
}

export interface ParaOption {
  text: string;
  ok: boolean;
}

export interface ParaResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface ParaSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Vuelos que aterrizaron fuera de todas las zonas. */
  misses: number;
  /** Aterrizajes en el centro de la zona. */
  perfect: number;
  /** Térmicas aprovechadas al acertar. */
  thermals: number;
  rank: Rank;
}

/** `ready`: se elige por dónde salir; `fly`: se vuela; `wrong` y `correct`: se detiene para leer; `done`: el marcador. */
export type Phase = 'ready' | 'fly' | 'wrong' | 'correct' | 'done';

export type FocusTarget = 'scene' | 'continue' | 'summary';

export interface State {
  phase: Phase;
  /** Número de partida: al reiniciar cambia. */
  game: number;
  at: number;
  options: ParaOption[];
  crossed: number[];
  /** La respuesta equivocada que se está viendo. */
  slip: number | null;
  /** La respuesta correcta en la que se aterrizó. */
  hit: number | null;
  last: { text: string; points: number; bonus: number; perfect: number; thermals: number } | null;
  /** El viento de esta pregunta: de −3 (hacia la izquierda) a 3 (hacia la derecha). */
  wind: number;
  /** En qué zona va cada respuesta. */
  spots: number[];
  /** Las térmicas de esta pregunta. */
  thermals: Thermal[];
  /** Qué pasó con el último vuelo fuera de las zonas (se borra al seguir). */
  missNote: string;
  /** El vuelo en curso. */
  flight: { id: number } | null;
  /** Cambia con cada paso: sirve para la pausa contra dobles toques. */
  turn: number;
  tries: Record<string, number>;
  /** Aciertos a la primera seguidos. */
  streak: number;
  score: number;
  firstTry: number;
  attempts: number;
  flights: number;
  misses: number;
  perfect: number;
  /** Térmicas aprovechadas en total. */
  heat: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
