import type { Rank, Throw, TrickId, TrompoOption, TrompoQuestion, Turn } from '../types/types';

export const LETTERS = ['A', 'B', 'C', 'D'];

/** El giro que da cada tiro. */
export const SPIN: Record<Throw, number> = { clean: 100, good: 80, weak: 60 };

/** El giro extra de la punta encerada. */
export const WAX = 20;

/** El tope del medidor de giro. */
export const MAX_SPIN = SPIN.clean + WAX;

/**
 * Los trucos: cuánto giro necesitan para salir, cuánto gastan y cuánto dan. Con un tiro limpio salen los cuatro, pero
 * solo empezando por los que más piden.
 */
export const TRICKS: Record<TrickId, { needs: number; cost: number; points: number }> = {
  sleep: { needs: 80, cost: 20, points: 15 },
  palm: { needs: 55, cost: 25, points: 20 },
  swing: { needs: 40, cost: 20, points: 10 },
  walk: { needs: 15, cost: 15, points: 5 }
};

export const TRICK_IDS = Object.keys(TRICKS) as TrickId[];

export const SCORE = { first: 20, retry: 10, request: 10, full: 15 };

/** Distancia al centro de la barra (de 0 a 1) para cada tipo de tiro. */
export const ZONE = { clean: 0.09, good: 0.24 };

/** Tiempos, en milisegundos. */
export const TIME = {
  /** Lo que tarda en enrollarse la pita: mientras tanto la aguja no se mueve. */
  wind: 700,
  /** El vuelo del trompo. */
  flight: 800,
  /** Lo que dura un truco antes de poder hacer otro. */
  trick: 600,
  /** Lo que se ve el último truco antes de que el trompo se acueste. */
  end: 1100
};

/** Lo que tarda la aguja en ir y volver: en la primera pregunta va suave y en la última, rápido. */
export const sweepFor = (at: number, total: number) => Math.round(2300 - (total > 1 ? at / (total - 1) : 0) * 800);

/** Dónde está la aguja (de 0 a 1). Sale del extremo cuando la pita ya está enrollada. */
export const needleAt = (now: number, start: number, sweep: number) => {
  const time = now - start - TIME.wind;

  if (time <= 0) return 0;

  const k = (time % sweep) / sweep;

  return k < 0.5 ? k * 2 : 2 - k * 2;
};

export const throwOf = (needle: number): Throw => {
  const off = Math.abs(needle - 0.5);

  return off <= ZONE.clean ? 'clean' : off <= ZONE.good ? 'good' : 'weak';
};

export const canDo = (id: TrickId, spin: number, done: TrickId[]) => !done.includes(id) && spin >= TRICKS[id].needs;

export const canDoAny = (spin: number, done: TrickId[]) => TRICK_IDS.some((id) => canDo(id, spin, done));

/** El turno después de hacer un truco, y los puntos que da. */
export const doTrick = (play: Turn, id: TrickId, request: TrickId) => {
  const done = [...play.done, id];
  const pleased = id === request;
  const full = done.length === TRICK_IDS.length;
  const points = TRICKS[id].points + (pleased ? SCORE.request : 0) + (full ? SCORE.full : 0);

  return {
    points,
    play: { ...play, done, points: play.points + points, pleased: play.pleased || pleased, full }
  };
};

export const pickRequest = (random: () => number = Math.random) =>
  TRICK_IDS[Math.min(TRICK_IDS.length - 1, Math.floor(random() * TRICK_IDS.length))];

/** Cada tercer acierto seguido se encera la punta. */
export const hasWax = (run: number) => run > 0 && run % 3 === 0;

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

export const shuffle = <T>(list: T[], random: () => number = Math.random) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

/** El texto sin etiquetas, para los avisos del lector de pantalla. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** El premio final: pesa sobre todo lo que se sabía, y algo lo que se hizo con el trompo (tres trucos es un buen turno). */
export const rankOf = (firstTry: number, total: number, tricks: number, turns: number): Rank => {
  const knew = total ? firstTry / total : 0;
  const played = turns ? Math.min(1, tricks / (turns * 3)) : 0;
  const mark = knew * 0.7 + played * 0.3;

  return mark >= 0.85 ? 1 : mark >= 0.6 ? 2 : mark >= 0.35 ? 3 : 4;
};

/** Lo que empieza de cero en cada pregunta. */
export const startTurn = (question: TrompoQuestion) => {
  const options: TrompoOption[] = shuffle(
    question.answers.map(({ label, state }) => ({ text: label, ok: state === 'success' }))
  );

  return {
    options,
    crossed: [] as number[],
    slip: null,
    wax: false,
    spin: 0,
    aim: null,
    play: null,
    ending: false,
    last: null
  };
};
