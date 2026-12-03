import { HEAT_EACH, HEAT_MAX, SCORE, STREAK } from './pin';

import type { Rank } from '../types/types';

export const FX = {
  hit: ['#ff4f9a', '#ffd23f', '#3ee6b0', '#4cc9f0', '#ffffff'],
  party: ['#ff4f9a', '#ffd23f', '#3ee6b0', '#4cc9f0', '#ffffff', '#ff8a3d']
};

interface Texts {
  title: string;
  hud: { score: string; question: string; streak: string; heat: string };
  questionOf: (at: number, total: number) => string;
  reward: { first: string; retry: string };
  correct: string;
  streak: (bonus: number) => string;
  answers: string;
  crossed: string;
  letter: (letter: string) => string;
  play: { hint: string; keys: string; targets: string; heat: string; gauge: string };
  wrong: { title: string; chosen: string; text: string; next: string };
  right: {
    title: string;
    text: string;
    points: string;
    heat: (bonus: number) => string;
    multi: string;
    next: string;
    summary: string;
  };
  table: { label: (letters: string[]) => string; instructions: string };
  banner: { wait: string; play: string; lost: string; multi: string; wrong: string; right: string; done: string };
  controls: { group: string; left: string; right: string; launch: string; launchHelp: string; power: string };
  assist: {
    open: string;
    active: string;
    title: string;
    on: string;
    help: string;
    slow: string;
    aim: string;
    aimNone: string;
    aimWait: string;
    aimOption: (letter: string) => string;
  };
  summary: {
    kicker: string;
    ranks: Record<Rank, string>;
    text: (firstTry: number, total: number) => string;
    score: string;
    firstTry: string;
    combo: string;
    lost: string;
    review: string;
    again: string;
  };
  live: {
    question: (at: number, question: string) => string;
    restart: string;
    lost: string;
    multi: string;
    launched: string;
  };
  init: { play: string; back: string; start: string; rulesTitle: string; rules: string[] };
}

export const i18n: Record<'es' | 'en', Texts> = {
  es: {
    title: 'El pinball',
    hud: { score: 'Puntos', question: 'Pregunta', streak: 'Racha', heat: 'Choques' },
    questionOf: (at, total) => `Pregunta ${at} de ${total}`,
    reward: { first: 'Vale 20 puntos', retry: 'Vale 10 puntos' },
    correct: '¡Diana!',
    streak: (bonus) => `¡Racha de ${STREAK}! +${bonus} y dos bolas doradas extra`,
    answers: 'Respuestas',
    crossed: 'apagada',
    letter: (letter) => `Objetivo ${letter}`,
    play: {
      hint: 'Lance la bola y golpee el objetivo de la respuesta correcta. Cada letra del tablero es una respuesta.',
      gauge:
        'Al mantener el lanzador, una barra de colores en el carril muestra a qué respuesta llega la bola según la fuerza: suelte cuando la marca esté en el color de la respuesta que quiere.',
      keys: 'Teclado: las flechas izquierda y derecha mueven las aletas; mantenga la flecha abajo (o Espacio) y suelte para lanzar.',
      targets: 'Si golpea una respuesta equivocada, esa se apaga y la bola sigue.',
      heat: `Los choques con los topes antes de acertar suman hasta +${HEAT_MAX * HEAT_EACH} puntos.`
    },
    wrong: {
      title: '¡Objetivo equivocado!',
      chosen: 'Golpeó',
      text: 'Esa respuesta queda apagada en el tablero y pierde la racha.',
      next: 'Seguir jugando'
    },
    right: {
      title: '¡Diana!',
      text: 'Dio en el objetivo correcto.',
      points: 'Respuesta',
      heat: (bonus) => `Bono por choques: +${bonus}`,
      multi: 'Racha: ¡bolas extra en la siguiente pregunta!',
      next: 'Siguiente pregunta',
      summary: 'Ver el marcador'
    },
    table: {
      label: (letters) => `Mesa de pinball con los objetivos ${letters.join(', ')}.`,
      instructions: 'Flechas izquierda y derecha: aletas. Flecha abajo o Espacio: lanzar.'
    },
    banner: {
      wait: 'Mantenga y suelte para lanzar',
      play: '¡Bola en juego!',
      lost: 'Bola perdida: otra va al carril',
      multi: '¡Bolas múltiples!',
      wrong: 'Objetivo equivocado',
      right: '¡Diana!',
      done: 'Marcador'
    },
    controls: {
      group: 'Controles de la mesa',
      left: 'Aleta izquierda',
      right: 'Aleta derecha',
      launch: 'Lanzar',
      launchHelp: 'mantener y soltar',
      power: 'Fuerza del lanzamiento'
    },
    assist: {
      open: 'Ayudas y pistas de juego',
      active: 'activas',
      title: 'Ayudas',
      on: 'Modo asistido',
      help: 'Las aletas y el lanzamiento se hacen solos, y la bola se dirige hacia la respuesta que elija.',
      slow: 'Bola lenta',
      aim: 'Apuntar a',
      aimNone: 'Sin apuntar',
      aimWait:
        'Escoja una respuesta en «Apuntar a»: la bola no se lanza sola hasta entonces (también puede lanzarla usted).',
      aimOption: (letter) => `Respuesta ${letter}`
    },
    summary: {
      kicker: 'Marcador',
      ranks: { 1: '¡Mago del pinball!', 2: 'Gran jugador', 3: 'Buen partido', 4: 'A seguir practicando' },
      text: (firstTry, total) => `Acertó ${firstTry} de ${total} preguntas a la primera.`,
      score: 'Puntos',
      firstTry: 'A la primera',
      combo: 'Más choques en una pregunta',
      lost: 'Bolas perdidas',
      review: 'Repasar las preguntas',
      again: 'Jugar de nuevo'
    },
    live: {
      question: (at, question) => `Pregunta ${at}: ${question}`,
      restart: 'Nueva partida.',
      lost: 'Bola perdida. Otra espera en el carril.',
      multi: '¡Bolas múltiples!',
      launched: 'Bola lanzada.'
    },
    init: {
      play: 'Jugar',
      back: 'Volver',
      start: '¡A la mesa!',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'En la mesa hay una bola y un objetivo con letra por cada respuesta de la pregunta.',
        'Mantenga la flecha abajo (o el botón Lanzar): sube una marca por una barra de colores, uno por cada respuesta. Suéltela sobre el color de la respuesta que quiere y la bola irá a su objetivo.',
        'Si la bola no llega o rebota, las flechas izquierda y derecha (o los botones de abajo) mueven las aletas para devolverla.',
        `Golpee el objetivo de la respuesta correcta: ${SCORE.first} puntos a la primera, ${SCORE.retry} si falló antes. Una respuesta equivocada se apaga y pierde la racha.`,
        `Chocar con los topes antes de acertar suma hasta +${HEAT_MAX * HEAT_EACH} puntos. Cada ${STREAK} aciertos seguidos a la primera dan +${SCORE.streak} y dos bolas doradas extra, que no responden pero suman choques.`,
        'Si le cuesta el pulso, active el Modo asistido: las aletas se mueven solas y la bola va hacia la respuesta que elija.'
      ]
    }
  },
  en: {
    title: 'The pinball table',
    hud: { score: 'Score', question: 'Question', streak: 'Streak', heat: 'Bumps' },
    questionOf: (at, total) => `Question ${at} of ${total}`,
    reward: { first: 'Worth 20 points', retry: 'Worth 10 points' },
    correct: 'Bullseye!',
    streak: (bonus) => `${STREAK} in a row! +${bonus} and two golden extra balls`,
    answers: 'Answers',
    crossed: 'switched off',
    letter: (letter) => `Target ${letter}`,
    play: {
      hint: 'Launch the ball and hit the target of the right answer. Each letter on the table is an answer.',
      gauge:
        'While you hold the launcher, a colored bar in the lane shows which answer the ball reaches for each strength: release when the marker is on the color of the answer you want.',
      keys: 'Keyboard: the left and right arrows move the flippers; hold the down arrow (or Space) and release to launch.',
      targets: 'If you hit a wrong answer, it goes dark and the ball keeps going.',
      heat: `Hitting the bumpers before answering adds up to +${HEAT_MAX * HEAT_EACH} points.`
    },
    wrong: {
      title: 'Wrong target!',
      chosen: 'You hit',
      text: 'That answer goes dark on the table and your streak is over.',
      next: 'Keep playing'
    },
    right: {
      title: 'Bullseye!',
      text: 'You hit the right target.',
      points: 'Answer',
      heat: (bonus) => `Bumper bonus: +${bonus}`,
      multi: 'Streak: extra balls on the next question!',
      next: 'Next question',
      summary: 'See the scoreboard'
    },
    table: {
      label: (letters) => `Pinball table with targets ${letters.join(', ')}.`,
      instructions: 'Left and right arrows: flippers. Down arrow or Space: launch.'
    },
    banner: {
      wait: 'Hold and release to launch',
      play: 'Ball in play!',
      lost: 'Ball lost: another one is in the lane',
      multi: 'Multiball!',
      wrong: 'Wrong target',
      right: 'Bullseye!',
      done: 'Scoreboard'
    },
    controls: {
      group: 'Table controls',
      left: 'Left flipper',
      right: 'Right flipper',
      launch: 'Launch',
      launchHelp: 'hold and release',
      power: 'Launch power'
    },
    assist: {
      open: 'Play tips and aids',
      active: 'on',
      title: 'Aids',
      on: 'Assisted mode',
      help: 'The flippers and the launch work by themselves, and the ball is steered toward the answer you choose.',
      slow: 'Slow ball',
      aim: 'Aim at',
      aimNone: 'Do not aim',
      aimWait:
        'Pick an answer under “Aim at”: the ball will not launch by itself until then (you can also launch it yourself).',
      aimOption: (letter) => `Answer ${letter}`
    },
    summary: {
      kicker: 'Scoreboard',
      ranks: { 1: 'Pinball wizard!', 2: 'Great player', 3: 'Good game', 4: 'Keep practising' },
      text: (firstTry, total) => `You got ${firstTry} of ${total} questions right first time.`,
      score: 'Score',
      firstTry: 'First try',
      combo: 'Most bumps in one question',
      lost: 'Balls lost',
      review: 'Review the questions',
      again: 'Play again'
    },
    live: {
      question: (at, question) => `Question ${at}: ${question}`,
      restart: 'New game.',
      lost: 'Ball lost. Another one waits in the lane.',
      multi: 'Multiball!',
      launched: 'Ball launched.'
    },
    init: {
      play: 'Play',
      back: 'Back',
      start: 'To the table!',
      rulesTitle: 'How to play',
      rules: [
        'On the table there is a ball and a lettered target for each answer of the question.',
        'Hold the down arrow (or the Launch button): a marker climbs a colored bar, one color per answer. Release it on the color of the answer you want and the ball heads for its target.',
        'If the ball misses or bounces, the left and right arrows (or the buttons below) move the flippers to send it back.',
        `Hit the target of the right answer: ${SCORE.first} points first time, ${SCORE.retry} if you missed before. A wrong answer goes dark and ends your streak.`,
        `Hitting the bumpers before answering adds up to +${HEAT_MAX * HEAT_EACH} points. Every ${STREAK} first-try answers in a row give +${SCORE.streak} and two golden extra balls, which do not answer but add bumps.`,
        'If precision is hard, switch on Assisted mode: the flippers move by themselves and the ball heads for the answer you pick.'
      ]
    }
  }
};
