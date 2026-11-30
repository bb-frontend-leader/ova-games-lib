export type PrizeIcon = 'sombrero' | 'frutas' | 'lechona' | 'tiple' | 'panuelo' | 'billete' | 'queso' | 'mochila';

export interface VaraPrize {
  id: string;
  label: string;
  icon: PrizeIcon;
  points: number;
  /** Tramo donde cuelga: aciertos necesarios para alcanzarlo. El de la cima usa el número de preguntas. Uno por tramo. */
  level: number;
}

export interface VaraAnswer {
  /** Texto de la respuesta. Admite HTML básico (`<strong>`, `<em>`). */
  label: string;
  state: 'success' | 'wrong';
}

export interface VaraQuestion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Enunciado. Admite HTML básico. */
  question: string;
  /** De 2 a 4 respuestas, con una correcta. Salen revueltas. */
  answers: VaraAnswer[];
  /** Pista que aparece al usar el aserrín. Admite HTML básico. */
  hint?: string;
  /** Se muestra al acertar y en el repaso. Admite HTML básico. */
  explanation?: string;
}

/** Una vara: cada pregunta es un tramo. */
export interface VaraRound {
  id: string;
  title: string;
  /** De 3 a 6 preguntas. */
  questions: VaraQuestion[];
  /** Premios colgados. Sin esta propiedad se ponen tres (dos en el camino y uno en la cima). */
  prizes?: VaraPrize[];
  /** Se muestra al coronar la vara. Admite HTML básico. */
  explanation?: string;
}

export interface VaraResult {
  result: boolean;
  /** Id de la pregunta. */
  question: string;
  /** Id de la vara. */
  round: string;
  /** Texto de la respuesta elegida. */
  answer: string;
  /** Intentos con esta pregunta, contando este. */
  attempts: number;
  streak: number;
  /** Puntos ganados con esta respuesta (sin contar premios). */
  points: number;
}

export interface VaraSummary {
  score: number;
  /** Preguntas de la partida. */
  total: number;
  /** Preguntas acertadas en el primer intento. */
  firstTry: number;
  bestStreak: number;
  attempts: number;
  slips: number;
  /** Premios conseguidos. */
  prizes: Loot[];
  /** Premios que se cayeron del morral. */
  lost: number;
  rank: 1 | 2 | 3 | 4;
}

/** `banked`: bajado al instante; `doubled`: cargado hasta la cima; `top`: el de la cima. */
export type PrizeStatus = 'carried' | 'banked' | 'doubled' | 'top' | 'lost';

/** Un premio conseguido y lo que sumó. */
export interface Loot {
  id: string;
  label: string;
  icon: PrizeIcon;
  how: 'banked' | 'doubled' | 'top';
  points: number;
}

export type Phase = 'ask' | 'climbing' | 'landed' | 'prize' | 'wrong' | 'won' | 'done';

export interface LastClimb {
  ok: boolean;
  /** Id de la pregunta. */
  id: string;
  /** Posición de la respuesta elegida en `answers`. */
  answer: number;
  points: number;
  /** Ganó un puñado de aserrín. */
  earned: boolean;
  /** Premios que se cayeron con este resbalón. */
  dropped: string[];
}

export type FocusTarget = 'answer' | 'offer' | 'continue' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Partidas empezadas: al reiniciar la cancha se vuelve a montar. */
  game: number;
  /** Vara actual. */
  at: number;
  /** Preguntas pendientes: la primera es la que se muestra. */
  queue: string[];
  /** Orden en que salen las respuestas de la pregunta actual (posiciones en `answers`). */
  order: number[];
  /** Cuenta de preguntas mostradas. */
  turn: number;
  /** Respuesta elegida (posición en `answers`). */
  choice: number | null;
  /** Resbaló y aún no ha recuperado la altura. */
  slipped: boolean;
  /** Qué pasó con cada premio de la vara; los que no están siguen colgados. */
  prizes: Record<string, PrizeStatus>;
  /** Premio por decidir. */
  offer: string | null;
  /** Puñados de aserrín disponibles. */
  sawdust: number;
  /** Ya se usó el aserrín en esta pregunta. */
  hinted: boolean;
  /** Respuesta que descartó el aserrín. */
  discarded: number | null;
  /** Intentos por pregunta. */
  tries: Record<string, number>;
  last: LastClimb | null;
  /** Premios conseguidos en la partida. */
  loot: Loot[];
  score: number;
  streak: number;
  bestStreak: number;
  firstTry: number;
  attempts: number;
  slips: number;
  lost: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
