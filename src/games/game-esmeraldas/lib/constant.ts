import type { Content, GemKind, Haul } from '../types/types';

export const SCORE = {
  /** Por acertar la pregunta al primer intento. */
  first: 20,
  /** Por acertarla en un intento posterior. */
  retry: 10,
  chip: 10,
  gem: 20,
  drop: 40,
  /** Por sacar todas las esmeraldas de una pared. */
  cleared: 30
};

export const GEM_COLORS = ['#5ef0a8', '#12b76a', '#c8ffe4', '#ffffff', '#ffd36b'];
export const ROCK_COLORS = ['#8a7566', '#5d4a3d', '#b3a095', '#3d2f26'];

type Gems = Record<GemKind, string>;

/** «una esmeralda y 2 chispas»: `forms` trae cómo se dice una sola y el plural. */
const list = (found: GemKind[], forms: Record<GemKind, [string, string]>, and: string) => {
  const items = (Object.keys(forms) as GemKind[]).flatMap((kind) => {
    const n = found.filter((other) => other === kind).length;

    return n ? [n === 1 ? forms[kind][0] : `${n} ${forms[kind][1]}`] : [];
  });

  return items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1]}`;
};

export const i18n = {
  es: {
    title: 'La mina de esmeraldas',
    hud: { score: 'Puntos', question: 'Pregunta', gems: 'Esmeraldas', run: 'Racha' },
    bag: 'Su mochila',
    bagEmpty: 'La mochila espera la primera esmeralda',
    gems: { chip: 'chispa', gem: 'esmeralda', drop: 'gota de aceite' } satisfies Gems,
    wall: 'Pared de la mina. Use las flechas para moverse.',
    cell: (row: number, col: number, what: string) => `Fila ${row}, columna ${col}: ${what}`,
    looks: ['roca sin brillo', 'destello débil', 'destello fuerte'],
    lead: 'sigue la veta',
    opened: {
      chip: 'excavada, había una chispa',
      gem: 'excavada, había una esmeralda',
      drop: 'excavada, había una gota de aceite',
      quartz: 'excavada, era cuarzo',
      rock: 'excavada, solo roca'
    } satisfies Record<Content, string>,
    legend: {
      lead: { title: 'Veta', text: 'hay esmeralda' },
      bright: { title: 'Brillo fuerte', text: 'muy probable' },
      faint: { title: 'Brillo débil', text: 'puede ser' }
    },
    questionOf: (at: number, total: number) => `Pregunta ${at} de ${total}`,
    answers: 'Respuestas',
    crossed: 'descartada',
    earn: 'Responda bien para dar un golpe de pica.',
    correct: '¡Correcto!',
    wrong: {
      banner: '¡Se resbaló la pica!',
      title: '¡Se resbaló la pica!',
      chosen: 'Respondió',
      back: 'Esa respuesta queda descartada.',
      next: 'Volver a intentar'
    },
    dig: {
      title: '¡A picar! Elija una roca',
      hitting: 'Picando…',
      mallet: 'Tiene el mazo: rompe la roca y las de al lado.',
      earned: '¡Tres aciertos seguidos!',
      fresh: 'Entró a una pared nueva.',
      hint: 'Toque una roca, o use las flechas y la tecla Enter.'
    },
    result: {
      title: ({ found, quartz }: Haul) => {
        if (found.includes('drop')) return '¡Gota de aceite!';
        if (found.length > 1) return `¡${found.length} esmeraldas!`;
        if (found.length) return found[0] === 'chip' ? '¡Una chispa!' : '¡Una esmeralda!';

        return quartz ? 'Era cuarzo' : 'Solo roca';
      },
      found: (found: GemKind[]) =>
        `Guardó en la mochila ${list(
          found,
          {
            drop: ['una gota de aceite', 'gotas de aceite'],
            gem: ['una esmeralda', 'esmeraldas'],
            chip: ['una chispa', 'chispas']
          },
          'y'
        )}.`,
      quartz: 'El cuarzo brilla, pero no es esmeralda.',
      rock: 'Detrás no había nada.',
      lead: (n: number) =>
        n === 1 ? 'La veta sigue: mire la roca marcada.' : 'La veta sigue: mire las rocas marcadas.',
      cleared: (points: number) => `¡Sacó todas las esmeraldas de esta pared! +${points}.`
    },
    next: 'Siguiente pregunta',
    finish: 'Salir de la mina',
    done: '¡Buena jornada!',
    live: {
      question: (at: number, text: string) => `Pregunta ${at}. ${text}`,
      restart: 'Empieza una nueva jornada.'
    },
    summary: {
      kicker: '¡Fin de la jornada!',
      ranks: { 1: '¡Maestro esmeraldero!', 2: '¡Gran jornada!', 3: '¡Buen trabajo!', 4: '¡Jornada cumplida!' },
      text: (total: number) => `Respondió las ${total} preguntas.`,
      score: 'Puntos',
      firstTry: 'Al primer intento',
      gems: 'Esmeraldas',
      run: 'Mejor racha',
      attempts: 'Respuestas dadas',
      review: 'Repasar las respuestas',
      again: 'Volver a la mina'
    },
    init: {
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Responda la pregunta: si acierta, da un golpe de pica en la roca que quiera.',
        'Los destellos avisan: entre más fuerte el brillo, más probable que haya esmeralda.',
        'Al encontrar una, la veta marca las rocas donde sigue.',
        'La chispa vale 10, la esmeralda 20 y la gota de aceite 40. Sacar todas las de una pared suma 30.',
        'Tres aciertos seguidos le dan el mazo, que rompe también las rocas de al lado.',
        'Si se equivoca, se resbala la pica y esa respuesta queda descartada.',
        'Teclas: 1 a 4 (o la letra) para responder, flechas para moverse y Enter para picar.'
      ],
      back: 'Volver',
      start: '¡A la mina!'
    }
  },
  en: {
    title: 'The emerald mine',
    hud: { score: 'Score', question: 'Question', gems: 'Emeralds', run: 'Streak' },
    bag: 'Your bag',
    bagEmpty: 'The bag is waiting for the first emerald',
    gems: { chip: 'chip', gem: 'emerald', drop: 'oil drop' } satisfies Gems,
    wall: 'Mine wall. Use the arrow keys to move.',
    cell: (row: number, col: number, what: string) => `Row ${row}, column ${col}: ${what}`,
    looks: ['dull rock', 'faint glint', 'strong glint'],
    lead: 'the vein goes on',
    opened: {
      chip: 'dug, it held a chip',
      gem: 'dug, it held an emerald',
      drop: 'dug, it held an oil drop',
      quartz: 'dug, it was quartz',
      rock: 'dug, just rock'
    } satisfies Record<Content, string>,
    legend: {
      lead: { title: 'Vein', text: 'emerald inside' },
      bright: { title: 'Strong glint', text: 'very likely' },
      faint: { title: 'Faint glint', text: 'maybe' }
    },
    questionOf: (at: number, total: number) => `Question ${at} of ${total}`,
    answers: 'Answers',
    crossed: 'ruled out',
    earn: 'Answer right to swing your pickaxe.',
    correct: 'Correct!',
    wrong: {
      banner: 'The pickaxe slipped!',
      title: 'The pickaxe slipped!',
      chosen: 'You answered',
      back: 'That answer is ruled out.',
      next: 'Try again'
    },
    dig: {
      title: 'Dig! Choose a rock',
      hitting: 'Digging…',
      mallet: 'You have the mallet: it breaks the rock and those beside it.',
      earned: 'Three right answers in a row!',
      fresh: 'You reached a new wall.',
      hint: 'Tap a rock, or use the arrow keys and Enter.'
    },
    result: {
      title: ({ found, quartz }: Haul) => {
        if (found.includes('drop')) return 'An oil drop!';
        if (found.length > 1) return `${found.length} emeralds!`;
        if (found.length) return found[0] === 'chip' ? 'A chip!' : 'An emerald!';

        return quartz ? 'It was quartz' : 'Just rock';
      },
      found: (found: GemKind[]) =>
        `Into the bag: ${list(
          found,
          { drop: ['an oil drop', 'oil drops'], gem: ['an emerald', 'emeralds'], chip: ['a chip', 'chips'] },
          'and'
        )}.`,
      quartz: 'Quartz shines, but it is no emerald.',
      rock: 'There was nothing behind it.',
      lead: (n: number) =>
        n === 1 ? 'The vein goes on: look at the marked rock.' : 'The vein goes on: look at the marked rocks.',
      cleared: (points: number) => `You got every emerald out of this wall! +${points}.`
    },
    next: 'Next question',
    finish: 'Leave the mine',
    done: 'A good day!',
    live: {
      question: (at: number, text: string) => `Question ${at}. ${text}`,
      restart: 'A new day begins.'
    },
    summary: {
      kicker: 'The day is over!',
      ranks: { 1: 'Master miner!', 2: 'A great day!', 3: 'Good work!', 4: 'Day complete!' },
      text: (total: number) => `You answered all ${total} questions.`,
      score: 'Score',
      firstTry: 'First try',
      gems: 'Emeralds',
      run: 'Best streak',
      attempts: 'Answers given',
      review: 'Review the answers',
      again: 'Back to the mine'
    },
    init: {
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Answer the question: get it right and you swing your pickaxe at any rock.',
        'Glints are clues: the stronger the shine, the likelier an emerald is inside.',
        'When you find one, the vein marks the rocks where it goes on.',
        'A chip is worth 10, an emerald 20 and an oil drop 40. Clearing a wall adds 30.',
        'Three right answers in a row win the mallet, which also breaks the rocks beside it.',
        'If you get it wrong the pickaxe slips and that answer is ruled out.',
        'Keys: 1 to 4 (or the letter) to answer, arrows to move and Enter to dig.'
      ],
      back: 'Back',
      start: 'Into the mine!'
    }
  }
};
