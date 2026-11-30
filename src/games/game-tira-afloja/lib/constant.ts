export const SCORE = {
  /** Al primer intento. */
  first: 10,
  /** En un intento posterior. */
  retry: 5,
  /** Extra por cada acierto seguido (a partir del segundo). */
  streakStep: 2,
  streakCap: 5,
  /** Pulso ganado sin errores. */
  bonus: 20
};

export const MAX_BACKUP = 2;
/** Aciertos seguidos que traen un refuerzo. */
export const STREAK_BACKUP = 3;

/** Tiempos (ms): el forcejeo antes de saber el resultado y lo que se deja ver un acierto. */
export const TENSION_MS = 600;
export const SHOW_MS = 900;

export const FX_COLORS = ['#ffc928', '#1f6feb', '#ffffff', '#d62839', '#7bc96f'];
export const MUD_COLORS = ['#6b4423', '#8a5a2b', '#4a2d14', '#a9764a'];

/** Camisetas de los equipos rivales: cambian de un pulso a otro. */
export const RIVALS = [
  { shirt: '#d62839', cap: '#7a0f1c' },
  { shirt: '#7b2cbf', cap: '#3c096c' },
  { shirt: '#0a7d80', cap: '#03484a' }
];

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
    hud: { score: 'Puntos', streak: 'Racha', backup: 'Refuerzos', left: 'Jalones' },
    round: (at: number, total: number) => `Pulso ${at} de ${total}`,
    rival: 'Rival',
    choose: 'Elija la respuesta para jalar',
    pulling: '¡Jalando…!',
    meter: (pulls: number, slack: number) =>
      `Para ganar: ${times(pulls, 'acierto', 'aciertos')}. Su equipo cae al barro con ${times(slack, 'error', 'errores')}.`,
    advice: 'Consejo del capitán',
    adviceHelp: 'Descarta una respuesta o muestra una pista. Uno por pulso.',
    hint: 'Pista',
    discarded: 'Descartada',
    ok: '¡Buen jalón!',
    earned: '¡Se unió un refuerzo!',
    wrong: {
      pull: { title: 'El rival jaló la cuerda', text: 'Esa respuesta no es correcta. La pregunta volverá.' },
      held: {
        title: 'El refuerzo aguantó el jalón',
        text: 'Esa respuesta no es correcta, pero no perdieron terreno. La pregunta volverá.'
      },
      mud: {
        title: '¡Su equipo cayó al barro!',
        text: 'Pierden la bonificación de este pulso. Se levantan y la cuerda vuelve al centro.'
      }
    },
    answered: 'Respondió',
    next: 'Seguir',
    up: 'Levantarse',
    won: {
      title: (rival: string) => `¡${rival} al barro!`,
      review: 'Respuestas del pulso',
      bonus: (points: number) => `Sin errores: +${points}`,
      next: 'Siguiente pulso',
      finish: 'Ver resultados'
    },
    live: {
      question: (text: string) => `Pregunta: ${text}`,
      discarded: (label: string) => `El capitán descartó: ${label}.`,
      round: (title: string, rival: string) => `Nuevo pulso: ${title}, contra ${rival}.`,
      restart: 'Empieza un nuevo torneo.'
    },
    summary: {
      kicker: 'Fin del torneo',
      ranks: {
        1: '¡Campeones de la cuerda!',
        2: '¡Gran fuerza de equipo!',
        3: '¡Buen forcejeo!',
        4: '¡Torneo terminado!'
      },
      text: (total: number) => `Resolvió las ${total} preguntas y ganó todos los pulsos.`,
      score: 'Puntos',
      questions: 'Preguntas',
      firstTry: 'A la primera',
      streak: 'Mejor racha',
      falls: 'Caídas al barro',
      advice: 'Consejos usados',
      review: 'Repasar las preguntas',
      again: 'Jugar otro torneo'
    },
    init: {
      title: 'Tira y afloja',
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Su equipo, de amarillo, se enfrenta a un equipo rival.',
        'Cada respuesta correcta es un jalón a su favor. Resuelva todas las preguntas para mandar al rival al barro.',
        'Si se equivoca, jala el rival y la pregunta vuelve más adelante. Si arrastran a su equipo hasta el barro, se levanta y sigue desde el centro.',
        'Cada 3 aciertos seguidos llega un refuerzo que aguanta un jalón del rival.',
        'Una vez por pulso puede pedir el consejo del capitán. Responda tocando la opción o con las teclas 1 a 4.'
      ],
      back: 'Volver',
      start: '¡A jalar!'
    }
  },
  en: {
    hud: { score: 'Score', streak: 'Streak', backup: 'Backup', left: 'Pulls' },
    round: (at: number, total: number) => `Match ${at} of ${total}`,
    rival: 'Rival',
    choose: 'Pick the answer to pull',
    pulling: 'Pulling…!',
    meter: (pulls: number, slack: number) =>
      `To win: ${times(pulls, 'correct answer', 'correct answers')}. Into the mud after: ${times(slack, 'mistake', 'mistakes')}.`,
    advice: 'Captain’s advice',
    adviceHelp: 'Removes one answer or shows a hint. One per match.',
    hint: 'Hint',
    discarded: 'Removed',
    ok: 'Great pull!',
    earned: 'A teammate joined!',
    wrong: {
      pull: { title: 'The rivals pulled the rope', text: 'That answer is not correct. The question will come back.' },
      held: {
        title: 'Your backup held the pull',
        text: 'That answer is not correct, but you lost no ground. The question will come back.'
      },
      mud: {
        title: 'Your team fell into the mud!',
        text: 'You lose this match bonus. Get up: the rope goes back to the middle.'
      }
    },
    answered: 'You answered',
    next: 'Continue',
    up: 'Get up',
    won: {
      title: (rival: string) => `${rival} are in the mud!`,
      review: 'Match answers',
      bonus: (points: number) => `No mistakes: +${points}`,
      next: 'Next match',
      finish: 'See results'
    },
    live: {
      question: (text: string) => `Question: ${text}`,
      discarded: (label: string) => `The captain removed: ${label}.`,
      round: (title: string, rival: string) => `New match: ${title}, against ${rival}.`,
      restart: 'A new tournament begins.'
    },
    summary: {
      kicker: 'Tournament over',
      ranks: { 1: 'Rope champions!', 2: 'Great team strength!', 3: 'Good struggle!', 4: 'Tournament over!' },
      text: (total: number) => `You solved all ${total} questions and won every match.`,
      score: 'Score',
      questions: 'Questions',
      firstTry: 'First try',
      streak: 'Best streak',
      falls: 'Mud falls',
      advice: 'Advice used',
      review: 'Review the questions',
      again: 'Play another tournament'
    },
    init: {
      title: 'Tug of war',
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Your team, in yellow, faces a rival team.',
        'Each correct answer is a pull in your favor. Solve every question to send the rivals into the mud.',
        'If you miss, the rivals pull and the question comes back later. If your team is dragged into the mud, it gets up and goes on from the middle.',
        'Every 3 correct answers in a row, a teammate joins and holds one rival pull.',
        'Once per match you can ask for the captain’s advice. Answer by tapping an option or with keys 1 to 4.'
      ],
      back: 'Back',
      start: 'Start pulling!'
    }
  }
};
