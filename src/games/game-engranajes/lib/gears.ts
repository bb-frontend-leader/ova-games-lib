import type { EngranajesQuestion, Fit, Machine, Rank, Spin, State, Theme } from '../types/types';

export const SCORE = { first: 20, retry: 10, streak: 10, exact: 10, guess: 20 };
/** Cada cuántas respuestas seguidas a la primera hay premio. */
export const STREAK = 3;
export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
export const THEMES: Theme[] = ['pulper', 'trapiche', 'corn', 'clock', 'carousel'];

/** Engranajes por máquina, como mucho: así la cadena se ve completa en un celular. */
const PER_MACHINE = 3;
/** Tope a la suma de los radios de una cadena de tres, para que no queden diminutos. */
const LONG_CHAIN_CM = 14;

/** Cuántos engranajes (preguntas) lleva cada máquina: máximo tres y repartidos parejo. */
export const groupsOf = (total: number) => {
  const count = Math.max(1, Math.ceil(total / PER_MACHINE));
  const base = Math.floor(total / count);

  return Array.from({ length: count }, (_, i) => base + (i < total % count ? 1 : 0));
};

export const shuffle = <T>(list: T[], random: () => number = Math.random) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));

    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

const pick = <T>(list: T[], random: () => number) => list[Math.floor(random() * list.length)];

/** Los tamaños que hay en el taller. */
const SIZES = [1, 2, 3, 4, 5];

/** Tres tamaños, de menor a mayor: el que encaja y dos que no. El correcto no tiene puesto fijo en la fila. */
export const trayOf = (right: number, random: () => number = Math.random) => {
  const smaller = shuffle(
    SIZES.filter((cm) => cm < right),
    random
  );
  const bigger = shuffle(
    SIZES.filter((cm) => cm > right),
    random
  );
  // Cuántos de los otros dos pueden ser más pequeños
  const below = pick(
    [0, 1, 2].filter((n) => n <= smaller.length && 2 - n <= bigger.length),
    random
  );

  return [right, ...smaller.slice(0, below), ...bigger.slice(0, 2 - below)].sort((a, b) => a - b);
};

export const buildMachines = (total: number, random: () => number = Math.random): Machine[] => {
  // Cada partida empieza por una máquina distinta
  const first = Math.floor(random() * THEMES.length);

  return groupsOf(total).map((count, i) => {
    const gears = Array.from({ length: count }, () => pick([2, 3, 4], random));
    const ends = [pick([2, 3], random), pick([2, 3], random)];
    const sum = () => [...gears, ...ends].reduce((all, cm) => all + cm, 0);

    while (count === PER_MACHINE && sum() > LONG_CHAIN_CM) gears[gears.indexOf(Math.max(...gears))] -= 1;

    return {
      theme: THEMES[(first + i) % THEMES.length],
      motor: pick<Spin>([1, -1], random),
      radii: [ends[0], ...gears, ends[1]],
      trays: gears.map((cm) => trayOf(cm, random))
    };
  });
};

/** La máquina de una pregunta y el puesto de su engranaje dentro de ella (desde 0). */
export const placeOf = (machines: Machine[], at: number) => {
  let rest = at;

  for (let index = 0; index < machines.length; index++) {
    const count = machines[index].trays.length;

    if (rest < count) return { index, slot: rest };

    rest -= count;
  }

  const index = machines.length - 1;

  return { index, slot: Math.max(0, machines[index].trays.length - 1) };
};

export const fitOf = (cm: number, right: number): Fit => (cm === right ? 'ok' : cm > right ? 'big' : 'small');

/** En cada contacto el giro se invierte. */
export const spinOf = (machine: Machine, gear: number): Spin => (gear % 2 ? -machine.motor : machine.motor) as Spin;

export const outputSpin = (machine: Machine) => spinOf(machine, machine.radii.length - 1);

/** Vueltas de la máquina por cada vuelta del motor: solo importan el primer engranaje y el último. */
export const speedOf = (machine: Machine) => machine.radii[0] / machine.radii[machine.radii.length - 1];

export const isStreak = (run: number) => run > 0 && run % STREAK === 0;

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

export const rankOf = (firstTry: number, exact: number, guessed: number, total: number, machines: number): Rank => {
  const knew = firstTry / total;
  const skill = (exact + guessed) / (total + machines);
  const both = (knew + skill) / 2;

  if (knew >= 0.8 && skill >= 0.8) return 1;
  if (both >= 0.65) return 2;
  return both >= 0.4 ? 3 : 4;
};

/** El enunciado sin etiquetas, para anunciarlo. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

type Turn = Pick<State, 'options' | 'crossed' | 'slip' | 'tried' | 'misfit' | 'placed' | 'last' | 'guess'>;

/** Lo que cambia con cada pregunta nueva. */
export const startTurn = (question: EngranajesQuestion): Turn => ({
  options: shuffle(question.answers.map(({ label, state }) => ({ text: label, ok: state === 'success' }))),
  crossed: [],
  slip: null,
  tried: [],
  misfit: null,
  placed: null,
  last: null,
  guess: null
});
