export interface VueltaAnswer {
  /** Texto de la respuesta. Admite HTML básico (`<strong>`, `<em>`). */
  label: string;
  state: 'success' | 'wrong';
}

export interface VueltaQuestion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Enunciado. Admite HTML básico. */
  question: string;
  /** De 2 a 4 respuestas, con una correcta. Salen revueltas. */
  answers: VueltaAnswer[];
  /** Opcional: se muestra al acertar y en el repaso. */
  explanation?: string;
}

export interface VueltaOption {
  text: string;
  ok: boolean;
}

export type RivalId = 'gacela' | 'puma' | 'flecha';
export type RiderId = 'me' | RivalId;

/** Ir a rueda (gratis), dar el relevo o atacar. */
export type MoveId = 'follow' | 'push' | 'attack';

export type Terrain = 'flat' | 'climb' | 'descent';

export type Prize = 'mountain' | 'finish' | null;

/** Un tramo de la etapa: cada pregunta es uno. */
export interface Segment {
  terrain: Terrain;
  /** Premio que se disputa al terminar el tramo. */
  prize: Prize;
}

export type ByRider<T> = Record<RiderId, T>;

/** Cómo quedó un tramo recorrido. */
export interface Leg {
  move: MoveId;
  /** El puesto antes y después (1 es el primero). */
  from: number;
  place: number;
  prize: Prize;
  points: number;
}

export interface VueltaResult {
  result: boolean;
  /** Id de la pregunta. */
  question: string;
  /** Texto de la respuesta elegida. */
  option: string;
  /** Cuántas veces se ha respondido esta pregunta. */
  attempts: number;
  points: number;
}

export interface VueltaSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Puesto en la meta (1 a 4). */
  place: 1 | 2 | 3 | 4;
  /** Premios de montaña ganados. */
  mountains: number;
  bestRun: number;
}

export type Phase = 'ask' | 'wrong' | 'move' | 'ride' | 'result' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'move' | 'ride' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar: vuelve a montar la carretera. */
  game: number;
  /** Pregunta (y tramo) actual. */
  at: number;
  /** Las respuestas de la pregunta, ya revueltas. */
  options: VueltaOption[];
  /** Respuestas descartadas. */
  crossed: number[];
  /** La respuesta equivocada que se acaba de elegir. */
  slip: number | null;
  /** Distancia recorrida por cada quien. */
  distance: ByRider<number>;
  energy: ByRider<number>;
  /** Lo que cada rival tiene pensado para este tramo. */
  plans: Record<RivalId, MoveId>;
  /** La última jugada de cada quien: desempata. */
  moves: ByRider<MoveId>;
  /** Energía ganada con el último acierto. */
  gained: number;
  /** El último acierto fue el tercero seguido. */
  panela: boolean;
  leg: Leg | null;
  /** El último acierto. */
  last: { text: string; points: number } | null;
  /** Sube con cada paso mostrado. */
  turn: number;
  tries: Record<string, number>;
  run: number;
  score: number;
  firstTry: number;
  attempts: number;
  mountains: number;
  bestRun: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
