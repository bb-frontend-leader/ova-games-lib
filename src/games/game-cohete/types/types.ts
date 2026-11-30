export interface CoheteAnswer {
  label: string;
  state: 'success' | 'wrong';
}

export interface CoheteQuestion {
  id: string;
  question: string;
  answers: CoheteAnswer[];
  explanation?: string;
}

export interface CoheteOption {
  text: string;
  ok: boolean;
}

export type Kind = 'engine' | 'tank';

/** Una pieza instalada: nueva si la pregunta se acertó a la primera; reparada si hubo que reintentar. */
export interface Part {
  kind: Kind;
  fine: boolean;
}

/** Toneladas: lo que empujan los motores, lo que cabe en los tanques y lo que pesa el cohete vacío. */
export interface Stats {
  thrust: number;
  capacity: number;
  dry: number;
}

/** Con los tanques llenos: faltan motores, está equilibrado o sobra empuje. */
export type Balance = 'short' | 'even' | 'spare';

/** Con la carga actual: no despega, sube con pereza o despega con fuerza. */
export type Zone = 'none' | 'lazy' | 'ideal';

/** 0: apenas se levantó; 1 nubes, 2 espacio, 3 Estación Espacial, 4 satélites GPS, 5 la Luna. */
export type Destination = 0 | 1 | 2 | 3 | 4 | 5;

/** Lo que pasó con la pieza recién ganada. */
export interface Placement extends Part {
  /** Con esta pieza llegaron los propulsores laterales. */
  boosted: boolean;
  /** Premio por otra racha cuando ya se tienen los propulsores. */
  bonus: number;
  points: number;
}

/** Un lanzamiento, resuelto antes de animarlo. */
export interface Flight {
  fuel: number;
  lifted: boolean;
  zone: Zone;
  destination: Destination;
  /** Puntos que sumó por llegar más lejos que antes. */
  points: number;
  /** Con otra carga, este mismo cohete llega más lejos. */
  further: boolean;
}

export interface CoheteResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface CoheteSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Lo más lejos que llegó. */
  destination: Destination;
  launches: number;
  engines: number;
  tanks: number;
  /** Toneladas cargadas en el último lanzamiento. */
  fuel: number;
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'fit' | 'result' | 'fuel' | 'flight' | 'landed' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'part' | 'next' | 'fuel' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar, para montar de nuevo la escena. */
  game: number;
  at: number;
  options: CoheteOption[];
  crossed: number[];
  slip: number | null;
  parts: Part[];
  booster: boolean;
  placed: Placement | null;
  last: { text: string; points: number } | null;
  turn: number;
  tries: Record<string, number>;
  /** Respuestas seguidas acertadas a la primera. */
  run: number;
  score: number;
  firstTry: number;
  attempts: number;
  /** Toneladas cargadas. */
  fuel: number;
  /** Lanzamientos que despegaron. */
  launches: number;
  flight: Flight | null;
  best: Destination;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
