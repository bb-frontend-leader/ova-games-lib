export interface CarnavalAnswer {
  /** Texto de la respuesta. Admite HTML básico (`<strong>`, `<em>`). */
  label: string;
  state: 'success' | 'wrong';
}

export interface CarnavalQuestion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Enunciado. Admite HTML básico. */
  question: string;
  /** De 2 a 4 respuestas, con una correcta. Salen revueltas. */
  answers: CarnavalAnswer[];
  /** Opcional: se muestra al acertar y en el repaso. */
  explanation?: string;
}

export interface CarnavalOption {
  text: string;
  ok: boolean;
}

export type PartId =
  | 'sun'
  | 'crest'
  | 'wingL'
  | 'wingR'
  | 'tail'
  | 'body'
  | 'chest'
  | 'beak'
  | 'flags'
  | 'flowers'
  | 'skirt'
  | 'wheels';

export type ColorId = 'red' | 'orange' | 'yellow' | 'green' | 'teal' | 'blue' | 'purple' | 'pink';

/** Cómo quedó pintada una pieza. */
export interface Coat {
  color: ColorId;
  glitter: boolean;
}

export type Paint = Partial<Record<PartId, Coat>>;

/** Un brochazo dado. */
export interface Stroke {
  part: PartId;
  color: ColorId;
  /** El color que tenía antes (al retocar). */
  before?: ColorId;
  /** Era el color que pedía el público. */
  wished: boolean;
  /** Llevó escarcha de premio. */
  golden: boolean;
  /** La pieza ya estaba pintada. */
  retouch: boolean;
  points: number;
}

export interface CarnavalResult {
  result: boolean;
  /** Id de la pregunta. */
  question: string;
  /** Texto de la respuesta elegida. */
  option: string;
  /** Cuántas veces se ha respondido esta pregunta. */
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface CarnavalSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Brochazos dados. */
  strokes: number;
  /** Veces que se usó el color que pedía el público. */
  wishes: number;
  /** Piezas con escarcha. */
  glitter: number;
  /** Colores distintos en la carroza. */
  colors: number;
  bestRun: number;
  /** El premio del desfile (1 es el mayor). */
  rank: Rank;
  /** Cómo quedó la carroza. */
  paint: Paint;
}

export type Phase = 'ask' | 'wrong' | 'paint' | 'brush' | 'result' | 'parade' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'color' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar: vuelve a montar la escena. */
  game: number;
  /** Pregunta actual. */
  at: number;
  /** Las respuestas de la pregunta, ya revueltas. */
  options: CarnavalOption[];
  /** Respuestas descartadas. */
  crossed: number[];
  /** La respuesta equivocada que se acaba de elegir. */
  slip: number | null;
  paint: Paint;
  /** Brochazos que quedan en este turno. */
  left: number;
  /** Los dados en este turno. */
  turnStrokes: Stroke[];
  /** El brochazo en curso (o el último). */
  stroke: Stroke | null;
  /** Color elegido. */
  color: ColorId;
  /** Color que pide el público. */
  wish: ColorId;
  /** El próximo brochazo lleva escarcha. */
  golden: boolean;
  /** El último acierto. */
  last: { text: string; points: number } | null;
  /** Sube con cada paso mostrado. */
  turn: number;
  tries: Record<string, number>;
  run: number;
  score: number;
  firstTry: number;
  attempts: number;
  strokes: number;
  wishes: number;
  bestRun: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
