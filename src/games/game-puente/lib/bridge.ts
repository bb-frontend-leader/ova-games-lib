/* Las reglas de la obra: la cercha, lo que aguanta cada viga y la prueba de carga */
import type {
  Effort,
  Material,
  Pieces,
  Placement,
  PuenteOption,
  PuenteQuestion,
  Rank,
  Slot,
  Stress,
  VehicleId
} from '../types/types';

export const LETTERS = ['A', 'B', 'C', 'D'];

export const SCORE = { first: 20, retry: 10, spare: 10, crew: 10, approved: 50 };

/** Toneladas que aguanta cada material según el esfuerzo del sitio. */
export const STRENGTH: Record<Material, Record<Effort, number>> = {
  steel: { 1: 40, 2: 40, 3: 40 },
  wood: { 1: 40, 2: 18, 3: 8 }
};

/** En el orden de la prueba de carga: de menor a mayor peso (toneladas). */
export const VEHICLES: { id: VehicleId; weight: number; points: number }[] = [
  { id: 'moto', weight: 0.2, points: 10 },
  { id: 'carro', weight: 1.5, points: 15 },
  { id: 'chiva', weight: 8, points: 20 },
  { id: 'volqueta', weight: 18, points: 30 },
  { id: 'mula', weight: 35, points: 45 }
];

/** El vehículo más pesado que pasa con esa resistencia. */
export const limitOf = (capacity: number) => VEHICLES.filter(({ weight }) => weight <= capacity).at(-1)!.id;

/** Tramos de la cercha: con muchas preguntas, un puente más largo. */
export const panelsFor = (questions: number) => (questions <= 11 ? 4 : 5);

/** Cortante del tramo y momento del nudo con una carga repartida (una unidad en cada nudo de abajo). */
const shear = (panels: number, panel: number) => (panels - 1) / 2 - panel;
const moment = (panels: number, joint: number) => (joint * (panels - joint)) / 2;

/**
 * Los huecos de una cercha Warren apoyada en sus extremos, de izquierda a derecha. El esfuerzo y la forma de trabajar
 * salen de la estática: las vigas de arriba cargan más al centro y las diagonales, junto a los apoyos.
 */
export const slotsFor = (panels: number): Slot[] => {
  // En un triángulo equilátero las diagonales y las vigas de arriba se comparan con la misma medida
  const most = moment(panels, Math.floor(panels / 2));
  const effortOf = (force: number): Effort => {
    const ratio = Math.abs(force) / most;

    return ratio >= 0.85 ? 3 : ratio >= 0.5 ? 2 : 1;
  };
  const stressOf = (force: number): Stress => (force > 0 ? 'push' : force < 0 ? 'pull' : 'none');
  const slots: Slot[] = [];
  const add = (slot: Omit<Slot, 'id'>) => slots.push({ ...slot, id: slots.length });

  for (let panel = 0; panel < panels; panel++) {
    const force = shear(panels, panel);
    const effort = effortOf(force);

    add({ kind: 'rise', panel, n: panel * 2 + 1, effort, stress: stressOf(force) });

    if (panel < panels - 1) {
      add({ kind: 'top', panel, n: panel + 1, effort: effortOf(moment(panels, panel + 1)), stress: 'push' });
    }

    add({ kind: 'fall', panel, n: panel * 2 + 2, effort, stress: stressOf(-force) });
  }

  return slots;
};

/**
 * La obra empieza con tantos huecos como preguntas: lo que sobra ya está montado en acero, repartido entre los sitios
 * de mucho y de poco esfuerzo.
 */
export const piecesFor = (slots: Slot[], questions: number): Pieces => {
  const ready = Math.max(0, slots.length - questions);
  const sorted = [...slots].sort((a, b) => b.effort - a.effort || a.id - b.id);
  const pieces: Pieces = slots.map(() => null);

  for (let k = 0; k < ready; k++) {
    pieces[sorted[Math.floor(((k + 0.5) * slots.length) / ready)].id] = { material: 'steel', preset: true };
  }

  return pieces;
};

/** Dónde puede ir la viga: en los huecos libres; si no queda ninguno, el acero puede reemplazar madera. */
export const targetsFor = (pieces: Pieces, material: Material) => {
  const ids = pieces.map((_, id) => id);
  const free = ids.filter((id) => !pieces[id]);

  return free.length || material === 'wood' ? free : ids.filter((id) => pieces[id]?.material === 'wood');
};

/** El puente es tan fuerte como su viga más débil. */
export const capacityOf = (slots: Slot[], pieces: Pieces) =>
  Math.min(
    STRENGTH.steel[1],
    ...slots.map(({ id, effort }) => {
      const piece = pieces[id];

      return piece ? STRENGTH[piece.material][effort] : Infinity;
    })
  );

/** Las vigas que no aguantan ese peso. */
export const weakOf = (slots: Slot[], pieces: Pieces, weight: number) =>
  slots
    .filter(({ id, effort }) => {
      const piece = pieces[id];

      return piece && STRENGTH[piece.material][effort] < weight;
    })
    .map(({ id }) => id);

/** Cada tercer acierto seguido a la primera llega la cuadrilla. */
export const hasCrew = (run: number) => run > 0 && run % 3 === 0;

/** La madera que más limita el puente (la de sitios de poco esfuerzo no estorba). */
export const weakestWood = (slots: Slot[], pieces: Pieces) =>
  slots
    .filter(({ id, effort }) => effort > 1 && pieces[id]?.material === 'wood')
    .sort((a, b) => b.effort - a.effort || a.id - b.id)[0]?.id ?? null;

/** Instala la viga (o la guarda de repuesto) y, si toca, deja trabajar a la cuadrilla. */
export const settle = (slots: Slot[], pieces: Pieces, slot: number | null, material: Material, run: number) => {
  const next = [...pieces];

  if (slot !== null) next[slot] = { material };

  let reinforced: number | null = null;
  let bonus = 0;

  if (hasCrew(run)) {
    reinforced = weakestWood(slots, next);

    if (reinforced === null) bonus = SCORE.crew;
    else next[reinforced] = { material: 'steel' };
  }

  const placed: Placement = {
    slot,
    material,
    reinforced,
    bonus,
    points: bonus + (slot === null ? SCORE.spare : 0)
  };

  return { pieces: next, placed };
};

export const materialFor = (first: boolean): Material => (first ? 'steel' : 'wood');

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

/** El premio final: si cruzaron todos, lo mejor es para quien más supo; si no, el puente quedó por reforzar. */
export const rankOf = (firstTry: number, total: number, passed: number): Rank => {
  const knew = total ? firstTry / total : 0;

  if (passed === VEHICLES.length) return knew >= 0.8 ? 1 : 2;

  return knew >= 0.5 ? 3 : 4;
};

/** Lo que empieza de cero en cada pregunta. */
export const startTurn = (question: PuenteQuestion) => {
  const options: PuenteOption[] = shuffle(
    question.answers.map(({ label, state }) => ({ text: label, ok: state === 'success' }))
  );

  return { options, crossed: [] as number[], slip: null, hand: null, placed: null, last: null };
};
