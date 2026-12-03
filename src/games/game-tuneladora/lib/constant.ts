import { RADAR, SCORE, STEPS, STREAK } from './bore';

import type { Ground, Move, Rank } from '../types/types';

export const FX = {
  soil: ['#c98a4b', '#a5693a', '#e0b078', '#8a5730'],
  rock: ['#d5dae0', '#8d949c', '#ffb000', '#fff2c2'],
  water: ['#7fd0ff', '#2f9be0', '#ffffff', '#1f6fb2'],
  sample: ['#ffe066', '#ffc400', '#ffffff', '#5ee0c0'],
  party: ['#ffc400', '#ffffff', '#5ee0c0', '#ff7a45', '#7fd0ff']
};

const es = {
  locale: 'es-CO',
  title: 'La tuneladora',
  hud: { score: 'Puntos', question: 'Pregunta', length: 'Avance', samples: 'Muestras' },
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
  earn: {
    first: 'Acierte a la primera y el radar le mostrará todo el tramo.',
    retry: `Acierte para seguir excavando. El radar solo mostrará ${RADAR.short} anillos.`
  },
  wrong: {
    title: '¡Alarma en la cabina!',
    chosen: 'Respondió',
    text: 'La máquina se detuvo. Esa respuesta queda descartada y pierde la racha.',
    next: 'Intentar de nuevo'
  },
  right: {
    title: { full: '¡Radar completo!', short: 'Radar corto' },
    got: {
      full: `Verá los ${STEPS} anillos del tramo antes de excavar.`,
      short: `Solo verá ${RADAR.short} anillos por delante: avance con cuidado.`
    },
    exit: 'Es el último tramo: termine en la salida.',
    next: 'Manejar la tuneladora'
  },
  status: {
    stretch: (current: number, total: number) => `Tramo ${current} de ${total}`,
    label: 'Avance de la obra',
    built: (done: number, total: number) => `Tramos excavados: ${done} de ${total}.`,
    from: 'Entrada',
    to: 'Salida'
  },
  steer: {
    title: 'Guíe la tuneladora',
    help: 'Excave anillo por anillo. Esquive la roca dura y el agua, y recoja las muestras. No se puede retroceder.',
    helpExit: 'Esquive la roca dura y el agua, y termine el tramo en la salida. No se puede retroceder.',
    start: 'Escoja hacia dónde excavar el primer anillo.',
    startExit: 'Escoja hacia dónde excavar: el tramo debe terminar en la salida.',
    tip: `Un tramo sin golpes vale ${SCORE.clean} puntos y cada muestra, ${SCORE.sample}.`,
    ring: (current: number) => `Anillo ${current} de ${STEPS}`,
    radar: { full: 'Radar completo', short: 'Radar corto' },
    group: 'Hacia dónde excavar',
    moves: { '-1': 'Subir', '0': 'Seguir', '1': 'Bajar' } as Record<`${Move}`, string>,
    ways: { edge: 'límite', exit: 'sin salida', end: 'listo' },
    waysLong: {
      edge: 'no hay más niveles hacia allá',
      exit: 'desde ahí ya no llegaría a la salida',
      end: 'el tramo terminó'
    },
    exit: 'salida',
    boring: 'Excavando…',
    ahead: (list: string) => `Adelante: ${list}.`,
    level: (level: number) => `Nivel ${level}.`
  },
  ground: { soil: 'tierra', rock: 'roca dura', water: 'agua', sample: 'muestra' } as Record<Ground, string>,
  bored: {
    soil: 'Anillo instalado.',
    rock: '¡Roca dura! Los cortadores se desgastaron.',
    water: '¡Bolsa de agua! Hubo que bombear.',
    sample: `¡Muestra recogida! +${SCORE.sample}`
  } as Record<Ground, string>,
  dug: {
    clean: '¡Tramo limpio!',
    hit: 'Tramo excavado',
    cleanText: 'No tocó roca dura ni agua.',
    hits: (rock: number, water: number) =>
      [
        rock ? (rock === 1 ? '1 golpe contra roca dura' : `${rock} golpes contra roca dura`) : '',
        water ? (water === 1 ? '1 bolsa de agua' : `${water} bolsas de agua`) : ''
      ]
        .filter(Boolean)
        .join(' y ') + '.',
    samples: (count: number) =>
      count === 0 ? 'Sin muestras.' : count === 1 ? 'Recogió 1 muestra.' : `Recogió ${count} muestras.`,
    next: 'Siguiente pregunta',
    out: 'Abrir el túnel'
  },
  drive: {
    title: '¡Se vio la luz al otro lado!',
    going: 'Los primeros vehículos cruzan el túnel.',
    arrived: 'Los vehículos llegaron a la salida.',
    report: 'Ver el informe'
  },
  facts: [
    'La rueda de corte de una tuneladora gira y arranca el terreno que tiene al frente.',
    'Detrás de la rueda de corte se instalan las dovelas: piezas de concreto que forman anillos y sostienen el túnel.',
    'Antes de excavar, los ingenieros estudian el terreno con perforaciones y otros sondeos.',
    'El agua subterránea es un gran reto: hay que controlarla para que no inunde el frente de excavación.',
    'La roca muy dura desgasta los cortadores, que deben revisarse y cambiarse.',
    'El material excavado se saca del túnel en bandas transportadoras o en vagonetas.',
    'Contando los equipos que arrastra detrás, una tuneladora grande puede medir más de 100 metros.',
    'Una tuneladora avanza empujándose contra el último anillo de dovelas que instaló.',
    'Los topógrafos revisan todo el tiempo la posición de la máquina para que no se desvíe.',
    'Los túneles acortan viajes: atraviesan la montaña en lugar de subirla.'
  ],
  scene: {
    intro: (current: number, total: number, level: number) =>
      `La montaña vista en corte, tramo ${current} de ${total}. La tuneladora está en el nivel ${level} de 5; el nivel 1 es el más alto.`,
    hidden: 'El radar está apagado.',
    column: (ring: number, list: string) => `Anillo ${ring}: ${list}.`,
    empty: 'solo tierra',
    at: (what: string, level: number) => `${what} en el nivel ${level}`,
    unseen: (ring: number) => `Del anillo ${ring} en adelante el radar no alcanza.`,
    exit: (level: number) => `La salida está en el nivel ${level}.`,
    drive: 'El túnel terminado, con vehículos que lo cruzan.',
    entrance: 'ENTRADA',
    way: 'SALIDA',
    wrong: '¡Alarma!',
    hit: { rock: '¡Roca!', water: '¡Agua!', sample: `+${SCORE.sample}` },
    clean: '¡Tramo limpio!',
    dug: 'Tramo listo',
    open: '¡Túnel abierto!'
  },
  summary: {
    kicker: 'Acta de obra',
    ranks: {
      1: '¡Obra impecable!',
      2: 'Gran excavación',
      3: 'Túnel en servicio',
      4: 'A seguir practicando'
    } as Record<Rank, string>,
    text: (length: number) => `Su túnel atraviesa la montaña con ${length} m de largo.`,
    map: 'El recorrido de su túnel',
    mapText: (clean: number, total: number) => `Tramos sin golpes: ${clean} de ${total}.`,
    score: 'Puntos',
    firstTry: 'A la primera',
    clean: 'Tramos limpios',
    samples: 'Muestras',
    rock: 'Golpes de roca',
    water: 'Bolsas de agua',
    review: 'Repasar las preguntas',
    again: 'Excavar otro túnel'
  },
  init: {
    play: 'Jugar',
    rulesTitle: '¿Cómo se juega?',
    rules: [
      `Cada respuesta correcta le deja excavar un tramo de ${STEPS} anillos a través de la montaña.`,
      `Guíe la tuneladora anillo por anillo: suba, siga derecho o baje un nivel. No se puede retroceder.`,
      `Esquive la roca dura y el agua. Un tramo sin golpes vale ${SCORE.clean} puntos y cada muestra, ${SCORE.sample}.`,
      `Si acierta a la primera, el radar muestra todo el tramo; si no, solo ${RADAR.short} anillos por delante.`,
      'En el último tramo debe llegar a la salida para abrir el túnel.'
    ],
    start: '¡A excavar!',
    back: 'Volver'
  }
};

const en: typeof es = {
  locale: 'en-US',
  title: 'The tunnel boring machine',
  hud: { score: 'Score', question: 'Question', length: 'Distance', samples: 'Samples' },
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
  earn: {
    first: 'Answer right on the first try and the radar will show the whole stretch.',
    retry: `Answer right to keep digging. The radar will only show ${RADAR.short} rings.`
  },
  wrong: {
    title: 'Cab alarm!',
    chosen: 'You answered',
    text: 'The machine stopped. That answer is discarded and you lose the streak.',
    next: 'Try again'
  },
  right: {
    title: { full: 'Full radar!', short: 'Short radar' },
    got: {
      full: `You will see all ${STEPS} rings of the stretch before digging.`,
      short: `You will only see ${RADAR.short} rings ahead: move carefully.`
    },
    exit: 'This is the last stretch: finish at the exit.',
    next: 'Steer the machine'
  },
  status: {
    stretch: (current: number, total: number) => `Stretch ${current} of ${total}`,
    label: 'Work progress',
    built: (done: number, total: number) => `Stretches dug: ${done} of ${total}.`,
    from: 'Entrance',
    to: 'Exit'
  },
  steer: {
    title: 'Steer the machine',
    help: 'Dig ring by ring. Avoid hard rock and water, and collect the samples. There is no going back.',
    helpExit: 'Avoid hard rock and water, and finish the stretch at the exit. There is no going back.',
    start: 'Choose which way to dig the first ring.',
    startExit: 'Choose which way to dig: the stretch must end at the exit.',
    tip: `A stretch without hits is worth ${SCORE.clean} points and each sample, ${SCORE.sample}.`,
    ring: (current: number) => `Ring ${current} of ${STEPS}`,
    radar: { full: 'Full radar', short: 'Short radar' },
    group: 'Which way to dig',
    moves: { '-1': 'Up', '0': 'Ahead', '1': 'Down' },
    ways: { edge: 'limit', exit: 'no exit', end: 'done' },
    waysLong: {
      edge: 'there are no more levels that way',
      exit: 'you could no longer reach the exit from there',
      end: 'the stretch is over'
    },
    exit: 'exit',
    boring: 'Digging…',
    ahead: (list: string) => `Ahead: ${list}.`,
    level: (level: number) => `Level ${level}.`
  },
  ground: { soil: 'soil', rock: 'hard rock', water: 'water', sample: 'sample' },
  bored: {
    soil: 'Ring installed.',
    rock: 'Hard rock! The cutters wore down.',
    water: 'Water pocket! You had to pump it out.',
    sample: `Sample collected! +${SCORE.sample}`
  },
  dug: {
    clean: 'Clean stretch!',
    hit: 'Stretch dug',
    cleanText: 'You did not touch hard rock or water.',
    hits: (rock: number, water: number) =>
      [
        rock ? (rock === 1 ? '1 hit against hard rock' : `${rock} hits against hard rock`) : '',
        water ? (water === 1 ? '1 water pocket' : `${water} water pockets`) : ''
      ]
        .filter(Boolean)
        .join(' and ') + '.',
    samples: (count: number) =>
      count === 0 ? 'No samples.' : count === 1 ? 'You collected 1 sample.' : `You collected ${count} samples.`,
    next: 'Next question',
    out: 'Open the tunnel'
  },
  drive: {
    title: 'Light at the other side!',
    going: 'The first vehicles are driving through.',
    arrived: 'The vehicles reached the exit.',
    report: 'See the report'
  },
  facts: [
    'The cutterhead of a tunnel boring machine turns and breaks the ground in front of it.',
    'Behind the cutterhead, precast concrete segments are placed in rings to hold the tunnel.',
    'Before digging, engineers study the ground with boreholes and other surveys.',
    'Groundwater is a major challenge: it must be controlled so it does not flood the face.',
    'Very hard rock wears the cutters, which must be inspected and replaced.',
    'Excavated material leaves the tunnel on conveyor belts or in small wagons.',
    'Including its trailing equipment, a large machine can be more than 100 meters long.',
    'A tunnel boring machine pushes itself against the last ring of segments it installed.',
    'Surveyors check the position of the machine all the time so it does not drift.',
    'Tunnels shorten trips: they go through the mountain instead of climbing it.'
  ],
  scene: {
    intro: (current: number, total: number, level: number) =>
      `Cross section of the mountain, stretch ${current} of ${total}. The machine is on level ${level} of 5; level 1 is the highest.`,
    hidden: 'The radar is off.',
    column: (ring: number, list: string) => `Ring ${ring}: ${list}.`,
    empty: 'only soil',
    at: (what: string, level: number) => `${what} on level ${level}`,
    unseen: (ring: number) => `The radar does not reach from ring ${ring} on.`,
    exit: (level: number) => `The exit is on level ${level}.`,
    drive: 'The finished tunnel, with vehicles driving through.',
    entrance: 'ENTRANCE',
    way: 'EXIT',
    wrong: 'Alarm!',
    hit: { rock: 'Rock!', water: 'Water!', sample: `+${SCORE.sample}` },
    clean: 'Clean stretch!',
    dug: 'Stretch done',
    open: 'Tunnel open!'
  },
  summary: {
    kicker: 'Work report',
    ranks: {
      1: 'Flawless work!',
      2: 'Great digging',
      3: 'Tunnel in service',
      4: 'Keep practicing'
    },
    text: (length: number) => `Your tunnel goes through the mountain, ${length} m long.`,
    map: 'The path of your tunnel',
    mapText: (clean: number, total: number) => `Stretches without hits: ${clean} of ${total}.`,
    score: 'Score',
    firstTry: 'First try',
    clean: 'Clean stretches',
    samples: 'Samples',
    rock: 'Rock hits',
    water: 'Water pockets',
    review: 'Review the questions',
    again: 'Dig another tunnel'
  },
  init: {
    play: 'Play',
    rulesTitle: 'How to play',
    rules: [
      `Each right answer lets you dig a stretch of ${STEPS} rings through the mountain.`,
      'Steer the machine ring by ring: go up, straight or down one level. There is no going back.',
      `Avoid hard rock and water. A stretch without hits is worth ${SCORE.clean} points and each sample, ${SCORE.sample}.`,
      `If you answer on the first try, the radar shows the whole stretch; otherwise only ${RADAR.short} rings ahead.`,
      'On the last stretch you must reach the exit to open the tunnel.'
    ],
    start: 'Start digging!',
    back: 'Back'
  }
};

export const i18n = { es, en };
