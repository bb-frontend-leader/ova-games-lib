/** Una pareja: cada una es un paso. */
export interface ZancosPair {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Pie izquierdo: el concepto. Admite HTML básico (`<strong>`, `<em>`). */
  left: string;
  /** Pie derecho: lo que le corresponde. Admite HTML básico. No repitas el mismo texto en dos parejas. */
  right: string;
  /** Se muestra al unirla y en el repaso. Admite HTML básico. */
  explanation?: string;
}

/** Una cuadra: se recorre uniendo sus parejas. */
export interface ZancosRound {
  id: string;
  title: string;
  /** La consigna: qué hay que relacionar. Admite HTML básico. */
  prompt: string;
  /** Encabezado de cada columna (por defecto «Pie izquierdo» y «Pie derecho»). */
  leftTitle?: string;
  rightTitle?: string;
  /** De 3 a 6 parejas. Salen revueltas. */
  pairs: ZancosPair[];
  /** Se muestra al terminar la cuadra. Admite HTML básico. */
  explanation?: string;
}

export type Side = 'left' | 'right';

export interface ZancosResult {
  result: boolean;
  /** Id de la pareja del concepto elegido (pie izquierdo). */
  question: string;
  /** Id de la cuadra. */
  round: string;
  /** Textos que se intentaron unir. */
  left: string;
  right: string;
  /** Intentos con ese concepto, contando este. */
  attempts: number;
  /** Puntos ganados con esta pareja (sin el premio por equilibrio). */
  points: number;
}

export interface ZancosSummary {
  score: number;
  /** Parejas de la partida. */
  total: number;
  /** Parejas unidas al primer intento y sin ayuda. */
  firstTry: number;
  attempts: number;
  falls: number;
  /** La mayor cantidad de aciertos seguidos. */
  bestRun: number;
  /** Cuadras terminadas sin caerse. */
  steady: number;
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'pick' | 'wrong' | 'fallen' | 'won' | 'done';

export interface Picked {
  side: Side;
  /** Id de la pareja de la tarjeta elegida. */
  id: string;
}

export interface LastMatch {
  ok: boolean;
  /** Id de la pareja del pie izquierdo y del derecho que se intentaron unir. */
  left: string;
  right: string;
  points: number;
  /** Con este acierto se recuperó un punto de equilibrio. */
  recovered: boolean;
}

export type FocusTarget = 'card' | 'continue' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Partidas empezadas: al reiniciar la calle se vuelve a montar. */
  game: number;
  /** Cuadra actual. */
  at: number;
  /** Orden en que salen las tarjetas de cada columna (ids de pareja). */
  leftOrder: string[];
  rightOrder: string[];
  /** Parejas ya unidas, en el orden en que se unieron. */
  solved: string[];
  picked: Picked | null;
  /** Equilibrio que queda. */
  balance: number;
  /** Aciertos seguidos desde el último error. */
  run: number;
  /** Se cayó en esta cuadra: no hay premio por equilibrio. */
  fell: boolean;
  /** Ya se pidió una mano en esta cuadra. */
  helped: boolean;
  /** Pareja que mostró la mano. */
  hinted: string | null;
  /** Intentos fallidos por concepto. */
  tries: Record<string, number>;
  last: LastMatch | null;
  /** Premio por equilibrio de la cuadra. */
  bonus: number;
  /** Cuenta de tarjetones mostrados: justo después de cambiar se ignoran los toques. */
  turn: number;
  score: number;
  firstTry: number;
  attempts: number;
  falls: number;
  bestRun: number;
  steady: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
