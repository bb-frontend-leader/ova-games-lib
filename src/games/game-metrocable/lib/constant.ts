import { SCORE, STREAK } from './line';

import type { Hit, Rank } from '../types/types';

export const FX_COLORS = ['#ffd23f', '#b7d433', '#35b779', '#ffffff', '#f08a4b', '#6fc3ef'];

/** Las estaciones de cada punta. Son nombres propios: no se traducen. */
export const STATIONS = { base: 'La Base', top: 'El Mirador' };

const es = {
  locale: 'es-CO',
  title: 'El metrocable',
  hud: { score: 'Puntos', question: 'Pregunta', towers: 'Tramos', rise: 'Subida' },
  questionOf: (current: number, total: number) => `Pregunta ${current} de ${total}`,
  live: {
    question: (current: number, question: string) => `Pregunta ${current}: ${question}`,
    restart: 'Nueva partida.'
  },
  answers: 'Respuestas',
  crossed: 'descartada',
  correct: '¡Correcto!',
  streak: (points: number) => `¡Racha de ${STREAK} aciertos! +${points}`,
  reward: { first: `Vale ${SCORE.first} puntos`, retry: `Vale ${SCORE.retry} puntos` },
  earn: 'Acierte y levante el siguiente tramo del metrocable.',
  wrong: {
    title: '¡Se levantó el viento!',
    chosen: 'Respondió',
    text: 'Esa respuesta queda descartada y pierde la racha. Espere a que pase el viento y vuelva a intentarlo.',
    next: 'Intentar de nuevo'
  },
  right: {
    title: { tower: '¡Le toca levantar una torre!', station: '¡Falta la estación de llegada!' },
    got: {
      tower: 'Mire bien la ladera y escoja dónde va.',
      station: `Escoja dónde va ${STATIONS.top}, el final de la línea.`
    },
    next: 'Ir a la ladera'
  },
  status: {
    span: (current: number, total: number) => `Tramo ${current} de ${total}`,
    label: 'Obra en curso',
    built: (done: number, total: number) => `Tramos construidos: ${done} de ${total}.`
  },
  site: {
    title: {
      tower: 'Escoja el sitio de la torre',
      station: `Escoja el sitio de la estación ${STATIONS.top}`
    },
    help: 'El cable debe llegar hasta allá sin que la cabina toque casas, árboles, edificios ni la montaña. Solo uno de los tres sitios sirve.',
    tip: `Si acierta sin medir gana ${SCORE.eye} puntos más.`,
    group: 'Sitios',
    spot: (letter: string) => `Sitio ${letter}`,
    distance: (m: number) => `a ${m} m`,
    rise: (m: number) => (m > 0 ? `sube ${m} m` : m < 0 ? `baja ${-m} m` : 'a nivel'),
    discarded: 'descartado',
    clear: 'pasa',
    crash: 'choca',
    measure: 'Medir',
    build: { tower: 'Levantar la torre', station: 'Levantar la estación' },
    pick: 'Escoja un sitio para medirlo o construir.',
    picked: (letter: string) => `Sitio ${letter} escogido.`,
    fits: (letter: string, m: number) => `Sitio ${letter}: la cabina pasa, con ${m} m de sobra.`,
    hits: (letter: string, what: string) => `Sitio ${letter}: la cabina choca con ${what}.`
  },
  things: {
    house: 'una casa',
    tree: 'un árbol',
    block: 'un edificio',
    hill: 'la ladera'
  } as Record<Hit, string>,
  crashed: {
    house: '¡La cabina chocó con una casa!',
    tree: '¡La cabina se enredó en un árbol!',
    block: '¡La cabina chocó con un edificio!',
    hill: '¡La cabina tocó la montaña!'
  } as Record<Hit, string>,
  building: 'Levantando y tensando el cable…',
  failed: {
    text: (letter: string) =>
      `Se desmonta lo construido y el sitio ${letter} queda descartado. Escoja otro: no se pierde la pregunta.`,
    next: 'Escoger otro sitio'
  },
  placed: {
    tower: (current: number) => `¡Torre ${current} en su sitio!`,
    station: `¡Llegó a ${STATIONS.top}!`,
    first: 'La cabina de prueba pasó a la primera.',
    later: (tries: number) => `La cabina de prueba pasó en el intento ${tries}.`,
    eye: (points: number) => `¡Buen ojo! Acertó sin medir: +${points}`,
    next: 'Siguiente pregunta',
    run: 'Poner en marcha'
  },
  ride: {
    title: '¡El metrocable está en marcha!',
    going: `Las cabinas van de ${STATIONS.base} a ${STATIONS.top}.`,
    arrived: `Las cabinas llegaron a ${STATIONS.top}.`,
    report: 'Ver el informe'
  },
  facts: [
    'Un metrocable es un teleférico urbano: las cabinas cuelgan de un cable que se mueve entre estaciones.',
    'En Medellín empezó a operar en 2004 el primer metrocable de transporte público de Colombia.',
    'Las torres sostienen el cable y lo mantienen a buena altura sobre las casas, los árboles y las quebradas.',
    'Entre dos torres el cable siempre se curva un poco hacia abajo: esa caída se llama flecha.',
    'Con la misma tensión, entre más separadas estén las torres, más grande es la flecha del cable.',
    'Antes de construir, topógrafos e ingenieros miden el terreno para decidir dónde va cada torre.',
    'Un motor ubicado en una estación mueve el cable en un circuito que va y vuelve.',
    'En las estaciones, muchas cabinas se sueltan del cable y avanzan despacio para que la gente suba y baje.',
    'Un sistema de tensión en las estaciones ayuda a que el cable se mantenga templado.',
    'El transporte por cable sube laderas donde a un bus o a un tren les costaría mucho llegar.'
  ],
  scene: {
    intro: (current: number, total: number) => `La ladera vista de lado, tramo ${current} de ${total}.`,
    spot: (letter: string, distance: string, rise: string) => `Sitio ${letter}: ${distance}, ${rise}.`,
    obstacle: (what: string, height: number, after: string) => `${after} hay ${what} de ${height} m de alto.`,
    start: 'Después de la salida',
    after: (letter: string) => `Después del sitio ${letter}`,
    ride: `El metrocable completo funcionando, de ${STATIONS.base} a ${STATIONS.top}.`,
    wrong: '¡Viento!',
    failed: '¡Choque!',
    placed: '¡Pasó la cabina!',
    run: '¡En marcha!'
  },
  summary: {
    kicker: 'Acta de inauguración',
    ranks: {
      1: '¡Obra impecable!',
      2: 'Gran trazado',
      3: 'Línea en servicio',
      4: 'A seguir practicando'
    } as Record<Rank, string>,
    text: (length: number, rise: number) =>
      `Su metrocable avanza ${length} m y sube ${rise} m, de ${STATIONS.base} a ${STATIONS.top}.`,
    map: 'El trazado de su línea',
    mapText: (towers: number) =>
      towers === 1
        ? 'Un solo tramo, sin torres intermedias.'
        : `${towers} tramos, con ${towers - 1} torres intermedias.`,
    score: 'Puntos',
    firstTry: 'A la primera',
    clean: 'Tramos sin choques',
    eye: 'A buen ojo',
    builds: 'Veces que construyó',
    surveys: 'Mediciones',
    review: 'Repasar las preguntas',
    again: 'Construir otra línea'
  },
  init: {
    play: 'Jugar',
    rulesTitle: '¿Cómo se juega?',
    rules: [
      'Cada respuesta correcta le deja construir un tramo del metrocable, ladera arriba.',
      'Escoja uno de los tres sitios para la torre: el cable se tensa y una cabina de prueba lo recorre.',
      'La cabina no puede tocar casas, árboles, edificios ni la montaña. Solo uno de los sitios sirve.',
      'Si falla una pregunta, esa respuesta se descarta. Si la cabina choca, escoja otro sitio.',
      `Acertar el sitio a la primera da ${SCORE.build[0]} puntos, y ${SCORE.eye} más si lo logra a ojo, sin usar «Medir».`
    ],
    start: '¡A construir!',
    back: 'Volver'
  }
};

const en: typeof es = {
  locale: 'en-US',
  title: 'The cable car',
  hud: { score: 'Score', question: 'Question', towers: 'Spans', rise: 'Climb' },
  questionOf: (current: number, total: number) => `Question ${current} of ${total}`,
  live: {
    question: (current: number, question: string) => `Question ${current}: ${question}`,
    restart: 'New game.'
  },
  answers: 'Answers',
  crossed: 'discarded',
  correct: 'Correct!',
  streak: (points: number) => `${STREAK} in a row! +${points}`,
  reward: { first: `Worth ${SCORE.first} points`, retry: `Worth ${SCORE.retry} points` },
  earn: 'Answer right and build the next span of the cable car.',
  wrong: {
    title: 'The wind picked up!',
    chosen: 'You answered',
    text: 'That answer is discarded and you lose the streak. Wait for the wind to drop and try again.',
    next: 'Try again'
  },
  right: {
    title: { tower: 'Time to raise a tower!', station: 'Only the last station is left!' },
    got: {
      tower: 'Take a good look at the hillside and choose where it goes.',
      station: `Choose where ${STATIONS.top}, the end of the line, goes.`
    },
    next: 'Go to the hillside'
  },
  status: {
    span: (current: number, total: number) => `Span ${current} of ${total}`,
    label: 'Under construction',
    built: (done: number, total: number) => `Spans built: ${done} of ${total}.`
  },
  site: {
    title: {
      tower: 'Choose the tower site',
      station: `Choose the site for ${STATIONS.top} station`
    },
    help: 'The cable must reach it without the cabin touching houses, trees, buildings or the mountain. Only one of the three sites works.',
    tip: `Get it right without measuring for ${SCORE.eye} extra points.`,
    group: 'Sites',
    spot: (letter: string) => `Site ${letter}`,
    distance: (m: number) => `${m} m away`,
    rise: (m: number) => (m > 0 ? `${m} m up` : m < 0 ? `${-m} m down` : 'level'),
    discarded: 'discarded',
    clear: 'clear',
    crash: 'crash',
    measure: 'Measure',
    build: { tower: 'Raise the tower', station: 'Raise the station' },
    pick: 'Choose a site to measure it or build.',
    picked: (letter: string) => `Site ${letter} chosen.`,
    fits: (letter: string, m: number) => `Site ${letter}: the cabin gets through, with ${m} m to spare.`,
    hits: (letter: string, what: string) => `Site ${letter}: the cabin hits ${what}.`
  },
  things: {
    house: 'a house',
    tree: 'a tree',
    block: 'a building',
    hill: 'the hillside'
  },
  crashed: {
    house: 'The cabin hit a house!',
    tree: 'The cabin got caught in a tree!',
    block: 'The cabin hit a building!',
    hill: 'The cabin touched the mountain!'
  },
  building: 'Building and tightening the cable…',
  failed: {
    text: (letter: string) =>
      `It is taken down and site ${letter} is discarded. Choose another one: you keep the question.`,
    next: 'Choose another site'
  },
  placed: {
    tower: (current: number) => `Tower ${current} is in place!`,
    station: `You reached ${STATIONS.top}!`,
    first: 'The test cabin got through at the first attempt.',
    later: (tries: number) => `The test cabin got through on attempt ${tries}.`,
    eye: (points: number) => `Sharp eye! Right without measuring: +${points}`,
    next: 'Next question',
    run: 'Start the cable car'
  },
  ride: {
    title: 'The cable car is running!',
    going: `The cabins travel from ${STATIONS.base} to ${STATIONS.top}.`,
    arrived: `The cabins reached ${STATIONS.top}.`,
    report: 'See the report'
  },
  facts: [
    'An urban cable car carries cabins that hang from a cable moving between stations.',
    'The first public transport cable car in Colombia started running in Medellín in 2004.',
    'Towers hold the cable and keep it well above houses, trees and streams.',
    'Between two towers the cable always curves down a little: that drop is called sag.',
    'At the same tension, the farther apart the towers, the bigger the sag.',
    'Before building, surveyors and engineers measure the land to decide where each tower goes.',
    'A motor in one station moves the cable in a loop that goes and comes back.',
    'In stations, many cabins let go of the cable and move slowly so people can get on and off.',
    'A tensioning system in the stations helps keep the cable tight.',
    'Cable cars climb slopes that a bus or a train would struggle to reach.'
  ],
  scene: {
    intro: (current: number, total: number) => `The hillside seen from the side, span ${current} of ${total}.`,
    spot: (letter: string, distance: string, rise: string) => `Site ${letter}: ${distance}, ${rise}.`,
    obstacle: (what: string, height: number, after: string) => `${after} there is ${what}, ${height} m tall.`,
    start: 'After the start',
    after: (letter: string) => `After site ${letter}`,
    ride: `The whole cable car running, from ${STATIONS.base} to ${STATIONS.top}.`,
    wrong: 'Wind!',
    failed: 'Crash!',
    placed: 'The cabin made it!',
    run: 'Running!'
  },
  summary: {
    kicker: 'Opening day report',
    ranks: { 1: 'Flawless work!', 2: 'Great route', 3: 'Line in service', 4: 'Keep practising' },
    text: (length: number, rise: number) =>
      `Your cable car runs ${length} m and climbs ${rise} m, from ${STATIONS.base} to ${STATIONS.top}.`,
    map: 'The route of your line',
    mapText: (towers: number) =>
      towers === 1
        ? 'A single span, with no towers in between.'
        : `${towers} spans, with ${towers - 1} towers in between.`,
    score: 'Score',
    firstTry: 'First try',
    clean: 'Spans without crashes',
    eye: 'By eye',
    builds: 'Times you built',
    surveys: 'Measurements',
    review: 'Review the questions',
    again: 'Build another line'
  },
  init: {
    play: 'Play',
    rulesTitle: 'How to play',
    rules: [
      'Each right answer lets you build a span of the cable car, up the hill.',
      'Choose one of three sites for the tower: the cable tightens and a test cabin rides it.',
      'The cabin cannot touch houses, trees, buildings or the mountain. Only one site works.',
      'Miss a question and that answer is discarded. If the cabin crashes, choose another site.',
      `Choosing right at the first attempt is worth ${SCORE.build[0]} points, plus ${SCORE.eye} if you do it by eye, without “Measure”.`
    ],
    start: 'Start building!',
    back: 'Back'
  }
};

export const i18n = { es, en };
