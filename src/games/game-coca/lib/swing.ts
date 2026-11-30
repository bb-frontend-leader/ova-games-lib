import type { CocaOption, CocaQuestion, Mode, Rank, State, Throw, TrickId } from '../types/types';

export const LETTERS = ['A', 'B', 'C', 'D'];

export const TRICKS: Record<TrickId, { beats: number; points: number; odds: number }> = {
  single: { beats: 1, points: 10, odds: 0.9 },
  double: { beats: 2, points: 25, odds: 0.65 },
  world: { beats: 3, points: 45, odds: 0.45 }
};

export const TRICK_IDS: TrickId[] = ['single', 'double', 'world'];

export const SCORE = { first: 20, retry: 10 };

/** Lo que dura un vaivén completo (ida y vuelta). */
export const PERIOD = 2000;

/** Cuánto se abre la pita en cada golpe, en grados. */
export const SWING = [28, 42, 56];

/** Franja del recorrido en la que se puede jalar: parte del vaivén a cada lado del centro. */
export const ZONE = { normal: 0.4, steady: 0.62 };

/** Sin jalar durante este tiempo, la bola se queda quieta (sin castigo). */
export const IDLE_MS = 9000;

const STEADY_ODDS = 0.12;
const STREAK_BONUS = { step: 5, max: 20 };

/** Dónde va la bola, de -1 a 1, a los `ms` de empezar a mecerse. Sale del centro. */
export const swingAt = (ms: number) => Math.sin((ms / PERIOD) * Math.PI * 2);

/** En qué paso por el centro va: cambia cada medio vaivén. Evita contar dos golpes en el mismo paso. */
export const crossingAt = (ms: number) => Math.round((ms / PERIOD) * 2);

export const zoneOf = (steady: boolean) => (steady ? ZONE.steady : ZONE.normal);

export const inZone = (position: number, steady: boolean) => Math.abs(position) <= zoneOf(steady);

export const oddsOf = (trick: TrickId, steady: boolean) =>
  Math.min(0.97, TRICKS[trick].odds + (steady ? STEADY_ODDS : 0));

/** Cada encajada seguida suma un poco más. */
export const bonusFor = (streak: number) => Math.min(STREAK_BONUS.max, streak * STREAK_BONUS.step);

/** Cada tercer acierto seguido da pulso firme. */
export const isSteady = (run: number) => run > 0 && run % 3 === 0;

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

/** Arma el lanzamiento: lo que vale depende de si encajó y de cuántas seguidas van. */
export const throwOf = (
  state: Pick<State, 'trick' | 'steady' | 'streak'>,
  { mode, caught, angle }: { mode: Mode; caught: boolean; angle: number }
): Throw => {
  const bonus = caught ? bonusFor(state.streak) : 0;

  return {
    trick: state.trick,
    steady: state.steady,
    mode,
    caught,
    angle,
    bonus,
    points: caught ? TRICKS[state.trick].points + bonus : 0
  };
};

export const shuffle = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

/** El texto sin etiquetas, para el lector de pantalla. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();

export const rankOf = (firstTry: number, total: number, catches: number, throws: number): Rank => {
  const mark = (firstTry / total) * 0.7 + (throws ? catches / throws : 0) * 0.3;

  if (mark >= 0.85) return 1;
  if (mark >= 0.6) return 2;
  if (mark >= 0.35) return 3;

  return 4;
};

/** Lo que cambia al empezar una pregunta. */
export const startTurn = (question: CocaQuestion) => ({
  options: shuffle<CocaOption>(question.answers.map(({ label, state }) => ({ text: label, ok: state === 'success' }))),
  crossed: [] as number[],
  slip: null,
  beat: 0,
  last: null
});
