/** Ilustraciones incluidas para los productos. */
export type ProduceName =
  | 'avocado'
  | 'banana'
  | 'basket'
  | 'beans'
  | 'carrot'
  | 'cheese'
  | 'corn'
  | 'mango'
  | 'milk'
  | 'onion'
  | 'orange'
  | 'potato'
  | 'rice'
  | 'tomato';

/** Un puesto de la plaza: una categoría. */
export interface PlazaStall {
  id: string;
  name: string;
  /** Color del toldo (por defecto, uno de la paleta). */
  color?: string;
}

/** Un producto: el elemento que hay que clasificar. */
export interface PlazaItem {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  label: string;
  /** Id del puesto correcto. */
  stall: string;
  /** Ilustración incluida (por defecto, un canasto). */
  art?: ProduceName;
  /** Imagen propia (ruta); reemplaza a `art`. Es decorativa: el nombre va en `label`. */
  image?: string;
  /** Pista que aparece tras un error o al pedir la ñapa. Admite HTML básico. */
  hint?: string;
}

export interface PlazaRound {
  id: string;
  title: string;
  /** Qué hay que clasificar. Admite HTML básico. */
  prompt: string;
  /** De 2 a 4 puestos. */
  stalls: PlazaStall[];
  items: PlazaItem[];
  /** Se muestra al surtir todos los puestos. Admite HTML básico. */
  explanation?: string;
}

export interface PlazaResult {
  result: boolean;
  /** Id del producto. */
  question: string;
  /** Id de la ronda. */
  round: string;
  /** Id del puesto elegido. */
  stall: string;
  /** Intentos con este producto, contando este. */
  attempts: number;
  streak: number;
  /** Puntos ganados con este intento. */
  points: number;
}

export interface PlazaSummary {
  score: number;
  /** Productos de la partida. */
  total: number;
  /** Productos ubicados al primer intento. */
  firstTry: number;
  bestStreak: number;
  attempts: number;
  napasUsed: number;
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'pick' | 'flying' | 'wrong' | 'round' | 'done';

/** Por qué un puesto ya no se puede elegir para un producto. */
export type Excluded = 'wrong' | 'napa';

export interface LastMove {
  ok: boolean;
  item: string;
  stall: string;
  points: number;
  /** Se ganó una ñapa. */
  earned: boolean;
}

export type FocusTarget = 'stall' | 'continue' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Ronda actual. */
  at: number;
  /** Productos pendientes de la ronda: el primero es el que está en la mano. */
  queue: string[];
  /** Productos ya ubicados, por puesto. */
  placed: Record<string, string[]>;
  /** Puestos descartados por producto. */
  excluded: Record<string, Record<string, Excluded>>;
  /** Intentos por producto. */
  tries: Record<string, number>;
  /** Puesto al que va (o fue) el producto en el aire. */
  chosen: string | null;
  last: LastMove | null;
  roundMistakes: number;
  roundBonus: number;
  score: number;
  streak: number;
  bestStreak: number;
  firstTry: number;
  attempts: number;
  napas: number;
  napasUsed: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
