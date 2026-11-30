import type { Height, Move, Pitch, Rank, State, Throw, YermisOption, YermisQuestion } from '../types/types';

export const LETTERS = ['A', 'B', 'C', 'D'];

export const HEIGHTS: Height[] = ['high', 'chest', 'low'];

/** En el mismo orden de las alturas: de arriba hacia abajo. */
export const MOVES: Move[] = ['duck', 'catch', 'jump'];

/** La movida que sirve contra cada altura. */
export const ANSWER_TO: Record<Height, Move> = { high: 'duck', chest: 'catch', low: 'jump' };

export const SCORE = { first: 20, retry: 10, dodge: 10 };

const STREAK_BONUS = { step: 5, max: 20 };

const pick = <T>(list: T[], random: () => number) => list[Math.floor(random() * list.length)];

/**
 * El pelotazo que viene. El primero es honesto; después el ponchador a veces amaga (el brazo apunta a un lado y la
 * pelota va hacia donde mira), y más seguido cuando la torre va por la mitad.
 */
export const pitchFor = (throws: number, total: number, random: () => number = Math.random): Pitch => {
  const look = pick(HEIGHTS, random);
  const chance = throws === 0 ? 0 : throws < total / 2 ? 0.35 : 0.55;
  const arm =
    random() < chance
      ? pick(
          HEIGHTS.filter((height) => height !== look),
          random
        )
      : look;

  return { arm, look };
};

/** Cada vez seguida que se libra suma un poco más. */
export const bonusFor = (streak: number) => Math.min(STREAK_BONUS.max, streak * STREAK_BONUS.step);

/** Cada tercer acierto seguido, un compañero avisa. */
export const hasTip = (run: number) => run > 0 && run % 3 === 0;

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

/** Resuelve el pelotazo: al librarse suben la tapa de ahora y las que estaban en el suelo. */
export const resolve = (state: Pick<State, 'pitch' | 'pending' | 'streak'>, move: Move): Throw => {
  const pitch = state.pitch as Pitch;
  const safe = ANSWER_TO[pitch.look] === move;
  const bonus = safe ? bonusFor(state.streak) : 0;

  return {
    ...pitch,
    move,
    safe,
    bonus,
    caps: safe ? state.pending + 1 : 0,
    points: safe ? SCORE.dodge + bonus : 0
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

export const rankOf = (firstTry: number, total: number, dodges: number, throws: number): Rank => {
  const mark = (firstTry / total) * 0.7 + (throws ? dodges / throws : 0) * 0.3;

  if (mark >= 0.85) return 1;
  if (mark >= 0.6) return 2;
  if (mark >= 0.35) return 3;

  return 4;
};

/** Lo que cambia al empezar una pregunta. */
export const startTurn = (question: YermisQuestion) => ({
  options: shuffle<YermisOption>(
    question.answers.map(({ label, state }) => ({ text: label, ok: state === 'success' }))
  ),
  crossed: [] as number[],
  slip: null,
  pitch: null,
  shot: null,
  tip: false,
  last: null
});
