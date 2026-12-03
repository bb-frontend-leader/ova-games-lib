export interface MetroAnswer {
  /** Admite HTML en línea (negritas, cursivas…). */
  label: string;
  state: 'success' | 'wrong';
}

export interface MetroQuestion {
  id: string;
  question: string;
  answers: MetroAnswer[];
  /** Se muestra al acertar. */
  explanation?: string;
}

export interface MetroOption {
  text: string;
  ok: boolean;
}

/** Un punto del dibujo: la `y` crece hacia abajo. */
export interface Point {
  x: number;
  y: number;
}

/** Lo que puede estorbar el paso de la cabina. */
export type Kind = 'house' | 'tree' | 'block';

/** Contra qué choca la cabina. */
export type Hit = Kind | 'hill';

export interface Obstacle {
  kind: Kind;
  /** Centro del obstáculo. */
  x: number;
  /** Altura del suelo donde está parado. */
  y: number;
}

/** Un tramo por construir: la ladera, sus estorbos y los tres sitios posibles para la torre. */
export interface Segment {
  spots: Point[];
  obstacles: Obstacle[];
  /** El perfil de la ladera, de izquierda a derecha. */
  ground: Point[];
}

/** Un tramo ya construido, en las coordenadas de toda la línea. */
export interface Span {
  from: Point;
  to: Point;
  ground: Point[];
  obstacles: Obstacle[];
}

export interface Survey {
  /** Holgura mínima de la cabina (negativa: choca). */
  clearance: number;
  /** Contra qué choca primero. */
  hit: Hit | null;
  /** En qué parte del recorrido (0 a 1) choca primero o, si pasa, va más justa. */
  at: number;
}

export interface MetroResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface MetroSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Torres (y estación de llegada) que se levantaron. */
  towers: number;
  /** Torres que quedaron bien al primer intento. */
  clean: number;
  /** Torres que quedaron bien a la primera y sin medir. */
  eye: number;
  /** Veces que se levantó una torre. */
  builds: number;
  /** Veces que se midió un sitio. */
  surveys: number;
  /** Metros que sube la línea. */
  rise: number;
  /** Metros que avanza la línea. */
  length: number;
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'right' | 'site' | 'build' | 'failed' | 'placed' | 'ride' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'next' | 'spot' | 'summary';

export interface State {
  phase: Phase;
  /** Número de partida: al reiniciar cambia. */
  game: number;
  /** Pregunta en juego (y tramo en construcción). */
  at: number;
  options: MetroOption[];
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
  /** Los tramos ya construidos. */
  line: Span[];
  /** El tramo en construcción. */
  segment: Segment;
  /** El sitio escogido. */
  spot: number | null;
  /** Sitios donde ya chocó la cabina. */
  discarded: number[];
  /** Sitios que se midieron en este tramo. */
  measured: number[];
  /** Veces que se levantó la torre en este tramo. */
  tried: number;
  /** Puntos de la torre recién puesta. */
  prize: number;
  bonus: number;
  clean: number;
  eye: number;
  builds: number;
  surveys: number;
  /** Las cabinas ya llegaron arriba. */
  arrived: boolean;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
