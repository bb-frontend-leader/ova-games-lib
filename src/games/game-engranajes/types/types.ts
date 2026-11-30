export interface EngranajesAnswer {
  label: string;
  state: 'success' | 'wrong';
}

export interface EngranajesQuestion {
  id: string;
  question: string;
  answers: EngranajesAnswer[];
  explanation?: string;
}

export interface EngranajesOption {
  text: string;
  ok: boolean;
}

export type Theme = 'pulper' | 'trapiche' | 'corn' | 'clock' | 'carousel';

/** Sentido de giro: 1 horario, -1 antihorario. */
export type Spin = 1 | -1;

export interface Machine {
  theme: Theme;
  /** Hacia dónde gira el motor. */
  motor: Spin;
  /** Radios en centímetros, en orden: el motor, los engranajes por poner y el de la máquina. */
  radii: number[];
  /** Para cada engranaje por poner, los tamaños que se ofrecen. */
  trays: number[][];
}

/** Cómo queda un engranaje en su eje. */
export type Fit = 'ok' | 'big' | 'small';

export interface EngranajesResult {
  result: boolean;
  question: string;
  option: string;
  attempts: number;
  points: number;
}

export type Rank = 1 | 2 | 3 | 4;

export interface EngranajesSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Máquinas puestas en marcha. */
  machines: number;
  /** Engranajes que encajaron al primer intento. */
  exact: number;
  /** Veces que se acertó hacia dónde giraría la máquina. */
  guessed: number;
  /** Engranajes de bronce (respuestas a la primera). */
  brass: number;
  rank: Rank;
}

export type Phase = 'ask' | 'wrong' | 'fit' | 'placed' | 'predict' | 'run' | 'ran' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'gear' | 'next' | 'direction' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar, para montar de nuevo la escena. */
  game: number;
  machines: Machine[];
  at: number;
  options: EngranajesOption[];
  crossed: number[];
  slip: number | null;
  /** Por cada pregunta acertada, si su engranaje es de bronce. */
  brass: boolean[];
  /** Tamaños que ya se probaron en el eje actual y no encajaron. */
  tried: number[];
  /** El tamaño que está puesto sin encajar. */
  misfit: number | null;
  /** Lo que sumó el último engranaje al encajar. */
  placed: { exact: boolean; points: number } | null;
  last: { text: string; points: number; bonus: number } | null;
  turn: number;
  tries: Record<string, number>;
  /** Respuestas seguidas acertadas a la primera. */
  run: number;
  score: number;
  firstTry: number;
  attempts: number;
  exact: number;
  /** El sentido que se predijo para la máquina actual. */
  guess: Spin | null;
  guessed: number;
  built: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
