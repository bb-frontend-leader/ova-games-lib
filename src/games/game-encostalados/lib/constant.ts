export const SCORE = {
  /** Salto corto acertado al primer intento. */
  short: 10,
  /** Salto largo acertado. */
  long: 20,
  /** Pregunta acertada en un intento posterior. */
  retry: 5
};

/** Premio según el puesto al cruzar la meta (1.º, 2.º, 3.º). */
export const PLACE_BONUS = [30, 15, 0];

/** Metros de cada salto y los que se pierden al caer. */
export const METERS = { short: 2, long: 5 };
export const FALL_METERS = 2;

/** Rivales: los metros que avanzan con cada respuesta, en ciclo. */
export const RIVALS = [
  { name: 'Pacho', pace: [3, 2] },
  { name: 'Lola', pace: [3, 4] }
];

/** Tiempos (ms): la toma de impulso antes de saber el resultado y lo que se deja ver un salto. */
export const TENSION_MS = 700;
export const SHOW_MS = 1300;

export const FX_COLORS = ['#ffd60a', '#ef476f', '#ffffff', '#06a77d', '#3a86ff'];
export const DUST_COLORS = ['#e9d3a8', '#cfae78', '#ffffff'];

/** Nivel final según las preguntas acertadas al primer intento. */
export const rankOf = (firstTry: number, total: number): 1 | 2 | 3 | 4 => {
  const ratio = total ? firstTry / total : 0;

  if (ratio === 1) return 1;
  if (ratio >= 0.7) return 2;

  return ratio >= 0.4 ? 3 : 4;
};

const ORDINALS = ['1st', '2nd', '3rd'];

export const i18n = {
  es: {
    hud: { score: 'Puntos', place: 'Puesto', meters: 'Metros', goal: 'Meta' },
    place: (place: number) => `${place}.º`,
    you: 'Usted',
    sign: 'META',
    round: (at: number, total: number) => `Serie ${at} de ${total}`,
    jumpLabel: 'Elija su salto antes de responder',
    jump: { short: 'Salto corto', long: 'Salto largo' },
    jumpText: {
      short: (meters: number) => `+${meters}\u00a0m · sin caídas`,
      long: (meters: number, fall: number) => `+${meters}\u00a0m · si falla, cae −${fall}\u00a0m`
    },
    locked: { sore: 'Se está levantando', retry: 'No en preguntas repetidas' },
    jumpKeys: { short: 'c', long: 'l' },
    ready: (jump: string) => `${jump} listo.`,
    answers: 'Respuestas',
    jumping: 'Tomando impulso…',
    start: 'En la línea de salida: elija su salto.',
    standing: (place: number, meters: number) => `Va de ${place}.º con ${meters} m.`,
    cheer: 'Escuchar a la barra',
    cheerHelp: 'Descarta una respuesta incorrecta. Una vez por serie.',
    cheered: 'La barra le sopló: se descartó una respuesta incorrecta.',
    discarded: 'Descartada',
    ok: { short: '¡Buen salto!', long: '¡Salto largo perfecto!' },
    gain: (meters: number) => `+${meters} m`,
    wrong: {
      long: {
        title: '¡Se cayó!',
        text: (meters: number) =>
          meters
            ? `El salto largo falló: pierde ${meters} m y en la próxima pregunta solo puede saltar corto.`
            : 'El salto largo falló: en la próxima pregunta solo puede saltar corto.'
      },
      short: { title: '¡Tropezó!', text: () => 'No pierde metros, pero sus rivales siguieron saltando.' }
    },
    answered: 'Respondió',
    back: 'La pregunta volverá más adelante y se responde con salto corto.',
    next: 'Seguir',
    getUp: 'Levantarse',
    won: {
      title: ['¡Ganó la carrera!', '¡Segundo puesto!', '¡Llegó a la meta!'],
      bonus: (points: number) => `Premio por el puesto: +${points}`,
      standings: 'Orden de llegada',
      review: 'Respuestas de la serie',
      next: 'Siguiente serie',
      finish: 'Ver resultados'
    },
    live: {
      question: (text: string) => `Pregunta: ${text}`,
      round: (title: string) => `Nueva serie: ${title}.`,
      restart: 'Empieza otra competencia.'
    },
    summary: {
      kicker: 'Fin de la competencia',
      ranks: {
        1: '¡Campeón de encostalados!',
        2: '¡Gran carrera!',
        3: '¡Buena competencia!',
        4: '¡Competencia terminada!'
      },
      text: (total: number) => `Resolvió las ${total} preguntas y cruzó todas las metas.`,
      score: 'Puntos',
      questions: 'Preguntas',
      firstTry: 'A la primera',
      longs: 'Saltos largos',
      falls: 'Caídas',
      wins: 'Series ganadas',
      review: 'Repasar las preguntas',
      again: 'Correr otra vez'
    },
    init: {
      title: 'Carrera de encostalados',
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Compita contra Pacho y Lola: gana quien llegue más lejos al terminar las preguntas.',
        'Antes de responder, elija el salto: corto (seguro) o largo (avanza mucho más y vale el doble).',
        'Si falla un salto largo se cae, pierde metros y en la siguiente pregunta solo puede saltar corto.',
        'La pregunta fallada vuelve más adelante. Los rivales saltan cada vez que usted responde.',
        'Una vez por serie puede escuchar a la barra para descartar una respuesta. Teclas: C o L para el salto y 1 a 4 para responder.'
      ],
      back: 'Volver',
      start: '¡A saltar!'
    }
  },
  en: {
    hud: { score: 'Score', place: 'Place', meters: 'Meters', goal: 'Finish' },
    place: (place: number) => ORDINALS[place - 1] ?? `${place}th`,
    you: 'You',
    sign: 'FINISH',
    round: (at: number, total: number) => `Heat ${at} of ${total}`,
    jumpLabel: 'Choose your jump before answering',
    jump: { short: 'Short jump', long: 'Long jump' },
    jumpText: {
      short: (meters: number) => `+${meters}\u00a0m · no falls`,
      long: (meters: number, fall: number) => `+${meters}\u00a0m · miss and fall −${fall}\u00a0m`
    },
    locked: { sore: 'Still getting up', retry: 'Not on repeated questions' },
    jumpKeys: { short: 's', long: 'l' },
    ready: (jump: string) => `${jump} ready.`,
    answers: 'Answers',
    jumping: 'Gathering momentum…',
    start: 'At the starting line: choose your jump.',
    standing: (place: number, meters: number) => `You are ${ORDINALS[place - 1] ?? `${place}th`} with ${meters} m.`,
    cheer: 'Listen to the crowd',
    cheerHelp: 'Discards one wrong answer. Once per heat.',
    cheered: 'The crowd helped: one wrong answer was discarded.',
    discarded: 'Discarded',
    ok: { short: 'Nice jump!', long: 'Perfect long jump!' },
    gain: (meters: number) => `+${meters} m`,
    wrong: {
      long: {
        title: 'You fell!',
        text: (meters: number) =>
          meters
            ? `The long jump failed: you lose ${meters} m and the next question only allows a short jump.`
            : 'The long jump failed: the next question only allows a short jump.'
      },
      short: { title: 'You tripped!', text: () => 'No meters lost, but your rivals kept jumping.' }
    },
    answered: 'You answered',
    back: 'The question will come back later and is answered with a short jump.',
    next: 'Continue',
    getUp: 'Get up',
    won: {
      title: ['You won the race!', 'Second place!', 'You reached the finish line!'],
      bonus: (points: number) => `Place award: +${points}`,
      standings: 'Finishing order',
      review: 'Heat answers',
      next: 'Next heat',
      finish: 'See results'
    },
    live: {
      question: (text: string) => `Question: ${text}`,
      round: (title: string) => `New heat: ${title}.`,
      restart: 'A new competition begins.'
    },
    summary: {
      kicker: 'Competition over',
      ranks: { 1: 'Sack race champion!', 2: 'Great race!', 3: 'Good competition!', 4: 'Competition over!' },
      text: (total: number) => `You solved all ${total} questions and crossed every finish line.`,
      score: 'Score',
      questions: 'Questions',
      firstTry: 'First try',
      longs: 'Long jumps',
      falls: 'Falls',
      wins: 'Heats won',
      review: 'Review the questions',
      again: 'Race again'
    },
    init: {
      title: 'Sack race',
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Race against Pacho and Lola: whoever gets farthest when the questions run out wins.',
        'Before answering, choose your jump: short (safe) or long (much farther and worth double).',
        'Miss a long jump and you fall, lose meters and can only jump short on the next question.',
        'A missed question comes back later. Your rivals jump every time you answer.',
        'Once per heat you can listen to the crowd to discard one answer. Keys: S or L for the jump, 1 to 4 to answer.'
      ],
      back: 'Back',
      start: 'Start jumping!'
    }
  }
};
