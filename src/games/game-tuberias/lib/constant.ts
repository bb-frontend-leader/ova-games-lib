/** El plano: columnas y filas por donde puede ir la tubería. */
export const COLS = 5;
export const ROWS = 4;

export const SCORE = {
  /** Por acertar la pregunta en el primer intento. */
  first: 20,
  /** Por acertarla en un intento posterior. */
  retry: 10,
  /** Por encajar la pieza al primer intento. */
  fit: 5,
  /** Premio por terminar una ronda sin respuestas equivocadas. */
  clean: 30
};

/**
 * Tiempos (ms): lo mínimo que dura una instalación, cuándo empieza a correr el agua, lo que tarda en cada casilla y la
 * pausa antes de seguir.
 */
export const LAY_MS = 1400;
export const FLOW_DELAY_MS = 500;
export const FLOW_MS = 220;
export const SETTLE_MS = 300;

export const FX_COLORS = ['#35c4f0', '#ffffff', '#ffa62b', '#7ed957', '#bdeeff'];

/** Nivel final según las preguntas acertadas al primer intento. */
export const rankOf = (firstTry: number, total: number): 1 | 2 | 3 | 4 => {
  const ratio = total ? firstTry / total : 0;

  if (ratio === 1) return 1;
  if (ratio >= 0.7) return 2;

  return ratio >= 0.4 ? 3 : 4;
};

export const i18n = {
  es: {
    hud: { score: 'Puntos', pipes: 'Piezas', water: 'Agua', run: 'Racha' },
    round: (at: number, total: number) => `Finca ${at} de ${total}`,
    options: 'Opciones',
    choose: 'Responda bien para recibir una pieza.',
    advice: 'Consejo del fontanero',
    adviceHelp: 'Descarta una opción equivocada. Una vez por finca.',
    advised: (option: number) => `El fontanero descarta la opción ${option}.`,
    ruledOut: 'Descartada',
    sides: ['arriba', 'derecha', 'abajo', 'izquierda'],
    shapes: { straight: 'Tubo recto', elbow: 'Codo' },
    joins: (a: string, b: string) => `une ${a} y ${b}`,
    correct: { title: '¡Correcto! Le llegó una pieza' },
    hand: 'Pieza en la mano',
    rotate: 'Girar',
    rotateKey: 'g',
    place: 'Gírela y toque el hueco donde encaje, en el plano o con estos botones.',
    holes: 'Huecos',
    hole: (n: number) => `Hueco ${n}`,
    needs: (a: string, b: string) => `${a} y ${b}`,
    leak: (n: number) => `En el hueco ${n} no encaja: gire la pieza o pruebe en otro.`,
    laying: 'El fontanero instala la pieza…',
    installed: (clean: boolean, points: number) =>
      clean ? `Pieza instalada: +${points} por encajar a la primera.` : 'Pieza instalada.',
    wrong: {
      title: 'Esa no es: no llegó la pieza',
      chosen: 'Su respuesta',
      back: 'La pregunta volverá más adelante con las opciones revueltas.',
      next: 'Seguir'
    },
    won: {
      title: '¡Llegó el agua a la finca!',
      bonus: (points: number) => `Premio por no equivocarse en esta finca: +${points}`,
      noBonus: 'La tubería quedó lista, aunque con algún tropiezo.',
      review: 'Respuestas de la finca',
      next: 'Siguiente finca',
      finish: 'Ver resultados'
    },
    live: {
      question: (text: string) => `Pregunta: ${text}`,
      round: (title: string) => `Nueva finca: ${title}.`,
      restart: 'Empieza una nueva obra.'
    },
    summary: {
      kicker: 'Fin de la obra',
      ranks: { 1: '¡Obra perfecta!', 2: '¡Gran fontanería!', 3: '¡Buena tubería!', 4: '¡Obra terminada!' },
      text: (total: number) => `Resolvió las ${total} preguntas y llevó el agua a todas las fincas.`,
      score: 'Puntos',
      firstTry: 'A la primera',
      run: 'Mejor racha',
      fitted: 'Encajes a la primera',
      clean: 'Fincas sin errores',
      attempts: 'Respuestas dadas',
      review: 'Repasar las preguntas',
      again: 'Empezar otra obra'
    },
    init: {
      title: 'Tuberías',
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada respuesta correcta le entrega una pieza: un tubo recto o un codo.',
        'Gire la pieza y póngala en un hueco del plano que pida esa forma. Si no encaja, puede intentarlo otra vez.',
        'El agua avanza desde el nacimiento hasta el primer hueco vacío. Cuando no quede ninguno, llega a la finca.',
        'Si se equivoca, la pregunta volverá más adelante y valdrá la mitad.',
        'Una vez por finca el fontanero descarta una opción. Teclas: 1 a 6 para elegir y G para girar.'
      ],
      back: 'Volver',
      start: '¡A tender la tubería!'
    }
  },
  en: {
    hud: { score: 'Score', pipes: 'Pipes', water: 'Water', run: 'Streak' },
    round: (at: number, total: number) => `Farm ${at} of ${total}`,
    options: 'Options',
    choose: 'Answer correctly to get a pipe.',
    advice: "Plumber's advice",
    adviceHelp: 'Rules out one wrong option. Once per farm.',
    advised: (option: number) => `The plumber rules out option ${option}.`,
    ruledOut: 'Ruled out',
    sides: ['top', 'right', 'bottom', 'left'],
    shapes: { straight: 'Straight pipe', elbow: 'Elbow' },
    joins: (a: string, b: string) => `joins ${a} and ${b}`,
    correct: { title: 'Correct! You got a pipe' },
    hand: 'Pipe in hand',
    rotate: 'Rotate',
    rotateKey: 'r',
    place: 'Rotate it and pick the hole where it fits, on the map or with these buttons.',
    holes: 'Holes',
    hole: (n: number) => `Hole ${n}`,
    needs: (a: string, b: string) => `${a} and ${b}`,
    leak: (n: number) => `It does not fit in hole ${n}: rotate the pipe or try another one.`,
    laying: 'The plumber is installing the pipe…',
    installed: (clean: boolean, points: number) =>
      clean ? `Pipe installed: +${points} for a first-try fit.` : 'Pipe installed.',
    wrong: {
      title: 'Not that one: no pipe this time',
      chosen: 'Your answer',
      back: 'The question comes back later with the options shuffled.',
      next: 'Continue'
    },
    won: {
      title: 'Water reached the farm!',
      bonus: (points: number) => `No wrong answers on this farm: +${points}`,
      noBonus: 'The pipeline is ready, although with a few stumbles.',
      review: 'Farm answers',
      next: 'Next farm',
      finish: 'See results'
    },
    live: {
      question: (text: string) => `Question: ${text}`,
      round: (title: string) => `New farm: ${title}.`,
      restart: 'A new job begins.'
    },
    summary: {
      kicker: 'Job done',
      ranks: { 1: 'Flawless job!', 2: 'Great plumbing!', 3: 'Good pipeline!', 4: 'Job finished!' },
      text: (total: number) => `You solved all ${total} questions and brought water to every farm.`,
      score: 'Score',
      firstTry: 'First try',
      run: 'Best streak',
      fitted: 'First-try fits',
      clean: 'Flawless farms',
      attempts: 'Answers given',
      review: 'Review the questions',
      again: 'Start another job'
    },
    init: {
      title: 'Pipelines',
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Each correct answer gets you a pipe: a straight one or an elbow.',
        'Rotate it and put it in a hole that needs that shape. If it does not fit, you can try again.',
        'Water runs from the spring up to the first empty hole. When none is left, it reaches the farm.',
        'If you miss, the question comes back later and is worth half.',
        'Once per farm the plumber rules out an option. Keys: 1 to 6 to choose and R to rotate.'
      ],
      back: 'Back',
      start: 'Lay the pipes!'
    }
  }
};
