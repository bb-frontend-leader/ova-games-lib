export interface SilletaGroup {
  id: string;
  /** Nombre del grupo (admite HTML escrito por quien hace el curso). */
  label: string;
}

export interface SilletaItem {
  id: string;
  /** El concepto que hay que clasificar (admite HTML). */
  label: string;
  /** Id del grupo al que pertenece. */
  group: string;
  /** Se muestra al acertar. */
  explanation?: string;
}

export interface SilletaRound {
  id: string;
  title: string;
  /** La pregunta que acompaña a cada concepto (por defecto «¿A qué grupo pertenece?»). */
  prompt?: string;
  /** De 2 a 4 grupos: cada uno es una clase de flor. */
  groups: SilletaGroup[];
  /** De 4 a 12 conceptos: una flor en la silleta por cada uno. */
  items: SilletaItem[];
  /** Se muestra en el desfile. */
  explanation?: string;
}

export interface SilletaResult {
  result: boolean;
  /** Id del concepto. */
  question: string;
  /** Id de la ronda. */
  round: string;
  /** Nombre del grupo elegido. */
  option: string;
  /** Cuántas veces se ha clasificado este concepto. */
  attempts: number;
  points: number;
}

export interface SilletaSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Grupos que desfilaron reunidos en una sola mancha, de `groups`. */
  patches: number;
  groups: number;
  bestRun: number;
  /** Silletas sin respuestas equivocadas. */
  clean: number;
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'ask' | 'plant' | 'wrong' | 'arrange' | 'parade' | 'done';

export interface LastAnswer {
  /** Id del concepto. */
  id: string;
  /** Id del grupo elegido. */
  group: string;
  points: number;
}

export type FocusTarget = 'option' | 'cell' | 'continue' | 'parade' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar: vuelve a montar el escenario. */
  game: number;
  /** Ronda actual. */
  at: number;
  /** Conceptos pendientes de la ronda; el primero es el que está en pantalla. */
  queue: string[];
  /** La silleta: en cada casilla, el id del concepto sembrado. */
  cells: (string | null)[];
  /** La flor elegida para cambiarla de sitio. */
  picked: number | null;
  /** La última casilla sembrada o cambiada. */
  fresh: number[];
  /** Grupos descartados por la pista. */
  ruled: string[];
  /** Sube con cada concepto mostrado. */
  turn: number;
  helpUsed: boolean;
  tries: Record<string, number>;
  misses: number;
  last: LastAnswer | null;
  /** Premios del desfile: por grupos reunidos y por no equivocarse. */
  patchBonus: number;
  cleanBonus: number;
  run: number;
  score: number;
  firstTry: number;
  attempts: number;
  bestRun: number;
  clean: number;
  patches: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
