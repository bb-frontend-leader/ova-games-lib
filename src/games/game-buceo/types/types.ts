export interface DiveAnswer {
  /** Admite HTML en línea (negritas, cursivas…). */
  label: string;
  state: 'success' | 'wrong';
}

export interface DiveQuestion {
  id: string;
  question: string;
  answers: DiveAnswer[];
  /** Se muestra al acertar. */
  explanation?: string;
}

export interface DiveOption {
  text: string;
  ok: boolean;
}

export type Species =
  | 'sergeant'
  | 'star'
  | 'turtle'
  | 'conch'
  | 'parrot'
  | 'angel'
  | 'ray'
  | 'moray'
  | 'shark'
  | 'grouper';

/** Un punto del dibujo: la `y` crece hacia abajo. */
export interface Point {
  x: number;
  y: number;
}

/** Tanque lleno (acierto a la primera) o a medias. */
export type Tank = 'full' | 'short';

/** Cómo estaba el agua al bajar: de eso depende cuánto aire se gastó. */
export type Water = 'calm' | 'normal' | 'current';

export type Move = 'down' | 'up';

/** Por qué se puede, o no, hacer un movimiento. */
export type Way = 'open' | 'top' | 'bottom' | 'air';

/** Qué tan segura es la siguiente bajada. */
export type Safety = 'safe' | 'doubt' | 'low' | 'risk';

/** Cómo terminó una inmersión: con la reserva, sin ella o con rescate. */
export type Outcome = 'safe' | 'low' | 'rescue';

export interface Sighting {
  level: number;
  species: Species;
}

export interface Dive {
  /** Nivel más hondo. */
  depth: number;
  outcome: Outcome;
  /** Aire con el que se llegó al bote. */
  air: number;
  /** Lo que se vio (con rescate no cuenta). */
  seen: Sighting[];
  /** Especies que entran por primera vez a la bitácora. */
  fresh: Species[];
  /** Puntos de las fotos, y puntos extra por especies nuevas y por la reserva. */
  photos: number;
  bonus: number;
}

export interface DiveResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface DiveSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Inmersiones que volvieron con la reserva. */
  safe: number;
  /** Subidas de emergencia. */
  rescues: number;
  /** Metros del nivel más hondo que se alcanzó. */
  deepest: number;
  /** Fotos que llegaron al bote. */
  photos: number;
  /** Especies en la bitácora. */
  species: number;
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'right' | 'choose' | 'sink' | 'rise' | 'back' | 'sail' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'next' | 'down' | 'up' | 'summary';

export interface State {
  phase: Phase;
  /** Número de partida: al reiniciar cambia. */
  game: number;
  /** Pregunta en juego. */
  at: number;
  options: DiveOption[];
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
  tank: Tank;
  /** Aire en el tanque (bar). */
  air: number;
  /** Nivel donde está (o hacia el que va) el buzo; 0 es el bote. */
  depth: number;
  /** Aire que cuesta la bajada que está en curso. */
  spent: number;
  water: Water;
  /** Lo visto en la inmersión en curso. */
  seen: Sighting[];
  /** La subida en curso es de emergencia. */
  rescue: boolean;
  /** Las inmersiones terminadas. */
  dives: Dive[];
  /** Especies registradas. */
  album: Species[];
  /** El bote ya llegó a la isla. */
  arrived: boolean;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
