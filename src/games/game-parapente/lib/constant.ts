import { SCORE, STREAK } from './par';

import type { Rank } from '../types/types';

export const FX = {
  land: ['#ff5d73', '#ffc233', '#2ed3b3', '#a493ff', '#f4fbff'],
  party: ['#ff5d73', '#ffc233', '#2ed3b3', '#a493ff', '#f4fbff', '#ff9a3c']
};

interface Texts {
  title: string;
  hud: { score: string; question: string; streak: string; thermals: string };
  questionOf: (at: number, total: number) => string;
  reward: { first: string; retry: string };
  correct: string;
  streak: (bonus: number) => string;
  answers: string;
  crossed: string;
  letter: (letter: string) => string;
  wind: { label: string; calm: string; left: (n: number) => string; right: (n: number) => string };
  play: { hint: string; wind: string; thermal: string; keys: string; zones: string };
  wrong: { title: string; chosen: string; text: string; next: string };
  right: {
    title: string;
    points: string;
    perfect: string;
    thermals: (bonus: number) => string;
    next: string;
    summary: string;
  };
  field: { label: (letters: string[], wind: string, thermals: number) => string; instructions: string };
  banner: { ready: string; fly: string; wrong: string; right: string; done: string };
  popup: { thermal: string; landed: string };
  miss: (where: string) => string;
  where: { left: string; right: string };
  controls: { group: string; left: string; right: string; go: string; goHelp: string; goBusy: string };
  assist: {
    open: string;
    active: string;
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
    perfect: string;
    thermals: string;
    review: string;
    again: string;
  };
  live: {
    question: (at: number, question: string) => string;
    restart: string;
    launched: string;
    wind: (text: string) => string;
  };
  init: { play: string; back: string; start: string; rulesTitle: string; rules: string[] };
}

export const i18n: Record<'es' | 'en', Texts> = {
  es: {
    title: 'Parapente en Roldanillo',
    hud: { score: 'Puntos', question: 'Pregunta', streak: 'Racha', thermals: 'Térmicas' },
    questionOf: (at, total) => `Pregunta ${at} de ${total}`,
    reward: { first: 'Vale 20 puntos', retry: 'Vale 10 puntos' },
    correct: '¡Aterrizaje correcto!',
    streak: (bonus) => `¡Racha de ${STREAK}! +${bonus}`,
    answers: 'Respuestas',
    crossed: 'descartada',
    letter: (letter) => `Zona ${letter}`,
    wind: {
      label: 'Viento',
      calm: 'en calma',
      left: (n) => `hacia la izquierda, fuerza ${n}`,
      right: (n) => `hacia la derecha, fuerza ${n}`
    },
    play: {
      hint: 'Vuele hasta la zona de aterrizaje de la respuesta correcta. Cada letra del valle es una respuesta.',
      wind: 'El viento lo empuja hacia un lado todo el vuelo: mueva el parapente contra él para no pasarse de la zona.',
      thermal:
        'Las columnas con flechas hacia arriba son térmicas: dentro de ellas el aire lo sube y gana tiempo de vuelo. Cada una que aproveche suma puntos.',
      keys: 'Teclado: las flechas izquierda y derecha mueven el parapente; Espacio o Intro despegan.',
      zones:
        'Si aterriza en una respuesta equivocada, esa zona se cierra. Si aterriza fuera de las zonas, no pierde nada: vuelve a despegar.'
    },
    wrong: {
      title: '¡Zona equivocada!',
      chosen: 'Aterrizó en',
      text: 'Esa zona queda cerrada en el valle y pierde la racha.',
      next: 'Volver a volar'
    },
    right: {
      title: '¡Aterrizaje correcto!',
      points: 'Respuesta',
      perfect: 'Aterrizaje perfecto',
      thermals: (bonus) => `Térmicas aprovechadas: +${bonus}`,
      next: 'Siguiente pregunta',
      summary: 'Ver el marcador'
    },
    field: {
      label: (letters, wind, thermals) =>
        `Valle con las zonas de aterrizaje ${letters.join(', ')}. Viento ${wind}. ${thermals === 1 ? 'Hay una térmica' : `Hay ${thermals} térmicas`}.`,
      instructions:
        'Valle de Roldanillo. Flechas izquierda y derecha: mover el parapente. Espacio o Intro: despegar y empezar a bajar.'
    },
    banner: {
      ready: 'Elija por dónde salir y despegue',
      fly: 'Planeando… ¡busque su zona!',
      wrong: 'Zona equivocada',
      right: '¡Aterrizaje correcto!',
      done: 'Marcador'
    },
    popup: { thermal: '¡Térmica!', landed: '¡Tocó tierra!' },
    miss: (where) => `Aterrizó fuera de las zonas: ${where}`,
    where: { left: 'a la izquierda de la zona más cercana', right: 'a la derecha de la zona más cercana' },
    controls: {
      group: 'Mandos del parapente',
      left: 'Mover a la izquierda',
      right: 'Mover a la derecha',
      go: '¡Despegar!',
      goHelp: 'y empezar a bajar',
      goBusy: 'volando…'
    },
    assist: {
      open: 'Ayudas y pistas de vuelo',
      active: 'activas',
      title: 'Ayudas',
      predict: 'Mostrar dónde aterrizaría',
      predictHelp: 'Marca en el suelo dónde aterrizaría si soltara los mandos ahora, con el viento de ahora.',
      aim: 'Piloto automático hacia',
      aimNone: 'Sin piloto automático',
      aimOption: (letter) => `Zona ${letter}`,
      aimHelp:
        'Los mandos van solos hacia la zona que escoja y corrigen el viento. Usted solo despega; si mueve los mandos, manda usted.'
    },
    summary: {
      kicker: 'Marcador',
      ranks: { 1: '¡Piloto de leyenda!', 2: 'Gran vuelo', 3: 'Buen vuelo', 4: 'A seguir volando' },
      text: (firstTry, total) => `Acertó ${firstTry} de ${total} preguntas a la primera.`,
      score: 'Puntos',
      firstTry: 'A la primera',
      perfect: 'Aterrizajes perfectos',
      thermals: 'Térmicas',
      review: 'Repasar las preguntas',
      again: 'Jugar de nuevo'
    },
    live: {
      question: (at, question) => `Pregunta ${at}: ${question}`,
      restart: 'Nueva partida.',
      launched: 'Despegó.',
      wind: (text) => `Viento ${text}.`
    },
    init: {
      play: 'Jugar',
      back: 'Volver',
      start: '¡A volar!',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Usted pilota un parapente sobre el valle de Roldanillo. En el suelo hay una zona de aterrizaje con letra por cada respuesta de la pregunta.',
        'Antes de despegar, mueva el parapente hacia donde quiera salir (con el ratón, el dedo o las flechas del teclado) y pulse Despegar.',
        'Durante el vuelo baja poco a poco y el viento lo empuja hacia un lado. Muévase de lado para llegar a la zona que escoja: contra el viento cuesta más.',
        'Las columnas con flechas hacia arriba son térmicas: dentro de ellas el aire lo sube y gana tiempo. Si pasa un rato dentro, suma puntos.',
        `Aterrizar en la respuesta correcta vale ${SCORE.first} puntos a la primera y ${SCORE.retry} si falló antes; el centro de la zona suma +${SCORE.perfect} y cada térmica +${SCORE.thermal}. Una zona equivocada se cierra y pierde la racha. Cada ${STREAK} aciertos seguidos a la primera dan +${SCORE.streak}.`,
        'Si le cuesta el pulso, use las Ayudas: puede ver dónde aterrizaría o dejar que el piloto automático lo lleve a la zona que escoja.'
      ]
    }
  },
  en: {
    title: 'Paragliding in Roldanillo',
    hud: { score: 'Score', question: 'Question', streak: 'Streak', thermals: 'Thermals' },
    questionOf: (at, total) => `Question ${at} of ${total}`,
    reward: { first: 'Worth 20 points', retry: 'Worth 10 points' },
    correct: 'Correct landing!',
    streak: (bonus) => `${STREAK} in a row! +${bonus}`,
    answers: 'Answers',
    crossed: 'ruled out',
    letter: (letter) => `Zone ${letter}`,
    wind: {
      label: 'Wind',
      calm: 'calm',
      left: (n) => `to the left, strength ${n}`,
      right: (n) => `to the right, strength ${n}`
    },
    play: {
      hint: 'Fly to the landing zone of the right answer. Each letter in the valley is an answer.',
      wind: 'The wind pushes you sideways the whole flight: steer against it so you do not overshoot the zone.',
      thermal:
        'The columns with arrows pointing up are thermals: inside them the air lifts you and you gain flying time. Each one you use scores points.',
      keys: 'Keyboard: the left and right arrow keys move the paraglider; Space or Enter take off.',
      zones:
        'If you land in a wrong answer, that zone closes. If you land outside the zones, you lose nothing: you take off again.'
    },
    wrong: {
      title: 'Wrong zone!',
      chosen: 'You landed in',
      text: 'That zone closes in the valley and your streak is over.',
      next: 'Fly again'
    },
    right: {
      title: 'Correct landing!',
      points: 'Answer',
      perfect: 'Perfect landing',
      thermals: (bonus) => `Thermals used: +${bonus}`,
      next: 'Next question',
      summary: 'See the scoreboard'
    },
    field: {
      label: (letters, wind, thermals) =>
        `Valley with landing zones ${letters.join(', ')}. Wind ${wind}. ${thermals === 1 ? 'There is one thermal' : `There are ${thermals} thermals`}.`,
      instructions:
        'Roldanillo valley. Left and right arrow keys: move the paraglider. Space or Enter: take off and start descending.'
    },
    banner: {
      ready: 'Choose where to leave from and take off',
      fly: 'Gliding… find your zone!',
      wrong: 'Wrong zone',
      right: 'Correct landing!',
      done: 'Scoreboard'
    },
    popup: { thermal: 'Thermal!', landed: 'Touchdown!' },
    miss: (where) => `You landed outside the zones: ${where}`,
    where: { left: 'to the left of the nearest zone', right: 'to the right of the nearest zone' },
    controls: {
      group: 'Paraglider controls',
      left: 'Move left',
      right: 'Move right',
      go: 'Take off!',
      goHelp: 'and start descending',
      goBusy: 'flying…'
    },
    assist: {
      open: 'Flying tips and aids',
      active: 'on',
      title: 'Aids',
      predict: 'Show where I would land',
      predictHelp: 'Marks on the ground where you would land if you let go of the controls now, with the current wind.',
      aim: 'Autopilot to',
      aimNone: 'No autopilot',
      aimOption: (letter) => `Zone ${letter}`,
      aimHelp:
        'The controls go by themselves to the zone you pick and correct for the wind. You only take off; if you move the controls, you are in charge.'
    },
    summary: {
      kicker: 'Scoreboard',
      ranks: { 1: 'Legendary pilot!', 2: 'Great flying', 3: 'Good flying', 4: 'Keep flying' },
      text: (firstTry, total) => `You got ${firstTry} of ${total} questions right first time.`,
      score: 'Score',
      firstTry: 'First try',
      perfect: 'Perfect landings',
      thermals: 'Thermals',
      review: 'Review the questions',
      again: 'Play again'
    },
    live: {
      question: (at, question) => `Question ${at}: ${question}`,
      restart: 'New game.',
      launched: 'Took off.',
      wind: (text) => `Wind ${text}.`
    },
    init: {
      play: 'Play',
      back: 'Back',
      start: 'Take flight!',
      rulesTitle: 'How to play',
      rules: [
        'You fly a paraglider over the Roldanillo valley. On the ground there is a lettered landing zone for each answer of the question.',
        'Before taking off, move the paraglider to where you want to leave from (with the mouse, your finger or the keyboard arrows) and press Take off.',
        'During the flight you slowly go down and the wind pushes you sideways. Move sideways to reach the zone you choose: against the wind it is harder.',
        'The columns with arrows pointing up are thermals: inside them the air lifts you and you gain time. If you spend a while inside, you score.',
        `Landing in the right answer is worth ${SCORE.first} points first time and ${SCORE.retry} if you missed before; the centre of the zone adds +${SCORE.perfect} and each thermal +${SCORE.thermal}. A wrong zone closes and ends your streak. Every ${STREAK} first-try answers in a row give +${SCORE.streak}.`,
        'If precision is hard, use the Aids: you can see where you would land or let the autopilot take you to the zone you pick.'
      ]
    }
  }
};
