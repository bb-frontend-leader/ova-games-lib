export const SCORE = {
  /** Por acertar la pregunta en el primer intento. */
  first: 20,
  /** Por acertarla en un intento posterior. */
  retry: 10,
  /** Por pulsar a tiempo al ensartar. */
  steady: 10,
  /** Premio por terminar una ronda sin respuestas equivocadas. */
  clean: 30
};

/**
 * La carrera se mide en avance: 0 es la salida y 1 el momento en que la lanza llega a la argolla. Sigue un poco más
 * (`END`) para que un toque apenas tardío también cuente.
 */
export const END = 1.1;
/** Desde qué avance un toque cuenta como buen pulso: al paso normal y a paso fino. */
export const ZONE = { normal: 0.8, smooth: 0.72 };
/** Lo que tarda (ms) el caballo en llegar a la argolla. */
export const APPROACH_MS = { normal: 2400, smooth: 3200 };
/** Espera (ms) antes de arrancar: da tiempo a mirar la pista. */
export const LEAD_MS = 450;
/** Cada cuántos aciertos seguidos se gana el paso fino. */
export const SMOOTH_EVERY = 3;

/** Un color de cinta por argolla; el número va siempre escrito. Todos admiten texto blanco. */
export const RIBBONS = ['#c22536', '#a85a00', '#1668a8', '#7b3fa8'];

export const FX_COLORS = ['#ffd23f', '#e63946', '#2a9d62', '#ffffff', '#1d8ac9'];

/** Nivel final según las preguntas acertadas al primer intento. */
export const rankOf = (firstTry: number, total: number): 1 | 2 | 3 | 4 => {
  const ratio = total ? firstTry / total : 0;

  if (ratio === 1) return 1;
  if (ratio >= 0.7) return 2;

  return ratio >= 0.4 ? 3 : 4;
};

export const i18n = {
  es: {
    hud: { score: 'Puntos', rings: 'Argollas', steady: 'Pulso', round: 'Carrera', run: 'Racha' },
    round: (at: number, total: number) => `Carrera ${at} de ${total}`,
    options: 'Argollas',
    choose: 'Elija la argolla de la respuesta correcta.',
    advice: 'Aviso del pregonero',
    adviceHelp: 'Retira una argolla equivocada. Una vez por carrera.',
    advised: (option: number) => `El pregonero retira la argolla ${option}.`,
    ruledOut: 'Retirada',
    ring: (n: number) => `Argolla ${n}`,
    smooth: '¡Paso fino! El caballo va más despacio y hay más margen para ensartar.',
    riding: (n: number) => `El caballo va por la argolla ${n}.`,
    strike: '¡Ensartar!',
    struck: 'Lanza arriba',
    cue: 'Pulse cuando el aro de luz se cierre sobre la argolla. El pulso solo suma puntos extra.',
    press: {
      clean: '¡Buen pulso!',
      early: 'Muy pronto: sin premio de pulso.',
      none: 'Sin premio de pulso.'
    },
    steadyBonus: (points: number) => `¡Buen pulso! +${points}`,
    chosen: 'Su argolla',
    hit: { title: '¡Argolla ensartada!', next: 'Siguiente argolla' },
    miss: {
      title: 'Esa argolla no era',
      back: 'La pregunta volverá más adelante con las argollas revueltas.',
      next: 'Seguir'
    },
    won: {
      title: '¡Ganó la carrera!',
      bonus: (points: number) => `Premio por no equivocarse en esta carrera: +${points}`,
      noBonus: 'Todas las argollas son suyas, aunque con algún tropiezo.',
      review: 'Respuestas de la carrera',
      next: 'Siguiente carrera',
      finish: 'Ver resultados'
    },
    live: {
      question: (text: string) => `Pregunta: ${text}`,
      round: (title: string) => `Nueva carrera: ${title}.`,
      restart: 'Empiezan nuevas fiestas.'
    },
    summary: {
      kicker: 'Fin de las fiestas',
      ranks: { 1: '¡Jinete de oro!', 2: '¡Gran jinete!', 3: '¡Buena cabalgata!', 4: '¡Cabalgata terminada!' },
      text: (total: number) => `Resolvió las ${total} preguntas y se llevó todas las argollas.`,
      score: 'Puntos',
      firstTry: 'A la primera',
      run: 'Mejor racha',
      steady: 'Buen pulso',
      clean: 'Carreras sin errores',
      attempts: 'Respuestas dadas',
      review: 'Repasar las preguntas',
      again: 'Correr otra vez'
    },
    init: {
      title: 'Carrera de argollas',
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada argolla colgada lleva una respuesta. Elija la correcta y el caballo saldrá por ella.',
        'Pulse «¡Ensartar!» cuando el aro de luz se cierre: un buen pulso suma puntos extra, y no pulsar no resta.',
        'Si se equivoca de argolla, la pregunta volverá más adelante y valdrá la mitad.',
        'Con tres aciertos seguidos el caballo va a paso fino y es más fácil acertar el pulso.',
        'Una vez por carrera el pregonero retira una argolla equivocada. Teclas: 1 a 4 para elegir.'
      ],
      back: 'Volver',
      start: '¡A montar!'
    }
  },
  en: {
    hud: { score: 'Score', rings: 'Rings', steady: 'Timing', round: 'Race', run: 'Streak' },
    round: (at: number, total: number) => `Race ${at} of ${total}`,
    options: 'Rings',
    choose: 'Pick the ring with the right answer.',
    advice: "Crier's tip",
    adviceHelp: 'Takes down one wrong ring. Once per race.',
    advised: (option: number) => `The crier takes down ring ${option}.`,
    ruledOut: 'Taken down',
    ring: (n: number) => `Ring ${n}`,
    smooth: 'Smooth gait! The horse goes slower and there is more room to spear the ring.',
    riding: (n: number) => `The horse heads for ring ${n}.`,
    strike: 'Spear it!',
    struck: 'Lance up',
    cue: 'Press when the ring of light closes on your ring. Timing only adds extra points.',
    press: {
      clean: 'Great timing!',
      early: 'Too soon: no timing bonus.',
      none: 'No timing bonus.'
    },
    steadyBonus: (points: number) => `Great timing! +${points}`,
    chosen: 'Your ring',
    hit: { title: 'Ring speared!', next: 'Next ring' },
    miss: {
      title: 'That was not the ring',
      back: 'The question comes back later with the rings shuffled.',
      next: 'Continue'
    },
    won: {
      title: 'You won the race!',
      bonus: (points: number) => `No wrong answers in this race: +${points}`,
      noBonus: 'All the rings are yours, although with a few stumbles.',
      review: 'Race answers',
      next: 'Next race',
      finish: 'See results'
    },
    live: {
      question: (text: string) => `Question: ${text}`,
      round: (title: string) => `New race: ${title}.`,
      restart: 'A new festival begins.'
    },
    summary: {
      kicker: 'The festival is over',
      ranks: { 1: 'Golden rider!', 2: 'Great rider!', 3: 'Good ride!', 4: 'Ride finished!' },
      text: (total: number) => `You solved all ${total} questions and took every ring.`,
      score: 'Score',
      firstTry: 'First try',
      run: 'Best streak',
      steady: 'Great timing',
      clean: 'Flawless races',
      attempts: 'Answers given',
      review: 'Review the questions',
      again: 'Race again'
    },
    init: {
      title: 'Ring Race',
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Each hanging ring holds an answer. Pick the right one and the horse will go for it.',
        'Press "Spear it!" when the ring of light closes: good timing adds points, and not pressing costs nothing.',
        'If you pick the wrong ring, the question comes back later and is worth half.',
        'After three right answers in a row the horse takes a smooth gait and timing gets easier.',
        'Once per race the crier takes down a wrong ring. Keys: 1 to 4 to choose.'
      ],
      back: 'Back',
      start: 'Saddle up!'
    }
  }
};
