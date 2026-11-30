export const SCORE = {
  /** Por cada olla con dulces, al acertar la pregunta en el primer intento. */
  first: 10,
  /** Por cada olla con dulces, en un intento posterior. */
  retry: 5,
  /** Premio por terminar una ronda sin errores. */
  clean: 20
};

/** Tiempos (ms): las vueltas antes del primer palazo, cada palazo y lo que se espera al final. */
export const SPIN_MS = 600;
export const STRIKE_MS = 700;
export const SETTLE_MS = 350;

export const FX_COLORS = ['#ffd34d', '#e0306a', '#ffffff', '#2fa56b', '#4aa8ff'];

/** Nivel final según las preguntas acertadas al primer intento. */
export const rankOf = (firstTry: number, total: number): 1 | 2 | 3 | 4 => {
  const ratio = total ? firstTry / total : 0;

  if (ratio === 1) return 1;
  if (ratio >= 0.7) return 2;

  return ratio >= 0.4 ? 3 : 4;
};

export const i18n = {
  es: {
    hud: { score: 'Puntos', candies: 'Dulces', questions: 'Preguntas', run: 'Racha' },
    round: (at: number, total: number) => `Ronda ${at} de ${total}`,
    answers: 'Ollas',
    several: 'Marque todas las respuestas correctas: puede haber más de una.',
    marked: (count: number) => {
      if (!count) return 'No ha marcado ninguna olla.';

      return count === 1 ? '1 olla marcada.' : `${count} ollas marcadas.`;
    },
    mark: (pot: number) => `Marcó la olla ${pot}.`,
    unmark: (pot: number) => `Quitó la marca de la olla ${pot}.`,
    smash: (count: number) => (count ? `¡A romper! (${count})` : '¡A romper!'),
    smashKey: 'r',
    swinging: '¡Dando vueltas y repartiendo palazos!',
    peek: 'Mirar por la venda',
    peekHelp: 'Dice cuántas ollas tienen dulces. Una vez por ronda.',
    peeked: (count: number) =>
      count === 1
        ? 'Por la venda se ve que 1 olla tiene dulces.'
        : `Por la venda se ve que ${count} ollas tienen dulces.`,
    hit: { title: '¡Lluvia de dulces!', next: 'Siguiente pregunta' },
    wrong: {
      title: (water: boolean) => (water ? '¡Le cayó de todo!' : '¡Faltaron dulces!'),
      sweets: 'Con dulces',
      empty: 'Con agua o harina',
      none: 'Ninguna',
      missed: 'Todavía quedaron dulces colgando.',
      back: 'La pregunta volverá más adelante con las ollas revueltas.',
      next: 'Seguir'
    },
    won: {
      title: '¡Fiesta completa!',
      bonus: (points: number) => `Premio por no fallar en la ronda: +${points}`,
      noBonus: 'Terminó la ronda, aunque con algún chapuzón.',
      review: 'Respuestas de la ronda',
      next: 'Siguiente ronda',
      finish: 'Ver resultados'
    },
    live: {
      question: (text: string) => `Pregunta: ${text}`,
      round: (title: string) => `Nueva ronda: ${title}.`,
      restart: 'Empieza una nueva fiesta.'
    },
    summary: {
      kicker: 'Fin de la fiesta',
      ranks: { 1: '¡Puntería perfecta!', 2: '¡Gran fiesta!', 3: '¡Buenos palazos!', 4: '¡Fiesta terminada!' },
      text: (total: number) => `Resolvió las ${total} preguntas y rompió todas las ollas con dulces.`,
      score: 'Puntos',
      candies: 'Dulces',
      firstTry: 'A la primera',
      run: 'Mejor racha',
      splashes: 'Chapuzones',
      clean: 'Rondas sin fallar',
      review: 'Repasar las preguntas',
      again: 'Armar otra fiesta'
    },
    init: {
      title: 'Rompa la olla',
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada olla guarda una respuesta. Marque todas las correctas y pulse «¡A romper!».',
        'Acierta solo si rompe todas las ollas con dulces y ninguna otra.',
        'Las ollas equivocadas sueltan agua o harina. La pregunta volverá más adelante y valdrá la mitad.',
        'Una ronda sin errores tiene premio.',
        'Una vez por ronda puede mirar por la venda para saber cuántas ollas tienen dulces. Teclas: 1 a 6 para marcar y R para romper.'
      ],
      back: 'Volver',
      start: '¡A romper ollas!'
    }
  },
  en: {
    hud: { score: 'Score', candies: 'Candy', questions: 'Questions', run: 'Streak' },
    round: (at: number, total: number) => `Round ${at} of ${total}`,
    answers: 'Pots',
    several: 'Mark every correct answer: there may be more than one.',
    marked: (count: number) => {
      if (!count) return 'No pots marked yet.';

      return count === 1 ? '1 pot marked.' : `${count} pots marked.`;
    },
    mark: (pot: number) => `Pot ${pot} marked.`,
    unmark: (pot: number) => `Pot ${pot} unmarked.`,
    smash: (count: number) => (count ? `Smash! (${count})` : 'Smash!'),
    smashKey: 's',
    swinging: 'Spinning and swinging!',
    peek: 'Peek under the blindfold',
    peekHelp: 'Tells how many pots hold candy. Once per round.',
    peeked: (count: number) =>
      count === 1 ? 'Peeking shows that 1 pot holds candy.' : `Peeking shows that ${count} pots hold candy.`,
    hit: { title: 'Candy shower!', next: 'Next question' },
    wrong: {
      title: (water: boolean) => (water ? 'You got splashed!' : 'Candy left behind!'),
      sweets: 'With candy',
      empty: 'With water or flour',
      none: 'None',
      missed: 'Some candy is still hanging.',
      back: 'The question will come back later with the pots shuffled.',
      next: 'Continue'
    },
    won: {
      title: 'Party complete!',
      bonus: (points: number) => `Flawless round award: +${points}`,
      noBonus: 'Round finished, although you got a soaking.',
      review: 'Round answers',
      next: 'Next round',
      finish: 'See results'
    },
    live: {
      question: (text: string) => `Question: ${text}`,
      round: (title: string) => `New round: ${title}.`,
      restart: 'A new party begins.'
    },
    summary: {
      kicker: 'Party over',
      ranks: { 1: 'Perfect aim!', 2: 'Great party!', 3: 'Good swings!', 4: 'Party finished!' },
      text: (total: number) => `You solved all ${total} questions and smashed every candy pot.`,
      score: 'Score',
      candies: 'Candy',
      firstTry: 'First try',
      run: 'Best streak',
      splashes: 'Splashes',
      clean: 'Flawless rounds',
      review: 'Review the questions',
      again: 'Throw another party'
    },
    init: {
      title: 'Break the pot',
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Each pot holds an answer. Mark every correct one and press “Smash!”.',
        'You only succeed if you smash every candy pot and no other.',
        'Wrong pots spill water or flour. The question comes back later and is worth half.',
        'A round without mistakes earns an award.',
        'Once per round you can peek under the blindfold to know how many pots hold candy. Keys: 1 to 6 to mark and S to smash.'
      ],
      back: 'Back',
      start: 'Start smashing!'
    }
  }
};
