export const SCORE = {
  /** Al primer intento. */
  first: 10,
  /** En un intento posterior. */
  retry: 5,
  /** Extra por cada acierto seguido (a partir del segundo). */
  streakStep: 2,
  streakCap: 5
};

/** Cuánto vale un premio cargado hasta la cima. */
export const CARRY_FACTOR = 2;
export const START_SAWDUST = 1;
export const MAX_SAWDUST = 2;
/** Aciertos seguidos que dan un puñado de aserrín. */
export const STREAK_SAWDUST = 3;

/** Tiempos (ms): el esfuerzo antes de saber el resultado y lo que se deja ver una subida. */
export const TENSION_MS = 650;
export const SHOW_MS = 1000;

export const FX_COLORS = ['#ffc928', '#c1121f', '#ffffff', '#2a9d4a', '#1d6fb8'];
export const GREASE_COLORS = ['#f2d16b', '#c9a227', '#fff1b8'];

/** Nivel final según las preguntas acertadas al primer intento. */
export const rankOf = (firstTry: number, total: number): 1 | 2 | 3 | 4 => {
  const ratio = total ? firstTry / total : 0;

  if (ratio === 1) return 1;
  if (ratio >= 0.7) return 2;

  return ratio >= 0.4 ? 3 : 4;
};

const times = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const i18n = {
  es: {
    hud: { score: 'Puntos', bag: 'En riesgo', sawdust: 'Aserrín', height: 'Tramo' },
    round: (at: number, total: number) => `Vara ${at} de ${total}`,
    choose: 'Elija la respuesta para subir',
    climbing: '¡Subiendo…!',
    meter: {
      prize: (label: string, steps: number) => `Siguiente premio: ${label}, a ${times(steps, 'acierto', 'aciertos')}.`,
      slipped: 'Resbaló: con el próximo acierto recupera la altura y sube un tramo.'
    },
    sawdust: 'Usar aserrín',
    sawdustHelp: 'Agarra mejor: descarta una respuesta o muestra una pista.',
    hint: 'Pista',
    discarded: 'Descartada',
    ok: '¡Subió un tramo!',
    earned: '¡Ganó un puñado de aserrín!',
    defaults: { sombrero: 'Sombrero', frutas: 'Canasta de frutas', lechona: 'Lechona' },
    offer: {
      title: (label: string) => `¡Alcanzó el premio: ${label}!`,
      text: '¿Qué hace con él?',
      bank: 'Bajarlo ya',
      bankText: (points: number) => `+${points} puntos seguros.`,
      carry: 'Cargarlo',
      carryText: (points: number) => `+${points} si llega a la cima. Se cae si resbala.`
    },
    live: {
      question: (text: string) => `Pregunta: ${text}`,
      discarded: (label: string) => `El aserrín descartó: ${label}.`,
      banked: (label: string, points: number) => `Bajó ${label}: ${points} puntos seguros.`,
      carried: (label: string, points: number) => `Cargó ${label}: ${points} puntos en riesgo.`,
      round: (title: string) => `Nueva vara: ${title}.`,
      restart: 'Empieza otra fiesta.'
    },
    wrong: {
      title: '¡Resbaló!',
      dropped: (list: string) => `Se cayó del morral: ${list}.`,
      safe: 'No llevaba premios en el morral: no perdió ninguno.',
      text: 'Esa respuesta no es correcta. La pregunta volverá.'
    },
    answered: 'Respondió',
    next: 'Volver a agarrarse',
    won: {
      title: '¡Coronó la vara!',
      prizes: 'Premios de esta vara',
      none: 'Esta vez los premios se quedaron en el suelo.',
      how: { banked: 'Bajado', doubled: 'Cargado hasta la cima (doble)', top: 'De la cima' },
      review: 'Respuestas de la vara',
      next: 'Siguiente vara',
      finish: 'Ver resultados'
    },
    summary: {
      kicker: 'Fin de la fiesta',
      ranks: {
        1: '¡Rey de la vara de premios!',
        2: '¡Gran trepada!',
        3: '¡Buen agarre!',
        4: '¡Fiesta terminada!'
      },
      text: (total: number) => `Resolvió las ${total} preguntas y coronó todas las varas.`,
      score: 'Puntos',
      questions: 'Preguntas',
      firstTry: 'A la primera',
      streak: 'Mejor racha',
      slips: 'Resbalones',
      lost: 'Premios caídos',
      loot: 'Su botín',
      review: 'Repasar las preguntas',
      again: 'Jugar otra vez'
    },
    init: {
      title: 'Vara de premios',
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada respuesta correcta sube un tramo de la vara.',
        'Al alcanzar un premio, decida: bajarlo ya (puntos seguros) o cargarlo (vale el doble si llega a la cima).',
        'Si se equivoca, resbala: se caen los premios que lleva cargando y la pregunta vuelve más adelante.',
        'El aserrín descarta una respuesta o muestra una pista. Empieza con uno y gana otro cada 3 aciertos seguidos.',
        'Responda tocando la opción o con las teclas 1 a 4.'
      ],
      back: 'Volver',
      start: '¡A trepar!'
    }
  },
  en: {
    hud: { score: 'Score', bag: 'At risk', sawdust: 'Sawdust', height: 'Step' },
    round: (at: number, total: number) => `Pole ${at} of ${total}`,
    choose: 'Pick the answer to climb',
    climbing: 'Climbing…!',
    meter: {
      prize: (label: string, steps: number) =>
        `Next prize: ${label}, ${times(steps, 'correct answer', 'correct answers')} away.`,
      slipped: 'You slipped: your next correct answer wins the height back and climbs one step.'
    },
    sawdust: 'Use sawdust',
    sawdustHelp: 'A better grip: removes one answer or shows a hint.',
    hint: 'Hint',
    discarded: 'Removed',
    ok: 'One step up!',
    earned: 'You earned a handful of sawdust!',
    defaults: { sombrero: 'Hat', frutas: 'Fruit basket', lechona: 'Roast feast' },
    offer: {
      title: (label: string) => `You reached a prize: ${label}!`,
      text: 'What will you do with it?',
      bank: 'Send it down',
      bankText: (points: number) => `+${points} safe points.`,
      carry: 'Carry it',
      carryText: (points: number) => `+${points} if you reach the top. It falls if you slip.`
    },
    live: {
      question: (text: string) => `Question: ${text}`,
      discarded: (label: string) => `The sawdust removed: ${label}.`,
      banked: (label: string, points: number) => `You sent down ${label}: ${points} safe points.`,
      carried: (label: string, points: number) => `You carry ${label}: ${points} points at risk.`,
      round: (title: string) => `New pole: ${title}.`,
      restart: 'A new festival begins.'
    },
    wrong: {
      title: 'You slipped!',
      dropped: (list: string) => `It fell from your bag: ${list}.`,
      safe: 'Your bag had no prizes: you lost none.',
      text: 'That answer is not correct. The question will come back.'
    },
    answered: 'You answered',
    next: 'Grab on again',
    won: {
      title: 'You reached the top!',
      prizes: 'Prizes from this pole',
      none: 'This time the prizes stayed on the ground.',
      how: { banked: 'Sent down', doubled: 'Carried to the top (double)', top: 'From the top' },
      review: 'Pole answers',
      next: 'Next pole',
      finish: 'See results'
    },
    summary: {
      kicker: 'The festival is over',
      ranks: { 1: 'Champion of the greasy pole!', 2: 'Great climb!', 3: 'Good grip!', 4: 'Festival over!' },
      text: (total: number) => `You solved all ${total} questions and topped every pole.`,
      score: 'Score',
      questions: 'Questions',
      firstTry: 'First try',
      streak: 'Best streak',
      slips: 'Slips',
      lost: 'Prizes dropped',
      loot: 'Your loot',
      review: 'Review the questions',
      again: 'Play again'
    },
    init: {
      title: 'Greasy pole',
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Each correct answer climbs one step of the pole.',
        'When you reach a prize, choose: send it down (safe points) or carry it (double if you reach the top).',
        'If you miss, you slip: carried prizes fall and the question comes back later.',
        'Sawdust removes one answer or shows a hint. You start with one and earn another every 3 correct answers in a row.',
        'Answer by tapping an option or with keys 1 to 4.'
      ],
      back: 'Back',
      start: 'Start climbing!'
    }
  }
};
