export interface BunueloAnswer {
  label: string;
  state: 'success' | 'wrong';
}

export interface BunueloQuestion {
  id: string;
  question: string;
  answers: BunueloAnswer[];
  explanation?: string;
}

export interface BunueloOption {
  text: string;
  ok: boolean;
}

/** Con el fogón vivo corre el tiempo; sin afán, solo avanza cuando se actúa. */
export type Mode = 'fire' | 'calm';

export type Heat = 'warm' | 'hot' | 'boil';

/** Cómo va un buñuelo en la paila. En «golden» y «last» ya está en su punto. */
export type Stage = 'raw' | 'almost' | 'golden' | 'last' | 'burnt';

/** Cómo terminó: en su punto, sacado antes de tiempo o quemado. */
export type Outcome = 'golden' | 'raw' | 'burnt';

/** La tanda que está en la paila. */
export type Batch =
  | {
      mode: 'fire';
      /** Cuándo cayeron a la paila (las pausas lo corren hacia adelante). */
      start: number;
      /** A los cuántos milisegundos queda listo cada uno. */
      ready: number[];
      /** Cuánto aguanta en su punto. */
      window: number;
    }
  | {
      mode: 'calm';
      /** En qué momento queda listo cada uno. */
      ready: number[];
      /** Cuántos momentos aguanta en su punto. */
      window: number;
      /** El momento actual. */
      step: number;
    };

/** El último suceso en la paila, para el cartel. */
export interface Call {
  kind: Outcome;
  n: number;
}

/** Cómo salió una tanda. */
export interface Fried {
  golden: number;
  raw: number;
  burnt: number;
  perfect: boolean;
  points: number;
}

export interface BunueloResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface BunueloSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Buñuelos en su punto. */
  buns: number;
  /** Buñuelos perdidos: crudos o quemados. */
  lost: number;
  batches: number;
  /** Tandas con los cuatro en su punto. */
  perfect: number;
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'ready' | 'fry' | 'result' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'start' | 'bun' | 'wait' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar, para montar de nuevo la escena. */
  game: number;
  at: number;
  options: BunueloOption[];
  crossed: number[];
  slip: number | null;
  mode: Mode;
  /** El aceite está justo: aguantan más en su punto. */
  oil: boolean;
  batch: Batch | null;
  /** Cómo se ve cada buñuelo. */
  stages: Stage[];
  /** Cómo terminó cada uno (nulo mientras sigue en la paila). */
  outcomes: (Outcome | null)[];
  paused: boolean;
  /** Ya salieron todos: se está por contar la tanda. */
  ending: boolean;
  call: Call | null;
  fried: Fried | null;
  last: { text: string; points: number } | null;
  turn: number;
  tries: Record<string, number>;
  /** Respuestas correctas seguidas. */
  run: number;
  score: number;
  firstTry: number;
  attempts: number;
  buns: number;
  lost: number;
  batches: number;
  perfect: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
