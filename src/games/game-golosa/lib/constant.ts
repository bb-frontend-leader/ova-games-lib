export const SCORE = {
  /** Por pisar la casilla correcta al primer salto. */
  first: 20,
  /** Por acertarla en un salto posterior. */
  retry: 10,
  /** Por cada casilla recordada al bajar. */
  memory: 10,
  /** Premio por llegar al cielo sin pisar ninguna equivocada. */
  clean: 30
};

/** Colores de tiza. */
export const FX_COLORS = ['#ffe066', '#ff9ebb', '#8ee6c4', '#a8d8ff', '#ffffff'];

/** Nivel final según las casillas acertadas al primer salto. */
export const rankOf = (firstTry: number, total: number): 1 | 2 | 3 | 4 => {
  const ratio = total ? firstTry / total : 0;

  if (ratio === 1) return 1;
  if (ratio >= 0.7) return 2;

  return ratio >= 0.4 ? 3 : 4;
};

export const i18n = {
  es: {
    hud: { score: 'Puntos', level: 'Casilla', memory: 'Memoria', run: 'Racha' },
    round: (at: number, total: number) => `Golosa ${at} de ${total}`,
    court: 'La golosa',
    sky: 'Cielo',
    start: 'Salida',
    level: (at: number, total: number) => `Casilla ${at} de ${total}`,
    square: (at: number) => `Casilla ${at}`,
    erased: 'Borrada por la lluvia',
    choose: 'Toque la casilla con la respuesta correcta.',
    pick: 'Elija la respuesta: saltará a la casilla con su letra.',
    answers: 'Respuestas',
    crossed: 'tachada',
    stone: 'Tirar la piedrita',
    stoneHelp: 'Tacha una casilla falsa. Una vez por golosa, cuando hay tres.',
    stoned: (text: string) => `La piedrita tacha la casilla ${text}.`,
    correct: '¡Buen salto!',
    wrong: {
      title: 'Perdió el equilibrio',
      chosen: 'Pisó',
      back: 'Esa casilla queda tachada.',
      next: 'Volver a saltar'
    },
    sky_: {
      title: '¡Llegó al cielo!',
      clean: (points: number) => `Premio por subir sin errores: +${points}`,
      rain: 'Empieza a lloviznar y se borra la tiza. Baje recordando qué pisó en cada casilla.',
      down: 'Bajar de memoria'
    },
    recall: {
      question: (at: number) => `¿Qué pisó en la casilla ${at}?`,
      right: (at: number, text: string) => `Casilla ${at}: así era, ${text}.`,
      wrong: (at: number, text: string) => `Casilla ${at}: era ${text}.`
    },
    home: {
      title: '¡De vuelta a la salida!',
      score: (done: number, total: number, points: number) =>
        points ? `Recordó ${done} de ${total}. +${points}` : `Recordó ${done} de ${total}.`,
      review: 'Repasar la golosa',
      remembered: 'Recordada',
      forgotten: 'Olvidada'
    },
    next: 'Siguiente golosa',
    finish: 'Ver resultados',
    live: {
      question: (at: number, text: string) => `Casilla ${at}. ${text}`,
      next: (at: number, total: number) => `Nueva golosa: ${at} de ${total}.`,
      restart: 'Empieza un nuevo juego.'
    },
    summary: {
      kicker: 'Fin del recreo',
      ranks: { 1: '¡Golosa perfecta!', 2: '¡Qué buenos saltos!', 3: '¡Bien saltado!', 4: '¡Golosa terminada!' },
      text: (total: number) => `Subió las ${total} casillas.`,
      score: 'Puntos',
      firstTry: 'Al primer salto',
      memory: 'Recordadas',
      run: 'Mejor racha',
      attempts: 'Saltos dados',
      clean: 'Subidas sin errores',
      review: 'Repasar las respuestas',
      again: 'Saltar de nuevo'
    },
    init: {
      title: 'La golosa',
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada casilla es una pregunta: salte a la respuesta correcta. Si las respuestas son largas, las casillas llevan letras.',
        'Si pisa una equivocada, pierde el equilibrio: queda tachada y la casilla vale la mitad.',
        'Una vez por golosa, cuando haya tres casillas libres, puede tirar la piedrita para tachar una falsa.',
        'En el cielo la lluvia borra la tiza: baje recordando qué pisó y gane puntos extra.',
        'Teclas: 1 a 4 (o la letra) para elegir.'
      ],
      back: 'Volver',
      start: '¡A saltar!'
    }
  },
  en: {
    hud: { score: 'Score', level: 'Square', memory: 'Memory', run: 'Streak' },
    round: (at: number, total: number) => `Hopscotch ${at} of ${total}`,
    court: 'The hopscotch',
    sky: 'Sky',
    start: 'Start',
    level: (at: number, total: number) => `Square ${at} of ${total}`,
    square: (at: number) => `Square ${at}`,
    erased: 'Washed away by the rain',
    choose: 'Tap the square with the right answer.',
    pick: 'Choose the answer: you will jump to the square with its letter.',
    answers: 'Answers',
    crossed: 'crossed out',
    stone: 'Toss the pebble',
    stoneHelp: 'Crosses out a false square. Once per hopscotch, when there are three.',
    stoned: (text: string) => `The pebble crosses out the square ${text}.`,
    correct: 'Nice jump!',
    wrong: {
      title: 'You lost your balance',
      chosen: 'You stepped on',
      back: 'That square is crossed out.',
      next: 'Jump again'
    },
    sky_: {
      title: 'You reached the sky!',
      clean: (points: number) => `Bonus for climbing without mistakes: +${points}`,
      rain: 'It starts to drizzle and the chalk washes away. Go down remembering what you stepped on.',
      down: 'Go down from memory'
    },
    recall: {
      question: (at: number) => `What did you step on at square ${at}?`,
      right: (at: number, text: string) => `Square ${at}: that is right, ${text}.`,
      wrong: (at: number, text: string) => `Square ${at}: it was ${text}.`
    },
    home: {
      title: 'Back at the start!',
      score: (done: number, total: number, points: number) =>
        points ? `You remembered ${done} of ${total}. +${points}` : `You remembered ${done} of ${total}.`,
      review: 'Review the hopscotch',
      remembered: 'Remembered',
      forgotten: 'Forgotten'
    },
    next: 'Next hopscotch',
    finish: 'See results',
    live: {
      question: (at: number, text: string) => `Square ${at}. ${text}`,
      next: (at: number, total: number) => `New hopscotch: ${at} of ${total}.`,
      restart: 'A new game begins.'
    },
    summary: {
      kicker: 'Break is over',
      ranks: { 1: 'Perfect hopscotch!', 2: 'Great jumps!', 3: 'Well jumped!', 4: 'Hopscotch finished!' },
      text: (total: number) => `You climbed all ${total} squares.`,
      score: 'Score',
      firstTry: 'First jump',
      memory: 'Remembered',
      run: 'Best streak',
      attempts: 'Jumps made',
      clean: 'Flawless climbs',
      review: 'Review the answers',
      again: 'Jump again'
    },
    init: {
      title: 'Hopscotch',
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Each square is a question: jump onto the right answer. If the answers are long, the squares show letters.',
        'If you step on a wrong one you lose your balance: it is crossed out and the square is worth half.',
        'Once per hopscotch, when there are three free squares, you can toss the pebble to cross out a false one.',
        'In the sky the rain washes the chalk: go down remembering what you stepped on for extra points.',
        'Keys: 1 to 4 (or the letter) to choose.'
      ],
      back: 'Back',
      start: 'Start jumping!'
    }
  }
};
