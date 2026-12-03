import { SCORE, STREAK } from './arco';

import type { Rank } from '../types/types';

export const FX = {
  hit: ['#ff7a59', '#f6c244', '#3cc4b0', '#9aa8ff', '#fff2d6'],
  party: ['#ff7a59', '#f6c244', '#3cc4b0', '#9aa8ff', '#fff2d6', '#e2562b']
};

interface Texts {
  title: string;
  hud: { score: string; question: string; streak: string; arrows: string };
  questionOf: (at: number, total: number) => string;
  reward: { first: string; retry: string };
  correct: string;
  streak: (bonus: number) => string;
  answers: string;
  crossed: string;
  letter: (letter: string) => string;
  wind: { label: string; calm: string; left: (n: number) => string; right: (n: number) => string };
  play: { hint: string; wind: string; draw: string; keys: string; targets: string };
  wrong: { title: string; chosen: string; text: string; next: string };
  right: { title: string; points: string; bull: string; next: string; summary: string };
  field: { label: (letters: string[], wind: string) => string; instructions: string };
  banner: { aim: string; draw: string; flight: string; wrong: string; right: string; done: string };
  popup: { hit: string };
  miss: (where: string) => string;
  where: { left: string; right: string; above: string; below: string };
  controls: {
    group: string;
    left: string;
    right: string;
    up: string;
    down: string;
    fire: string;
    fireHelp: string;
    fireAuto: string;
    draw: string;
  };
  assist: {
    open: string;
    on: string;
    title: string;
    predict: string;
    predictHelp: string;
    aim: string;
    aimNone: string;
    aimOption: (letter: string) => string;
    aimHelp: string;
  };
  summary: {
    kicker: string;
    ranks: Record<Rank, string>;
    text: (firstTry: number, total: number) => string;
    score: string;
    firstTry: string;
    bulls: string;
    misses: string;
    review: string;
    again: string;
  };
  live: {
    question: (at: number, question: string) => string;
    restart: string;
    fired: string;
    wind: (text: string) => string;
  };
  init: { play: string; back: string; start: string; rulesTitle: string; rules: string[] };
}

export const i18n: Record<'es' | 'en', Texts> = {
  es: {
    title: 'El tiro con arco',
    hud: { score: 'Puntos', question: 'Pregunta', streak: 'Racha', arrows: 'Flechas' },
    questionOf: (at, total) => `Pregunta ${at} de ${total}`,
    reward: { first: 'Vale 20 puntos', retry: 'Vale 10 puntos' },
    correct: '¡En el blanco!',
    streak: (bonus) => `¡Racha de ${STREAK}! +${bonus}`,
    answers: 'Respuestas',
    crossed: 'descartada',
    letter: (letter) => `Objetivo ${letter}`,
    wind: {
      label: 'Viento',
      calm: 'en calma',
      left: (n) => `hacia la izquierda, fuerza ${n}`,
      right: (n) => `hacia la derecha, fuerza ${n}`
    },
    play: {
      hint: 'Apunte al objetivo de la respuesta correcta y suelte la flecha. Cada letra del campo es una respuesta.',
      wind: 'El viento empuja la flecha hacia un lado: apunte un poco contra el viento.',
      draw: 'Cuanto más tense el arco (mantenga pulsado hasta llenar la barra), menos la desvía el viento y menos cae.',
      keys: 'Teclado: las flechas mueven la mira (con Mayús, más rápido); mantenga Espacio y suelte para disparar.',
      targets: 'Si da en una respuesta equivocada, esa se descarta y la flecha se pierde.'
    },
    wrong: {
      title: '¡Objetivo equivocado!',
      chosen: 'Dio en',
      text: 'Esa respuesta queda descartada en el campo y pierde la racha.',
      next: 'Seguir apuntando'
    },
    right: {
      title: '¡En el blanco!',
      points: 'Respuesta',
      bull: 'Diana',
      next: 'Siguiente pregunta',
      summary: 'Ver el marcador'
    },
    field: {
      label: (letters, wind) => `Campo de tiro con los objetivos ${letters.join(', ')}. Viento ${wind}.`,
      instructions:
        'Campo de tiro. Flechas: mover la mira. Espacio: mantener para tensar el arco y soltar para disparar.'
    },
    banner: {
      aim: 'Apunte y dispare',
      draw: 'Tensando el arco…',
      flight: '¡Flecha en el aire!',
      wrong: 'Objetivo equivocado',
      right: '¡En el blanco!',
      done: 'Marcador'
    },
    popup: { hit: '¡Dio!' },
    miss: (where) => `Se perdió la flecha: cayó ${where}`,
    where: {
      left: 'a la izquierda del objetivo más cercano',
      right: 'a la derecha del objetivo más cercano',
      above: 'por encima del objetivo más cercano',
      below: 'por debajo del objetivo más cercano'
    },
    controls: {
      group: 'Controles del arco',
      left: 'Mira a la izquierda',
      right: 'Mira a la derecha',
      up: 'Mira hacia arriba',
      down: 'Mira hacia abajo',
      fire: 'Disparar',
      fireHelp: 'mantener y soltar',
      fireAuto: 'con tensión completa',
      draw: 'Tensión del arco'
    },
    assist: {
      open: 'Ayudas y pistas de puntería',
      on: 'activas',
      title: 'Ayudas',
      predict: 'Mostrar dónde caerá la flecha',
      predictHelp: 'Dibuja una marca donde daría la flecha con el viento y la tensión de ahora.',
      aim: 'Apuntar a',
      aimNone: 'Sin apuntar',
      aimOption: (letter) => `Respuesta ${letter}`,
      aimHelp:
        'La mira va sola al sitio que corrige el viento. Dispara con un toque, sin mantener, y con el arco tenso del todo.'
    },
    summary: {
      kicker: 'Marcador',
      ranks: { 1: '¡Arquera legendaria!', 2: 'Gran puntería', 3: 'Buen torneo', 4: 'A seguir practicando' },
      text: (firstTry, total) => `Acertó ${firstTry} de ${total} preguntas a la primera.`,
      score: 'Puntos',
      firstTry: 'A la primera',
      bulls: 'Dianas',
      misses: 'Flechas perdidas',
      review: 'Repasar las preguntas',
      again: 'Jugar de nuevo'
    },
    live: {
      question: (at, question) => `Pregunta ${at}: ${question}`,
      restart: 'Nueva partida.',
      fired: 'Flecha disparada.',
      wind: (text) => `Viento ${text}.`
    },
    init: {
      play: 'Jugar',
      back: 'Volver',
      start: '¡Al campo de tiro!',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'En el campo hay un objetivo con letra por cada respuesta de la pregunta, y una bandera que muestra de dónde sopla el viento.',
        'Mueva la mira con el ratón (o con el dedo, o con las flechas del teclado) hasta el objetivo que escoja.',
        'El viento empuja la flecha hacia un lado y la gravedad la baja: apunte un poco contra el viento y por encima.',
        'Mantenga pulsado (o Espacio) para tensar el arco y suelte para disparar. Con el arco tenso del todo, el viento y la caída se reducen a la mitad.',
        `Dar en la respuesta correcta vale ${SCORE.first} puntos a la primera y ${SCORE.retry} si falló antes; la diana suma +${SCORE.bull}. Una respuesta equivocada se descarta y pierde la racha. Cada ${STREAK} aciertos seguidos a la primera dan +${SCORE.streak}.`,
        'Si le cuesta el pulso, use las Ayudas: puede ver dónde caerá la flecha o dejar que la mira vaya sola a la respuesta que escoja.'
      ]
    }
  },
  en: {
    title: 'Archery in the wind',
    hud: { score: 'Score', question: 'Question', streak: 'Streak', arrows: 'Arrows' },
    questionOf: (at, total) => `Question ${at} of ${total}`,
    reward: { first: 'Worth 20 points', retry: 'Worth 10 points' },
    correct: 'Bullseye!',
    streak: (bonus) => `${STREAK} in a row! +${bonus}`,
    answers: 'Answers',
    crossed: 'ruled out',
    letter: (letter) => `Target ${letter}`,
    wind: {
      label: 'Wind',
      calm: 'calm',
      left: (n) => `to the left, strength ${n}`,
      right: (n) => `to the right, strength ${n}`
    },
    play: {
      hint: 'Aim at the target of the right answer and loose the arrow. Each letter on the range is an answer.',
      wind: 'The wind pushes the arrow sideways: aim a little against it.',
      draw: 'The more you draw the bow (hold until the bar fills), the less the wind pushes it and the less it drops.',
      keys: 'Keyboard: the arrow keys move the crosshair (with Shift, faster); hold Space and release to shoot.',
      targets: 'If it hits a wrong answer, that one is ruled out and the arrow is lost.'
    },
    wrong: {
      title: 'Wrong target!',
      chosen: 'You hit',
      text: 'That answer is ruled out on the range and your streak is over.',
      next: 'Keep aiming'
    },
    right: {
      title: 'Bullseye!',
      points: 'Answer',
      bull: 'Bullseye',
      next: 'Next question',
      summary: 'See the scoreboard'
    },
    field: {
      label: (letters, wind) => `Archery range with targets ${letters.join(', ')}. Wind ${wind}.`,
      instructions: 'Archery range. Arrow keys: move the crosshair. Space: hold to draw the bow and release to shoot.'
    },
    banner: {
      aim: 'Aim and shoot',
      draw: 'Drawing the bow…',
      flight: 'Arrow in the air!',
      wrong: 'Wrong target',
      right: 'Bullseye!',
      done: 'Scoreboard'
    },
    popup: { hit: 'Hit!' },
    miss: (where) => `The arrow was lost: it landed ${where}`,
    where: {
      left: 'to the left of the nearest target',
      right: 'to the right of the nearest target',
      above: 'above the nearest target',
      below: 'below the nearest target'
    },
    controls: {
      group: 'Bow controls',
      left: 'Aim left',
      right: 'Aim right',
      up: 'Aim up',
      down: 'Aim down',
      fire: 'Shoot',
      fireHelp: 'hold and release',
      fireAuto: 'at full draw',
      draw: 'Bow draw'
    },
    assist: {
      open: 'Aiming tips and aids',
      on: 'on',
      title: 'Aids',
      predict: 'Show where the arrow will land',
      predictHelp: 'Draws a mark where the arrow would hit with the current wind and draw.',
      aim: 'Aim at',
      aimNone: 'Do not aim',
      aimOption: (letter) => `Answer ${letter}`,
      aimHelp:
        'The crosshair goes by itself to the spot that corrects for the wind. It shoots with one tap, no holding, at full draw.'
    },
    summary: {
      kicker: 'Scoreboard',
      ranks: { 1: 'Legendary archer!', 2: 'Great aim', 3: 'Good tournament', 4: 'Keep practising' },
      text: (firstTry, total) => `You got ${firstTry} of ${total} questions right first time.`,
      score: 'Score',
      firstTry: 'First try',
      bulls: 'Bullseyes',
      misses: 'Arrows lost',
      review: 'Review the questions',
      again: 'Play again'
    },
    live: {
      question: (at, question) => `Question ${at}: ${question}`,
      restart: 'New game.',
      fired: 'Arrow shot.',
      wind: (text) => `Wind ${text}.`
    },
    init: {
      play: 'Play',
      back: 'Back',
      start: 'To the range!',
      rulesTitle: 'How to play',
      rules: [
        'On the range there is a lettered target for each answer of the question, and a flag that shows where the wind blows from.',
        'Move the crosshair with the mouse (or your finger, or the keyboard arrows) to the target you choose.',
        'The wind pushes the arrow sideways and gravity drops it: aim a little against the wind and above.',
        'Hold (or Space) to draw the bow and release to shoot. At full draw, the wind and the drop are halved.',
        `Hitting the right answer is worth ${SCORE.first} points first time and ${SCORE.retry} if you missed before; the bullseye adds +${SCORE.bull}. A wrong answer is ruled out and ends your streak. Every ${STREAK} first-try answers in a row give +${SCORE.streak}.`,
        'If precision is hard, use the Aids: you can see where the arrow will land or let the crosshair go by itself to the answer you pick.'
      ]
    }
  }
};
