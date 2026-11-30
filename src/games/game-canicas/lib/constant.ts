import type { Color } from '../types/types';

export const SCORE = {
  /** Por acertar la pregunta al primer intento. */
  first: 20,
  /** Por acertarla en un intento posterior. */
  retry: 10,
  /** Por cada canica que sale del ruedo. */
  marble: 10,
  /** Por la dorada. */
  gold: 25,
  /** Premio por vaciar el ruedo. */
  cleared: 30
};

/** Claro, medio y oscuro de cada canica. */
export const COLORS: Record<Color, [string, string, string]> = {
  red: ['#ffb3ab', '#e0393e', '#8d1620'],
  blue: ['#b9d6ff', '#2f6fd6', '#123c86'],
  green: ['#c2f2bd', '#2f9b4a', '#0f5a28'],
  purple: ['#e0c2ff', '#8a47c9', '#4a1c7a'],
  orange: ['#ffd9a8', '#f07c12', '#954200'],
  teal: ['#baf5ee', '#12a39a', '#06605b'],
  gold: ['#fff7c2', '#f5bd16', '#9a6a00']
};

export const FX_COLORS = ['#e0393e', '#2f6fd6', '#2f9b4a', '#f5bd16', '#ffffff'];

/** Nivel final según las preguntas acertadas al primer intento. */
export const rankOf = (firstTry: number, total: number): 1 | 2 | 3 | 4 => {
  const ratio = total ? firstTry / total : 0;

  if (ratio === 1) return 1;
  if (ratio >= 0.7) return 2;

  return ratio >= 0.4 ? 3 : 4;
};

export const i18n = {
  es: {
    title: 'Las canicas',
    hud: { score: 'Puntos', question: 'Pregunta', marbles: 'Canicas', run: 'Racha' },
    bag: 'Su bolsa',
    bagEmpty: 'Su bolsa está vacía',
    bagCount: (count: number) => `Su bolsa: ${count} ${count === 1 ? 'canica' : 'canicas'}`,
    questionOf: (at: number, total: number) => `Pregunta ${at} de ${total}`,
    answers: 'Respuestas',
    crossed: 'descartada',
    earn: 'Responda bien para ganarse el tiro.',
    correct: '¡Correcto!',
    wrong: {
      banner: '¡Se resbaló!',
      title: 'Se le resbaló la tiradora',
      chosen: 'Respondió',
      back: 'Esa respuesta queda descartada.',
      next: 'Volver a intentar'
    },
    aim: {
      title: '¡Se ganó el tiro! Apunte',
      rolling: 'Ruedan las canicas…',
      hint: 'Toque el patio para apuntar o use los controles.',
      big: 'Tiro con el bolón: es más grande y empuja mucho más.',
      direction: 'Dirección',
      power: 'Fuerza',
      angle: (angle: number) => {
        if (!angle) return 'Al frente';

        return `${Math.abs(angle)}° a la ${angle < 0 ? 'izquierda' : 'derecha'}`;
      },
      target: (name: string) => `Apunta a la canica ${name}.`,
      noTarget: 'No apunta a ninguna canica.',
      left: (count: number) => `Quedan ${count} en el ruedo.`,
      shoot: '¡Tirar!'
    },
    colors: {
      red: 'roja',
      blue: 'azul',
      green: 'verde',
      purple: 'morada',
      orange: 'naranja',
      teal: 'turquesa',
      gold: 'dorada'
    } satisfies Record<Color, string>,
    result: {
      banner: (count: number) => (count >= 3 ? '¡Carambola!' : count ? '¡Afuera!' : '¡Casi!'),
      title: (count: number) => {
        if (!count) return 'No salió ninguna';

        return count === 1 ? '¡Sacó 1 canica!' : `¡Sacó ${count} canicas!`;
      },
      none: 'Se quedaron en el ruedo. La respuesta sigue contando.',
      some: 'Van directo a su bolsa.',
      gold: 'Se llevó la dorada.',
      cleared: (points: number) => `¡Vació el ruedo! +${points}. Para el siguiente tiro hay canicas nuevas.`
    },
    next: 'Siguiente pregunta',
    finish: 'Ver resultados',
    live: {
      question: (at: number, text: string) => `Pregunta ${at}. ${text}`,
      restart: 'Empieza un nuevo juego.'
    },
    summary: {
      kicker: 'Se acabó el recreo',
      ranks: { 1: '¡Maestría con las canicas!', 2: '¡Gran puntería!', 3: '¡Buen juego!', 4: '¡Juego terminado!' },
      text: (total: number) => `Respondió las ${total} preguntas.`,
      score: 'Puntos',
      firstTry: 'Al primer intento',
      marbles: 'Canicas ganadas',
      bestShot: 'Mejor tiro',
      run: 'Mejor racha',
      attempts: 'Respuestas dadas',
      review: 'Repasar las respuestas',
      again: 'Jugar de nuevo'
    },
    init: {
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Responda la pregunta: si acierta, se gana un tiro.',
        'Apunte, gradúe la fuerza y tire. Las canicas que salgan del ruedo van a su bolsa.',
        'La dorada vale más y vaciar el ruedo da un premio.',
        'Si se equivoca, se le resbala la tiradora y esa respuesta queda descartada.',
        'Con tres aciertos seguidos tira el bolón, que empuja mucho más.',
        'Teclas: 1 a 4 (o la letra) para responder; las flechas mueven los controles y Enter tira.'
      ],
      back: 'Volver',
      start: '¡Al ruedo!'
    }
  },
  en: {
    title: 'Marbles',
    hud: { score: 'Score', question: 'Question', marbles: 'Marbles', run: 'Streak' },
    bag: 'Your bag',
    bagEmpty: 'Your bag is empty',
    bagCount: (count: number) => `Your bag: ${count} ${count === 1 ? 'marble' : 'marbles'}`,
    questionOf: (at: number, total: number) => `Question ${at} of ${total}`,
    answers: 'Answers',
    crossed: 'ruled out',
    earn: 'Answer right to earn the shot.',
    correct: 'Correct!',
    wrong: {
      banner: 'It slipped!',
      title: 'Your shooter slipped',
      chosen: 'You answered',
      back: 'That answer is ruled out.',
      next: 'Try again'
    },
    aim: {
      title: 'You earned the shot! Aim',
      rolling: 'The marbles are rolling…',
      hint: 'Tap the ground to aim, or use the controls.',
      big: 'Big shooter: it is larger and hits much harder.',
      direction: 'Direction',
      power: 'Strength',
      angle: (angle: number) => {
        if (!angle) return 'Straight ahead';

        return `${Math.abs(angle)}° to the ${angle < 0 ? 'left' : 'right'}`;
      },
      target: (name: string) => `Aiming at the ${name} marble.`,
      noTarget: 'Not aiming at any marble.',
      left: (count: number) => `${count} left in the ring.`,
      shoot: 'Shoot!'
    },
    colors: {
      red: 'red',
      blue: 'blue',
      green: 'green',
      purple: 'purple',
      orange: 'orange',
      teal: 'turquoise',
      gold: 'golden'
    } satisfies Record<Color, string>,
    result: {
      banner: (count: number) => (count >= 3 ? 'Combo!' : count ? 'Out!' : 'So close!'),
      title: (count: number) => {
        if (!count) return 'None came out';

        return count === 1 ? 'You knocked out 1 marble!' : `You knocked out ${count} marbles!`;
      },
      none: 'They stayed in the ring. Your answer still counts.',
      some: 'Straight into your bag.',
      gold: 'You took the golden one.',
      cleared: (points: number) => `You cleared the ring! +${points}. New marbles come with the next shot.`
    },
    next: 'Next question',
    finish: 'See results',
    live: {
      question: (at: number, text: string) => `Question ${at}. ${text}`,
      restart: 'A new game begins.'
    },
    summary: {
      kicker: 'Break time is over',
      ranks: { 1: 'Marble master!', 2: 'Great aim!', 3: 'Well played!', 4: 'Game over!' },
      text: (total: number) => `You answered all ${total} questions.`,
      score: 'Score',
      firstTry: 'First try',
      marbles: 'Marbles won',
      bestShot: 'Best shot',
      run: 'Best streak',
      attempts: 'Answers given',
      review: 'Review the answers',
      again: 'Play again'
    },
    init: {
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Answer the question: get it right and you earn a shot.',
        'Aim, set the strength and shoot. Marbles knocked out of the ring go into your bag.',
        'The golden one is worth more and clearing the ring earns a prize.',
        'If you get it wrong your shooter slips and that answer is ruled out.',
        'Three right answers in a row give you the big shooter, which hits much harder.',
        'Keys: 1 to 4 (or the letter) to answer; arrows move the controls and Enter shoots.'
      ],
      back: 'Back',
      start: 'To the ring!'
    }
  }
};
