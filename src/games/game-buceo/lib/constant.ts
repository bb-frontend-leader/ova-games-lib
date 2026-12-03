import { ALBUM, RESERVE, SCORE, STREAK, TANK } from './dive';

import type { Rank, Safety, Species, Water, Way } from '../types/types';

export const FX = {
  photo: ['#ffffff', '#8ff3e4', '#ffe27a', '#ff8a75'],
  bubble: ['#ffffff', '#cdf6ff', '#8fdcf0'],
  party: ['#ff6f59', '#ffd166', '#36d6c3', '#ffffff', '#6cc6ff']
};

const es = {
  title: 'Buceo en Providencia',
  hud: { score: 'Puntos', question: 'Pregunta', air: 'Aire', species: 'Especies' },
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
    first: `Acierte a la primera y bucee con el tanque lleno: ${TANK.full} bar.`,
    retry: `Acierte para volver al agua. El tanque tendrá ${TANK.short} bar.`
  },
  wrong: {
    title: '¡Mar picado!',
    chosen: 'Respondió',
    text: 'Todavía no se puede bucear. Esa respuesta queda descartada y pierde la racha.',
    next: 'Intentar de nuevo'
  },
  right: {
    title: { full: '¡Tanque lleno!', short: 'Tanque a medias' },
    got: {
      full: `Tiene ${TANK.full} bar de aire para esta inmersión.`,
      short: `Tiene ${TANK.short} bar de aire: calcule bien hasta dónde bajar.`
    },
    next: '¡Al agua!'
  },
  choose: {
    title: 'Su inmersión',
    help: 'Cuanto más hondo, más valen las fotos. Solo cuentan si vuelve al bote.',
    camera: (points: number) => `En la cámara hay ${points} puntos sin asegurar:`,
    tip: `Llegue arriba con ${RESERVE} bar o más y gane ${SCORE.reserve} puntos extra.`
  },
  desk: {
    group: 'Qué hacer',
    air: 'Aire',
    bar: (air: number) => `${air} bar`,
    toSurface: (cost: number) => `Subir gasta ${cost}`,
    reserve: `Reserva ${RESERVE}`,
    up: 'Subir al bote',
    down: (meters: number) => `Bajar a ${meters} m`,
    bottom: 'Bajar más',
    upCost: (air: number) => `llegaría con ${air} bar`,
    downCost: (low: number, high: number) => `gasta de ${low} a ${high} bar`,
    keep: { safe: `con reserva +${SCORE.reserve}`, low: 'sin reserva' },
    safety: (safety: Safety, risk: number) =>
      ({ safe: 'Seguro', doubt: 'Reserva en juego', low: 'Sin reserva', risk: `Riesgo ${risk} %` })[safety],
    ways: { top: 'ya está arriba', bottom: 'es lo más hondo', air: 'no alcanza el aire' } as Record<
      Exclude<Way, 'open'>,
      string
    >,
    start: 'Escoja: ¿hasta dónde quiere bajar?',
    sinking: 'Bajando…',
    rising: 'Subiendo…',
    stopping: 'Subiendo, con parada de seguridad…',
    sharing: 'Su pareja le comparte aire y suben juntos…',
    shared: 'con el aire de su pareja',
    photo: (name: string, points: number) => `¡Foto! ${name}, ${points} puntos si vuelve.`,
    water: {
      calm: 'Agua en calma: gastó poco aire.',
      normal: '',
      current: '¡Corriente! Gastó más aire.'
    } as Record<Water, string>,
    log: 'Bitácora',
    count: (count: number) => `${count} de ${ALBUM.length}`,
    unknown: 'por descubrir'
  },
  species: {
    sergeant: 'Pez sargento',
    star: 'Estrella de mar',
    turtle: 'Tortuga verde',
    conch: 'Caracol pala',
    parrot: 'Pez loro',
    angel: 'Pez ángel francés',
    ray: 'Raya águila',
    moray: 'Morena verde',
    shark: 'Tiburón nodriza',
    grouper: 'Mero'
  } as Record<Species, string>,
  about: {
    sergeant: 'El pez sargento luce franjas oscuras sobre un cuerpo amarillo y plateado.',
    star: 'Muchas estrellas de mar pueden regenerar un brazo perdido.',
    turtle: 'La tortuga verde respira aire: sube a la superficie para tomarlo.',
    conch: 'El caracol pala es un molusco muy valioso para las islas y su captura está regulada.',
    parrot: 'El pez loro raspa las algas de los corales y así ayuda a mantener sano el arrecife.',
    angel: 'El pez ángel francés es oscuro y tiene escamas con bordes amarillos.',
    ray: 'La raya águila mueve sus aletas como alas y tiene manchas claras sobre el lomo oscuro.',
    moray: 'La morena abre y cierra la boca para hacer pasar agua por sus branquias.',
    shark: 'El tiburón nodriza suele descansar en el fondo y se alimenta sobre todo de noche.',
    grouper: 'El mero puede cambiar de color para confundirse con el fondo.'
  } as Record<Species, string>,
  back: {
    safe: '¡Inmersión impecable!',
    low: 'A bordo, pero sin reserva',
    rescue: 'Subida de emergencia',
    safeText: (air: number) => `Llegó con ${air} bar en el tanque.`,
    lowText: (air: number) => `Llegó con ${air} bar: menos de los ${RESERVE} de reserva.`,
    rescueText:
      'Se quedó sin aire para volver y su pareja de buceo le ayudó. Las fotos de esta inmersión se perdieron.',
    photos: 'Fotos que quedan en la bitácora',
    none: 'Ninguna foto esta vez.',
    fresh: 'especie nueva',
    reserve: 'Reserva',
    next: 'Siguiente pregunta',
    out: 'Volver a la isla'
  },
  sail: {
    title: '¡Expedición completada!',
    going: 'El bote regresa a Providencia.',
    arrived: 'El bote llegó a la isla.',
    report: 'Ver la bitácora'
  },
  facts: [
    'En el buceo nunca se baja a solas: siempre se va en pareja.',
    'Antes de salir del agua, los buzos suelen hacer una parada de seguridad cerca de los 5 metros.',
    'A mayor profundidad, el aire del tanque se gasta más rápido.',
    'El coral es un animal: tocarlo puede hacerle daño.',
    'Providencia hace parte de la Reserva de Biosfera Seaflower, reconocida por la UNESCO.',
    'En el arrecife se mira y se fotografía: nada se lleva a casa.',
    'La barrera de coral de Providencia es una de las más grandes del Caribe.',
    'Mantener las aletas lejos del fondo evita levantar arena sobre el coral.',
    'El manómetro le muestra al buzo cuánto aire queda en el tanque.',
    'El pez león es una especie invasora en el mar Caribe.'
  ],
  scene: {
    boat: 'El buzo está en el bote.',
    at: (meters: number) => `El buzo está a ${meters} metros.`,
    intro: 'El mar de Providencia visto de lado, con cinco niveles: 5, 10, 15, 22 y 30 metros.',
    seen: (list: string) => `En esta inmersión vio: ${list}.`,
    sail: 'El bote navega hacia la isla de Providencia entre delfines.',
    depth: (meters: number) => `${meters} m`,
    wrong: '¡Mar picado!',
    ready: '¡Tanque listo!',
    stop: 'Parada de seguridad',
    up: 'Subiendo',
    rescue: '¡Aire compartido!',
    current: '¡Corriente!',
    back: { safe: '¡A bordo!', low: '¡A bordo!', rescue: 'A salvo' },
    done: '¡Expedición completada!'
  },
  summary: {
    kicker: 'Bitácora de buceo',
    ranks: {
      1: '¡Buceo ejemplar!',
      2: 'Gran expedición',
      3: 'Buen chapuzón',
      4: 'A seguir practicando'
    } as Record<Rank, string>,
    text: (species: number, meters: number) =>
      `Registró ${species} de ${ALBUM.length} especies y bajó hasta los ${meters} m.`,
    album: 'Sus especies',
    chart: 'Sus inmersiones',
    chartText: (safe: number, low: number, rescues: number) =>
      `Con reserva: ${safe}. Sin reserva: ${low}. Con rescate: ${rescues}.`,
    legend: { safe: 'con reserva', low: 'sin reserva', rescue: 'rescate' },
    score: 'Puntos',
    firstTry: 'A la primera',
    safe: 'Con reserva',
    deepest: 'Más hondo',
    photos: 'Fotos',
    rescues: 'Rescates',
    review: 'Repasar las preguntas',
    again: 'Bucear de nuevo'
  },
  init: {
    play: 'Jugar',
    rulesTitle: '¿Cómo se juega?',
    rules: [
      `Cada respuesta correcta le llena el tanque: ${TANK.full} bar a la primera y ${TANK.short} en otro intento.`,
      'Baje nivel por nivel y fotografíe especies. Cuanto más hondo, más puntos.',
      'Las fotos solo cuentan si vuelve al bote. Bajar gasta distinto cada vez y subir también gasta aire.',
      `Llegue arriba con ${RESERVE} bar o más para ganar ${SCORE.reserve} puntos extra.`,
      'Si se queda sin aire para volver, su pareja le ayuda, pero pierde las fotos de esa inmersión.'
    ],
    start: '¡A bucear!',
    back: 'Volver'
  }
};

const en: typeof es = {
  title: 'Diving in Providencia',
  hud: { score: 'Score', question: 'Question', air: 'Air', species: 'Species' },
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
    first: `Get it on the first try and dive with a full tank: ${TANK.full} bar.`,
    retry: `Answer correctly to get back in the water. The tank will hold ${TANK.short} bar.`
  },
  wrong: {
    title: 'Rough sea!',
    chosen: 'You answered',
    text: 'No diving yet. That answer is discarded and your streak is over.',
    next: 'Try again'
  },
  right: {
    title: { full: 'Full tank!', short: 'Partly filled tank' },
    got: {
      full: `You have ${TANK.full} bar of air for this dive.`,
      short: `You have ${TANK.short} bar of air: work out how deep you can go.`
    },
    next: 'Dive in!'
  },
  choose: {
    title: 'Your dive',
    help: 'The deeper you go, the more the photos are worth. They only count if you get back to the boat.',
    camera: (points: number) => `The camera holds ${points} points you have not secured yet:`,
    tip: `Reach the surface with ${RESERVE} bar or more and earn ${SCORE.reserve} extra points.`
  },
  desk: {
    group: 'What to do',
    air: 'Air',
    bar: (air: number) => `${air} bar`,
    toSurface: (cost: number) => `Going up uses ${cost}`,
    reserve: `Reserve ${RESERVE}`,
    up: 'Back to the boat',
    down: (meters: number) => `Down to ${meters} m`,
    bottom: 'Go deeper',
    upCost: (air: number) => `you would arrive with ${air} bar`,
    downCost: (low: number, high: number) => `uses ${low} to ${high} bar`,
    keep: { safe: `with reserve +${SCORE.reserve}`, low: 'no reserve' },
    safety: (safety: Safety, risk: number) =>
      ({ safe: 'Safe', doubt: 'Reserve at stake', low: 'No reserve', risk: `${risk}% risk` })[safety],
    ways: { top: 'already up', bottom: 'deepest level', air: 'not enough air' },
    start: 'Choose: how deep do you want to go?',
    sinking: 'Going down…',
    rising: 'Going up…',
    stopping: 'Going up, with a safety stop…',
    sharing: 'Your buddy shares air and you go up together…',
    shared: 'on your buddy’s air',
    photo: (name: string, points: number) => `Photo! ${name}, ${points} points if you make it back.`,
    water: {
      calm: 'Calm water: little air used.',
      normal: '',
      current: 'Current! You used more air.'
    },
    log: 'Logbook',
    count: (count: number) => `${count} of ${ALBUM.length}`,
    unknown: 'not found yet'
  },
  species: {
    sergeant: 'Sergeant major',
    star: 'Sea star',
    turtle: 'Green turtle',
    conch: 'Queen conch',
    parrot: 'Parrotfish',
    angel: 'French angelfish',
    ray: 'Eagle ray',
    moray: 'Green moray',
    shark: 'Nurse shark',
    grouper: 'Grouper'
  },
  about: {
    sergeant: 'The sergeant major has dark bars on a yellow and silver body.',
    star: 'Many sea stars can grow back a lost arm.',
    turtle: 'The green turtle breathes air: it comes up to the surface for it.',
    conch: 'The queen conch is a mollusc of great value to the islands and its harvest is regulated.',
    parrot: 'The parrotfish scrapes algae off corals, which helps keep the reef healthy.',
    angel: 'The French angelfish is dark, with yellow-edged scales.',
    ray: 'The eagle ray moves its fins like wings and has pale spots on its dark back.',
    moray: 'The moray opens and closes its mouth to push water through its gills.',
    shark: 'The nurse shark often rests on the bottom and feeds mostly at night.',
    grouper: 'The grouper can change colour to blend into the bottom.'
  },
  back: {
    safe: 'A flawless dive!',
    low: 'On board, with no reserve',
    rescue: 'Emergency ascent',
    safeText: (air: number) => `You arrived with ${air} bar in the tank.`,
    lowText: (air: number) => `You arrived with ${air} bar: less than the ${RESERVE} reserve.`,
    rescueText: 'You ran short of air to get back and your buddy helped you. The photos from this dive are lost.',
    photos: 'Photos saved to the logbook',
    none: 'No photos this time.',
    fresh: 'new species',
    reserve: 'Reserve',
    next: 'Next question',
    out: 'Back to the island'
  },
  sail: {
    title: 'Expedition complete!',
    going: 'The boat is heading back to Providencia.',
    arrived: 'The boat reached the island.',
    report: 'See the logbook'
  },
  facts: [
    'Divers never go down on their own: they always dive with a buddy.',
    'Before leaving the water, divers usually make a safety stop at about 5 metres.',
    'The deeper you are, the faster the air in the tank is used up.',
    'Coral is an animal: touching it can harm it.',
    'Providencia is part of the Seaflower Biosphere Reserve, recognised by UNESCO.',
    'On the reef you look and take pictures: nothing goes home with you.',
    'The Providencia barrier reef is one of the largest in the Caribbean.',
    'Keeping fins away from the bottom avoids kicking sand onto the coral.',
    'The pressure gauge shows divers how much air is left.',
    'The lionfish is an invasive species in the Caribbean Sea.'
  ],
  scene: {
    boat: 'The diver is on the boat.',
    at: (meters: number) => `The diver is at ${meters} metres.`,
    intro: 'The sea of Providencia seen from the side, with five levels: 5, 10, 15, 22 and 30 metres.',
    seen: (list: string) => `Seen on this dive: ${list}.`,
    sail: 'The boat sails to Providencia island among dolphins.',
    depth: (meters: number) => `${meters} m`,
    wrong: 'Rough sea!',
    ready: 'Tank ready!',
    stop: 'Safety stop',
    up: 'Going up',
    rescue: 'Sharing air!',
    current: 'Current!',
    back: { safe: 'On board!', low: 'On board!', rescue: 'Safe' },
    done: 'Expedition complete!'
  },
  summary: {
    kicker: 'Dive logbook',
    ranks: {
      1: 'An exemplary dive!',
      2: 'Great expedition',
      3: 'A good dip',
      4: 'Keep practising'
    },
    text: (species: number, meters: number) =>
      `You logged ${species} of ${ALBUM.length} species and went down to ${meters} m.`,
    album: 'Your species',
    chart: 'Your dives',
    chartText: (safe: number, low: number, rescues: number) =>
      `With reserve: ${safe}. Without: ${low}. Rescues: ${rescues}.`,
    legend: { safe: 'with reserve', low: 'no reserve', rescue: 'rescue' },
    score: 'Score',
    firstTry: 'First try',
    safe: 'With reserve',
    deepest: 'Deepest',
    photos: 'Photos',
    rescues: 'Rescues',
    review: 'Review the questions',
    again: 'Dive again'
  },
  init: {
    play: 'Play',
    rulesTitle: 'How to play',
    rules: [
      `Each correct answer fills your tank: ${TANK.full} bar on the first try and ${TANK.short} later.`,
      'Go down level by level and photograph species. The deeper, the more points.',
      'Photos only count if you get back to the boat. Each descent costs a different amount and going up uses air too.',
      `Surface with ${RESERVE} bar or more to earn ${SCORE.reserve} extra points.`,
      'If you run short of air to get back, your buddy helps you, but you lose the photos from that dive.'
    ],
    start: "Let's dive!",
    back: 'Back'
  }
};

export const i18n = { es, en };
