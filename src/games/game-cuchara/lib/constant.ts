export const SCORE = {
  /** Al primer intento. */
  first: 10,
  /** En un intento posterior. */
  retry: 5,
  /** Extra por cada acierto seguido (a partir del segundo). */
  streakStep: 2,
  streakCap: 5,
  /** Carrera sin ningún error. */
  clean: 20,
  /** Carrera con errores pero sin romper huevos. */
  whole: 10
};

/** Aciertos que hacen falta para estabilizar el huevo tras un tambaleo. */
export const RECOVER = 2;

/** Tiempos (ms): los pasos antes de saber el resultado y lo que se deja ver un avance. */
export const TENSION_MS = 650;
export const SHOW_MS = 1000;

export const FX_COLORS = ['#ffd60a', '#ef476f', '#ffffff', '#06a77d', '#2f6fd6'];
export const YOLK_COLORS = ['#ffd60a', '#ffb703', '#ffffff', '#fff3b0'];

/** Nivel final según las afirmaciones acertadas al primer intento. */
export const rankOf = (firstTry: number, total: number): 1 | 2 | 3 | 4 => {
  const ratio = total ? firstTry / total : 0;

  if (ratio === 1) return 1;
  if (ratio >= 0.7) return 2;

  return ratio >= 0.4 ? 3 : 4;
};

const times = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const i18n = {
  es: {
    hud: { score: 'Puntos', streak: 'Racha', balance: 'Huevo', goal: 'Meta' },
    balance: { steady: 'Firme', wobbly: 'Tambalea', fallen: 'Caído' },
    round: (at: number, total: number) => `Carrera ${at} de ${total}`,
    choose: '¿La afirmación es verdadera o falsa?',
    yes: 'Verdadero',
    no: 'Falso',
    keys: { yes: 'v', no: 'f' },
    walking: 'Caminando con cuidado…',
    sign: 'META',
    meter: {
      steady: (steps: number) => `El huevo va firme. Meta a ${times(steps, 'paso', 'pasos')}.`,
      wobbly: (need: number) =>
        `¡El huevo se tambalea! Otro error lo tumba; ${times(need, 'acierto', 'aciertos')} para estabilizarlo.`
    },
    breathe: 'Respirar hondo',
    breatheHelp: 'Estabiliza el huevo y muestra la pista. Uno por carrera.',
    breathed: 'Respiró hondo: el huevo está firme.',
    hint: 'Pista',
    ok: '¡Buen paso!',
    steadied: 'El huevo volvió a estar firme.',
    wrong: {
      wobble: { title: '¡Se tambalea!', text: 'Un error más antes de estabilizarlo y el huevo se cae.' },
      fall: { title: '¡Se cayó el huevo!', text: 'Pierde la bonificación del huevo entero. Tome otro y siga.' }
    },
    answered: 'Respondió',
    statementIs: (answer: boolean) => `La afirmación es ${answer ? 'verdadera' : 'falsa'}.`,
    back: 'La afirmación volverá más adelante.',
    next: 'Seguir',
    newEgg: 'Tomar otro huevo',
    won: {
      title: '¡Llegó a la meta!',
      clean: (points: number) => `Carrera limpia: +${points}`,
      whole: (points: number) => `Huevo entero: +${points}`,
      review: 'Respuestas de la carrera',
      next: 'Siguiente carrera',
      finish: 'Ver resultados'
    },
    live: {
      statement: (text: string) => `Afirmación: ${text}`,
      round: (title: string) => `Nueva carrera: ${title}.`,
      restart: 'Empieza otra competencia.'
    },
    summary: {
      kicker: 'Fin de la competencia',
      ranks: {
        1: '¡Pulso de campeón!',
        2: '¡Gran equilibrio!',
        3: '¡Buena carrera!',
        4: '¡Competencia terminada!'
      },
      text: (total: number) => `Resolvió las ${total} afirmaciones y llegó a todas las metas.`,
      score: 'Puntos',
      questions: 'Afirmaciones',
      firstTry: 'A la primera',
      streak: 'Mejor racha',
      broken: 'Huevos caídos',
      breaths: 'Respiros usados',
      review: 'Repasar las afirmaciones',
      again: 'Correr otra vez'
    },
    init: {
      title: 'Cuchara y huevo',
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Lleve el huevo en la cuchara hasta la meta: cada respuesta correcta es un paso.',
        'Decida si cada afirmación es verdadera o falsa, tocando o con las teclas V y F.',
        'Con un error el huevo se tambalea. Dos aciertos seguidos lo estabilizan; si falla antes, se cae.',
        'La afirmación fallada vuelve más adelante. Si el huevo se cae, toma otro y sigue desde donde iba.',
        'Una vez por carrera puede respirar hondo: el huevo queda firme y aparece la pista.'
      ],
      back: 'Volver',
      start: '¡A correr!'
    }
  },
  en: {
    hud: { score: 'Score', streak: 'Streak', balance: 'Egg', goal: 'Finish' },
    balance: { steady: 'Steady', wobbly: 'Wobbling', fallen: 'Dropped' },
    round: (at: number, total: number) => `Race ${at} of ${total}`,
    choose: 'Is the statement true or false?',
    yes: 'True',
    no: 'False',
    keys: { yes: 't', no: 'f' },
    walking: 'Walking carefully…',
    sign: 'FINISH',
    meter: {
      steady: (steps: number) => `The egg is steady. Finish line ${times(steps, 'step', 'steps')} away.`,
      wobbly: (need: number) =>
        `The egg is wobbling! One more mistake drops it; ${times(need, 'correct answer', 'correct answers')} to steady it.`
    },
    breathe: 'Take a deep breath',
    breatheHelp: 'Steadies the egg and shows the hint. One per race.',
    breathed: 'You took a deep breath: the egg is steady.',
    hint: 'Hint',
    ok: 'Nice step!',
    steadied: 'The egg is steady again.',
    wrong: {
      wobble: { title: 'It wobbles!', text: 'One more mistake before steadying it and the egg falls.' },
      fall: { title: 'The egg fell!', text: 'You lose the whole egg bonus. Take another one and go on.' }
    },
    answered: 'You answered',
    statementIs: (answer: boolean) => `The statement is ${answer ? 'true' : 'false'}.`,
    back: 'The statement will come back later.',
    next: 'Continue',
    newEgg: 'Take another egg',
    won: {
      title: 'You reached the finish line!',
      clean: (points: number) => `Clean race: +${points}`,
      whole: (points: number) => `Whole egg: +${points}`,
      review: 'Race answers',
      next: 'Next race',
      finish: 'See results'
    },
    live: {
      statement: (text: string) => `Statement: ${text}`,
      round: (title: string) => `New race: ${title}.`,
      restart: 'A new competition begins.'
    },
    summary: {
      kicker: 'Competition over',
      ranks: { 1: 'Champion balance!', 2: 'Great balance!', 3: 'Good race!', 4: 'Competition over!' },
      text: (total: number) => `You solved all ${total} statements and reached every finish line.`,
      score: 'Score',
      questions: 'Statements',
      firstTry: 'First try',
      streak: 'Best streak',
      broken: 'Eggs dropped',
      breaths: 'Breaths used',
      review: 'Review the statements',
      again: 'Race again'
    },
    init: {
      title: 'Egg and spoon',
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Carry the egg on the spoon to the finish line: each correct answer is a step.',
        'Decide whether each statement is true or false, by tapping or with the T and F keys.',
        'One mistake makes the egg wobble. Two correct answers in a row steady it; miss before that and it falls.',
        'A missed statement comes back later. If the egg falls, you take another one and go on.',
        'Once per race you can take a deep breath: the egg gets steady and the hint appears.'
      ],
      back: 'Back',
      start: 'Start racing!'
    }
  }
};
