import type { AvesOption, AvesQuestion, BirdId, DecoyId, Lens, Quality, Rank, Side, Spot } from '../types/types';

export const LETTERS = ['A', 'B', 'C', 'D'];

/** En el orden del álbum. */
export const BIRD_IDS: BirdId[] = [
  'condor',
  'tucan',
  'colibri',
  'gallito',
  'guacamaya',
  'barranquero',
  'garza',
  'carpintero'
];

export const DECOY_IDS: DecoyId[] = ['heliconia', 'mariposa', 'frutas'];

/** Lo que vale una foto nítida: entre más difícil de ver, más. */
export const WORTH: Record<BirdId, number> = {
  condor: 40,
  gallito: 40,
  guacamaya: 30,
  barranquero: 30,
  tucan: 30,
  colibri: 20,
  carpintero: 20,
  garza: 20
};

export const SCORE = { first: 20, retry: 10, fresh: 10, album: 50 };

/** Escondites de cada búsqueda: tres con aves y uno que engaña. */
export const SPOTS = 4;

/** El anillo de enfoque: de 0 a 100, y a cuánto del punto exacto la foto todavía sirve. */
export const LENS = { step: 5, sharp: 5, fair: 15, min: 20, max: 80, from: 30, to: 45 };

export const shuffle = <T>(list: T[], random: () => number = Math.random) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

const any = <T>(list: T[], random: () => number) => list[Math.min(list.length - 1, Math.floor(random() * list.length))];

/**
 * Los escondites de una búsqueda: siempre hay al menos un ave que falta en el álbum (si queda alguna), otras dos al
 * azar y algo que engaña, revueltos y mostrando cada uno la cabeza o la cola.
 */
export const spotsFor = (album: BirdId[], random: () => number = Math.random): Spot[] => {
  const missing = BIRD_IDS.filter((id) => !album.includes(id));
  const sure = missing.length ? any(missing, random) : any(BIRD_IDS, random);
  const others = shuffle(
    BIRD_IDS.filter((id) => id !== sure),
    random
  ).slice(0, SPOTS - 2);
  const side = (): Side => (random() < 0.5 ? 'head' : 'tail');

  return shuffle<Spot>(
    [
      ...[sure, ...others].map((id): Spot => ({ kind: 'bird', id, side: side() })),
      { kind: 'decoy', id: any(DECOY_IDS, random), side: side() }
    ],
    random
  );
};

/** El escondite que señala la guía: el ave que falta que más vale (nulo si no falta ninguna de las que se asoman). */
export const guideFor = (spots: Spot[], album: BirdId[]) => {
  let best: number | null = null;
  let worth = 0;

  spots.forEach((spot, i) => {
    if (spot.kind === 'bird' && !album.includes(spot.id) && WORTH[spot.id] > worth) {
      best = i;
      worth = WORTH[spot.id];
    }
  });

  return best;
};

/** Cada tercer acierto seguido, la guía ayuda. */
export const hasGuide = (run: number) => run > 0 && run % 3 === 0;

/** Empieza desenfocado: a varios pasos del punto exacto. */
export const lensFor = (random: () => number = Math.random): Lens => {
  const pick = (min: number, max: number) =>
    min + Math.min((max - min) / LENS.step, Math.floor(random() * ((max - min) / LENS.step + 1))) * LENS.step;
  const target = pick(LENS.min, LENS.max);
  const gap = pick(LENS.from, LENS.to);

  return { target, value: Math.min(100, Math.max(0, target > 50 ? target - gap : target + gap)) };
};

export const offOf = ({ value, target }: Lens) => Math.abs(value - target);

export const qualityOf = (off: number): Quality => (off <= LENS.sharp ? 'sharp' : off <= LENS.fair ? 'fair' : 'blurry');

/** Cuántos píxeles de desenfoque se ven a esa distancia. */
export const blurFor = (off: number) => (off <= LENS.sharp ? 0 : Math.min(14, 1 + (off - LENS.sharp) * 0.45));

/** La foto borrosa no sirve; la regular vale la mitad. */
export const shotOf = (spot: Spot, off: number, album: BirdId[]) => {
  const quality = qualityOf(off);
  const counts = spot.kind === 'bird' && quality !== 'blurry';
  const fresh = counts && !album.includes(spot.id);
  const complete = fresh && album.length === BIRD_IDS.length - 1;
  const base = counts ? WORTH[spot.id] * (quality === 'sharp' ? 1 : 0.5) : 0;

  return {
    quality,
    off,
    fresh,
    complete,
    points: base + (fresh ? SCORE.fresh : 0) + (complete ? SCORE.album : 0)
  };
};

/** El sello que le queda a la foto. */
export const stampOf = (spot: Spot, { quality, fresh }: { quality: Quality; fresh: boolean }) =>
  spot.kind === 'decoy' ? 'decoy' : quality === 'blurry' ? 'blurry' : fresh ? 'fresh' : 'again';

/** Qué tan clara se ve: de 0 (muy borrosa) a 3 (nítida). */
export const levelOf = (off: number) => (off <= LENS.sharp ? 3 : off <= LENS.fair ? 2 : off <= LENS.fair * 2 ? 1 : 0);

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

/** El texto sin etiquetas, para los avisos del lector de pantalla. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** El premio final: pesa sobre todo lo que se sabía, y algo lo que quedó en el álbum. */
export const rankOf = (firstTry: number, total: number, species: number): Rank => {
  const knew = total ? firstTry / total : 0;
  const found = total ? Math.min(1, species / Math.min(BIRD_IDS.length, total)) : 0;
  const mark = knew * 0.7 + found * 0.3;

  return mark >= 0.85 ? 1 : mark >= 0.6 ? 2 : mark >= 0.35 ? 3 : 4;
};

/** Lo que empieza de cero en cada pregunta. */
export const startTurn = (question: AvesQuestion) => {
  const options: AvesOption[] = shuffle(
    question.answers.map(({ label, state }) => ({ text: label, ok: state === 'success' }))
  );

  return {
    options,
    crossed: [] as number[],
    slip: null,
    spots: [] as Spot[],
    guide: null,
    pick: null,
    lens: null,
    shot: null,
    last: null
  };
};
