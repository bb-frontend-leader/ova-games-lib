export interface EsmeraldasAnswer {
  /** Texto de la respuesta. Admite HTML básico (`<strong>`, `<em>`). */
  label: string;
  state: 'success' | 'wrong';
}

export interface EsmeraldasQuestion {
  /** Identificador estable: la página lo recibe en `onResult`. */
  id: string;
  /** Enunciado. Admite HTML básico. */
  question: string;
  /** De 2 a 4 respuestas, con una correcta. Salen revueltas. */
  answers: EsmeraldasAnswer[];
  /** Opcional: se muestra al acertar y en el repaso. */
  explanation?: string;
}

export interface EsmeraldasOption {
  text: string;
  ok: boolean;
}

/** Chispa, esmeralda y «gota de aceite», la más valiosa. */
export type GemKind = 'chip' | 'gem' | 'drop';

export type Content = GemKind | 'quartz' | 'rock';

export interface Cell {
  content: Content;
  /** 0: sin brillo; 1: destello débil; 2: destello fuerte. */
  glint: 0 | 1 | 2;
  /** Las rocas de una misma veta están pegadas entre sí. */
  vein: number | null;
  open: boolean;
  /** La veta ya descubierta pasa por aquí. */
  lead: boolean;
}

export interface Strike {
  id: number;
  index: number;
  /** Golpe de mazo: rompe también las rocas de al lado. */
  big: boolean;
}

/** Lo que salió de un golpe. */
export interface Haul {
  /** Rocas que se rompieron. */
  targets: number[];
  found: GemKind[];
  quartz: number;
  /** Rocas que quedaron marcadas por la veta. */
  leads: number;
  /** Ya no quedan esmeraldas en esta pared. */
  cleared: boolean;
  points: number;
}

export type Mood = 'idle' | 'happy' | 'worried' | 'cheer';

export interface EsmeraldasResult {
  result: boolean;
  /** Id de la pregunta. */
  question: string;
  /** Texto de la respuesta elegida. */
  option: string;
  /** Cuántas veces se ha respondido esta pregunta. */
  attempts: number;
  points: number;
}

export interface EsmeraldasSummary {
  score: number;
  total: number;
  firstTry: number;
  attempts: number;
  /** Esmeraldas en la mochila. */
  gems: number;
  bestRun: number;
  rank: 1 | 2 | 3 | 4;
}

export type Phase = 'ask' | 'wrong' | 'dig' | 'hit' | 'result' | 'done';

export type FocusTarget = 'answer' | 'continue' | 'dig' | 'hit' | 'next' | 'summary';

export interface State {
  phase: Phase;
  /** Cambia al reiniciar: vuelve a montar la mina. */
  game: number;
  /** Pregunta actual. */
  at: number;
  /** Las respuestas de la pregunta, ya revueltas. */
  options: EsmeraldasOption[];
  /** Respuestas descartadas. */
  crossed: number[];
  /** La respuesta equivocada que se acaba de elegir. */
  slip: number | null;
  wall: Cell[];
  /** Cuántas paredes se han abierto. */
  walls: number;
  /** La pared de ahora se acaba de abrir. */
  fresh: boolean;
  /** La roca donde está el cursor (la única que recibe el tabulador). */
  cursor: number;
  strike: Strike | null;
  strikes: number;
  haul: Haul | null;
  /** Tiene el mazo listo para el próximo golpe. */
  big: boolean;
  bag: GemKind[];
  /** El último acierto. */
  last: { text: string; points: number } | null;
  /** Sube con cada paso mostrado. */
  turn: number;
  tries: Record<string, number>;
  run: number;
  score: number;
  firstTry: number;
  attempts: number;
  /** Golpes dados y cuántos sacaron al menos una esmeralda. */
  blows: number;
  hits: number;
  bestRun: number;
  focus: { to: FocusTarget; n: number } | null;
  notice: string;
}
