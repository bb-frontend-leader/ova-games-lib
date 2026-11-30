export interface AvesAnswer {
  label: string;
  state: 'success' | 'wrong';
}

export interface AvesQuestion {
  id: string;
  question: string;
  answers: AvesAnswer[];
  explanation?: string;
}

export interface AvesOption {
  text: string;
  ok: boolean;
}

export type BirdId = 'condor' | 'tucan' | 'colibri' | 'gallito' | 'guacamaya' | 'barranquero' | 'garza' | 'carpintero';

/** Lo que engaña: no es un ave. */
export type DecoyId = 'heliconia' | 'mariposa' | 'frutas';

/** La parte que se deja ver entre las hojas. */
export type Side = 'head' | 'tail';

/** Un escondite de la selva. */
export type Spot = { side: Side } & ({ kind: 'bird'; id: BirdId } | { kind: 'decoy'; id: DecoyId });

export type Quality = 'sharp' | 'fair' | 'blurry';

/** El anillo de enfoque: dónde está y dónde queda nítida la imagen. */
export interface Lens {
  value: number;
  target: number;
}

/** La foto que se acaba de tomar. */
export interface Shot {
  quality: Quality;
  /** Qué tan lejos quedó del enfoque exacto: así de borrosa se ve. */
  off: number;
  /** Entra por primera vez al álbum. */
  fresh: boolean;
  /** Con esta se completó el álbum. */
  complete: boolean;
  points: number;
}

export interface AvesResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface AvesSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Fotos tomadas. */
  photos: number;
  /** Fotos nítidas de aves. */
  sharp: number;
  /** Las aves que quedaron en el álbum. */
  album: BirdId[];
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'search' | 'focus' | 'result' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'spot' | 'ring' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar, para montar de nuevo la escena. */
  game: number;
  at: number;
  options: AvesOption[];
  crossed: number[];
  slip: number | null;
  spots: Spot[];
  /** El escondite que la guía señala (cada tres respuestas seguidas). */
  guide: number | null;
  /** El escondite elegido. */
  pick: number | null;
  lens: Lens | null;
  shot: Shot | null;
  last: { text: string; points: number } | null;
  turn: number;
  tries: Record<string, number>;
  /** Respuestas correctas seguidas. */
  run: number;
  score: number;
  firstTry: number;
  attempts: number;
  photos: number;
  sharp: number;
  album: BirdId[];
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
