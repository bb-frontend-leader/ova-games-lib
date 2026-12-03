export interface WindAnswer {
  /** Admite HTML en línea (negritas, cursivas…). */
  label: string;
  state: 'success' | 'wrong';
}

export interface WindQuestion {
  id: string;
  question: string;
  answers: WindAnswer[];
  /** Se muestra al acertar. */
  explanation?: string;
}

export interface WindOption {
  text: string;
  ok: boolean;
}

/** De dónde sopla el viento en un sector. */
export type Wind = 'east' | 'north';

/** Lo que hay en una casilla donde no se construye: una ranchería, un jagüey o una laguna de flamencos. */
export type Block = 'home' | 'pond' | 'lagoon';

export interface Cell {
  id: number;
  row: number;
  col: number;
  /** Lo que produce allí un aerogenerador sin nada que le estorbe (MW). */
  wind: number;
  block: Block | null;
}

export interface Turbine {
  cell: number;
  /** Torre grande: el premio por acertar a la primera. */
  big: boolean;
}

/** Lo que pasaría, o pasó, al instalar un aerogenerador. */
export interface Forecast {
  cell: number;
  /** Lo que produce el nuevo. */
  power: number;
  /** Lo que le quita la estela de los que tiene delante. */
  loss: number;
  /** Los que quedan en su estela y cuánto pierden (se numeran desde 1). */
  victims: { number: number; loss: number }[];
  /** Cuánto cambia la energía del sector. */
  gain: number;
}

export interface Build extends Forecast {
  /** No había otro sitio que sumara más. */
  best: boolean;
  points: number;
  /** Si fue el último del sector, cómo quedó. */
  sector: Sector | null;
}

export interface Sector {
  wind: Wind;
  cells: Cell[];
  turbines: Turbine[];
  total: number;
  goal: number;
  met: boolean;
}

export interface WindResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface WindSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Energía de todo el parque (MW). */
  energy: number;
  /** Sectores que cumplieron su meta. */
  met: number;
  sectors: number;
  /** Aerogeneradores puestos en el mejor sitio posible. */
  best: number;
  /** Torres grandes. */
  big: number;
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'right' | 'place' | 'rise' | 'built' | 'dusk' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'next' | 'map' | 'summary';

export interface State {
  phase: Phase;
  /** Número de partida: al reiniciar cambia. */
  game: number;
  /** Pregunta en juego. */
  at: number;
  options: WindOption[];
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
  /** La torre que toca instalar es grande. */
  big: boolean;
  /** Sector en obra (desde 0). */
  sector: number;
  wind: Wind;
  cells: Cell[];
  goal: number;
  /** Los aerogeneradores del sector en obra, en el orden en que se instalaron. */
  turbines: Turbine[];
  /** La casilla que se está estudiando. */
  selected: number | null;
  /** La casilla a la que llega el teclado. */
  cursor: number;
  /** El último aerogenerador instalado. */
  build: Build | null;
  /** Los sectores terminados. */
  sectors: Sector[];
  best: number;
  bigs: number;
  /** El parque ya quedó encendido. */
  lit: boolean;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
