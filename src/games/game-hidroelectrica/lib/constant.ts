import { BAND, SCALE, SCORE, STREAK } from './dam';

import type { Mark, Rank } from '../types/types';

export const FX_COLORS = ['#ffd166', '#ffb000', '#6fd3f5', '#ffffff', '#7ee2a8', '#ff8a5c'];

/** Los barrios del pueblo, en el orden en que se encienden. Son nombres propios: no se traducen. */
export const DISTRICTS = ['La Loma', 'El Centro', 'San José', 'La Floresta', 'El Mirador', 'La Ribera'];

const es = {
  locale: 'es-CO',
  title: 'La hidroeléctrica',
  hud: { score: 'Puntos', question: 'Pregunta', district: 'Barrio', level: 'Embalse' },
  questionOf: (current: number, total: number) => `Pregunta ${current} de ${total}`,
  live: {
    question: (current: number, question: string) => `Pregunta ${current}: ${question}`,
    restart: 'Nueva partida.',
    gate: (water: number, open: boolean, flow: number) =>
      `Compuerta de ${water} ${open ? 'abierta' : 'cerrada'}. Sale ${flow}.`,
    preview: (level: number, state: string) => `Quedaría en ${level}: ${state}.`
  },
  answers: 'Respuestas',
  crossed: 'descartada',
  correct: '¡Correcto!',
  streak: (points: number) => `¡Racha de ${STREAK} aciertos! +${points}`,
  reward: { first: `Vale ${SCORE.first} puntos`, retry: `Vale ${SCORE.retry} puntos` },
  earn: 'Acierte y tome el mando de las compuertas.',
  wrong: {
    title: '¡Se vino un aguacero!',
    chosen: 'Respondió',
    rose: (level: number) =>
      `Esa respuesta queda descartada y pierde la racha. Mientras tanto llovió: el embalse subió a ${level}.`,
    still: (level: number) =>
      `Esa respuesta queda descartada y pierde la racha. Llovió, pero el vertedero dejó el embalse en ${level}.`,
    next: 'Intentar de nuevo'
  },
  right: {
    title: '¡Le toca operar la represa!',
    got: (district: string) => `Ya puede enviar energía a ${district}.`,
    next: 'Ir a las compuertas'
  },
  status: {
    district: 'Barrio en turno',
    sector: (current: number, total: number) => `Sector ${current} de ${total}`,
    band: `Franja segura: ${BAND.low} a ${BAND.high}`
  },
  gates: {
    title: (district: string) => `Encienda ${district}`,
    help: `Abra las compuertas para que salga al menos la energía que pide el barrio y el embalse quede en la franja verde, entre ${BAND.low} y ${BAND.high}. Justo en ${BAND.ideal} gana puntos extra.`,
    conditions: (rain: number, demand: number) => `Llega lluvia por ${rain} y el barrio pide ${demand} de energía.`,
    level: (level: number) => `El embalse está en ${level}.`,
    again: 'Las compuertas siguen como las dejó. Cámbielas y vuelva a soltar el agua.',
    rain: 'Lluvia que llega',
    demand: 'El barrio pide',
    energy: 'de energía',
    band: 'Debe quedar',
    range: `entre ${BAND.low} y ${BAND.high}`,
    equation: 'Cuenta del embalse',
    now: 'Hay',
    plus: 'Lluvia',
    minus: 'Sale',
    result: 'Queda',
    unknown: 'por calcular',
    group: 'Compuertas',
    gate: (water: number) => `Compuerta de ${water}`,
    open: 'Abierta',
    closed: 'Cerrada',
    release: 'Soltar el agua',
    needOne: 'Abra al menos una compuerta.',
    ready: (flow: number) => `Sale ${flow}. Energía para el barrio: ${flow}.`,
    hint: 'Pedir pista',
    hintOn: 'Pista activa: la línea punteada muestra cómo quedaría el embalse.',
    short: 'falta energía'
  },
  marks: {
    ok: 'en la franja',
    high: 'muy lleno',
    spill: 'se rebosa',
    low: 'muy bajo'
  } as Record<Mark, string>,
  flowing: 'Soltando el agua…',
  failed: {
    title: {
      high: 'El embalse quedó muy lleno',
      spill: '¡El embalse se rebosó!',
      low: 'El embalse quedó muy bajo',
      ok: 'Faltó energía'
    } as Record<Mark, string>,
    high: (level: number) => `Quedó en ${level} y el máximo seguro es ${BAND.high}.`,
    spill: () => `El agua pasó la marca ${SCALE} y salió por encima de la represa.`,
    low: (level: number) => `Quedó en ${level} y el mínimo para las turbinas es ${BAND.low}.`,
    lack: (flow: number, demand: number) => `El barrio pedía ${demand} de energía y solo salió ${flow}.`,
    also: 'Además,',
    back: 'Se repite la maniobra con la misma lluvia: el embalse vuelve a como estaba.',
    canHint: 'Si quiere, ahora puede pedir una pista.',
    next: 'Corregir la maniobra'
  },
  lit: {
    sector: (district: string) => `¡Hay luz en ${district}!`,
    whole: (district: string) => `¡${district} quedó encendido!`,
    first: 'La maniobra salió a la primera.',
    later: (tries: number) => `La maniobra salió en el intento ${tries}.`,
    hinted: 'Lo logró con ayuda de la pista.',
    exact: (bonus: number) => `¡Nivel exacto en ${BAND.ideal}! +${bonus}`,
    level: (level: number) => `El embalse quedó en ${level}.`,
    next: 'Siguiente pregunta',
    report: 'Ver el informe'
  },
  facts: [
    'Una hidroeléctrica aprovecha la fuerza del agua que cae para producir electricidad.',
    'El agua baja desde el embalse hasta las turbinas por una tubería de presión.',
    'La turbina gira con el agua y mueve un generador, que produce la electricidad.',
    'Cuanto más alta es la caída y más agua pasa, más potencia se puede generar.',
    'El vertedero deja salir el agua que sobra cuando el embalse está muy lleno.',
    'En Colombia, la mayor parte de la electricidad se genera con agua.',
    'Cuando llueve poco, como en el fenómeno de El Niño, los embalses bajan y hay que cuidar la energía.',
    'Los transformadores suben el voltaje para llevar la energía lejos con menos pérdidas.',
    'La energía del agua es renovable: las lluvias vuelven a llenar los ríos.',
    'Operar un embalse es buscar el equilibrio: guardar agua sin que se rebose.'
  ],
  scene: {
    level: (level: number) =>
      `Represa vista de lado. El embalse está en ${level} de ${SCALE}; la franja segura va de ${BAND.low} a ${BAND.high}.`,
    rain: (rain: number) => `Se acerca una lluvia que lo sube ${rain}.`,
    gates: (list: string) => (list ? `Compuertas abiertas: ${list}.` : 'Las compuertas están cerradas.'),
    town: (lit: number, total: number) => `Barrios encendidos: ${lit} de ${total}.`,
    turn: (district: string) => `Sigue ${district}.`,
    wrong: '¡Aguacero!',
    lit: '¡Hay luz!',
    spill: '¡Rebose!',
    high: '¡Muy lleno!',
    low: '¡Muy bajo!',
    lack: 'Falta energía'
  },
  summary: {
    kicker: 'Informe de operación',
    ranks: {
      1: '¡Operación impecable!',
      2: 'Gran manejo del embalse',
      3: 'Buen turno',
      4: 'A seguir practicando'
    } as Record<Rank, string>,
    text: (districts: number) =>
      districts === 1 ? 'Dejó el barrio con luz.' : `Dejó con luz los ${districts} barrios del pueblo.`,
    chart: 'El nivel del embalse durante el turno',
    chartText: (list: string) => `Nivel tras cada maniobra: ${list}.`,
    chartAxis: 'Maniobras',
    score: 'Puntos',
    firstTry: 'A la primera',
    clean: 'Maniobras sin fallos',
    exact: 'Niveles exactos',
    releases: 'Veces que soltó agua',
    hints: 'Pistas usadas',
    review: 'Repasar las preguntas',
    again: 'Operar otra vez'
  },
  init: {
    play: 'Jugar',
    rulesTitle: '¿Cómo se juega?',
    rules: [
      'Cada respuesta correcta le da el mando de las compuertas para encender el pueblo.',
      'Cada compuerta saca 1, 2 o 3 de agua. Esa agua es la energía que recibe el barrio.',
      `Sume la lluvia, reste lo que sale y deje el embalse entre ${BAND.low} y ${BAND.high}, sin quitarle al barrio la energía que pide.`,
      'Si falla una pregunta, esa respuesta se descarta y llueve: el embalse sube.',
      `Si la maniobra sale a la primera gana ${SCORE.release[0]} puntos, y ${SCORE.exact} más si queda justo en ${BAND.ideal}. Tras dos intentos puede pedir una pista.`
    ],
    start: '¡A operar!',
    back: 'Volver'
  }
};

const en: typeof es = {
  locale: 'en-US',
  title: 'The hydroelectric plant',
  hud: { score: 'Score', question: 'Question', district: 'District', level: 'Reservoir' },
  questionOf: (current: number, total: number) => `Question ${current} of ${total}`,
  live: {
    question: (current: number, question: string) => `Question ${current}: ${question}`,
    restart: 'New game.',
    gate: (water: number, open: boolean, flow: number) =>
      `Gate ${water} ${open ? 'open' : 'closed'}. Water out: ${flow}.`,
    preview: (level: number, state: string) => `It would end at ${level}: ${state}.`
  },
  answers: 'Answers',
  crossed: 'discarded',
  correct: 'Correct!',
  streak: (points: number) => `${STREAK} in a row! +${points}`,
  reward: { first: `Worth ${SCORE.first} points`, retry: `Worth ${SCORE.retry} points` },
  earn: 'Answer right and take control of the gates.',
  wrong: {
    title: 'A downpour!',
    chosen: 'You answered',
    rose: (level: number) =>
      `That answer is discarded and you lose the streak. Meanwhile it rained: the reservoir rose to ${level}.`,
    still: (level: number) =>
      `That answer is discarded and you lose the streak. It rained, but the spillway kept the reservoir at ${level}.`,
    next: 'Try again'
  },
  right: {
    title: 'Your turn to run the dam!',
    got: (district: string) => `You can now send power to ${district}.`,
    next: 'Go to the gates'
  },
  status: {
    district: 'Next district',
    sector: (current: number, total: number) => `Block ${current} of ${total}`,
    band: `Safe band: ${BAND.low} to ${BAND.high}`
  },
  gates: {
    title: (district: string) => `Light up ${district}`,
    help: `Open the gates so that at least the energy the district needs goes through and the reservoir ends in the green band, between ${BAND.low} and ${BAND.high}. Ending at ${BAND.ideal} earns extra points.`,
    conditions: (rain: number, demand: number) => `Rain will add ${rain} and the district needs ${demand} of energy.`,
    level: (level: number) => `The reservoir is at ${level}.`,
    again: 'The gates are as you left them. Change them and release the water again.',
    rain: 'Incoming rain',
    demand: 'District needs',
    energy: 'of energy',
    band: 'Must end',
    range: `between ${BAND.low} and ${BAND.high}`,
    equation: 'Reservoir sum',
    now: 'Now',
    plus: 'Rain',
    minus: 'Out',
    result: 'Ends',
    unknown: 'work it out',
    group: 'Gates',
    gate: (water: number) => `Gate ${water}`,
    open: 'Open',
    closed: 'Closed',
    release: 'Release the water',
    needOne: 'Open at least one gate.',
    ready: (flow: number) => `Water out: ${flow}. Energy for the district: ${flow}.`,
    hint: 'Get a hint',
    hintOn: 'Hint on: the dotted line shows where the reservoir would end.',
    short: 'not enough energy'
  },
  marks: {
    ok: 'inside the band',
    high: 'too full',
    spill: 'it overflows',
    low: 'too low'
  },
  flowing: 'Releasing the water…',
  failed: {
    title: {
      high: 'The reservoir ended too full',
      spill: 'The reservoir overflowed!',
      low: 'The reservoir ended too low',
      ok: 'Not enough energy'
    },
    high: (level: number) => `It ended at ${level} and the safe maximum is ${BAND.high}.`,
    spill: () => `The water passed mark ${SCALE} and went over the dam.`,
    low: (level: number) => `It ended at ${level} and the turbines need at least ${BAND.low}.`,
    lack: (flow: number, demand: number) => `The district needed ${demand} of energy and only ${flow} went through.`,
    also: 'Also,',
    back: 'The move is repeated with the same rain: the reservoir goes back to how it was.',
    canHint: 'You can now ask for a hint.',
    next: 'Fix the move'
  },
  lit: {
    sector: (district: string) => `There is light in ${district}!`,
    whole: (district: string) => `${district} is fully lit!`,
    first: 'The move worked on the first try.',
    later: (tries: number) => `The move worked on try ${tries}.`,
    hinted: 'You made it with the help of the hint.',
    exact: (bonus: number) => `Exactly at ${BAND.ideal}! +${bonus}`,
    level: (level: number) => `The reservoir ended at ${level}.`,
    next: 'Next question',
    report: 'See the report'
  },
  facts: [
    'A hydroelectric plant uses the force of falling water to make electricity.',
    'Water goes down from the reservoir to the turbines through a pressure pipe.',
    'The water spins the turbine, which drives a generator that makes electricity.',
    'The higher the drop and the more water flows, the more power can be made.',
    'The spillway lets extra water out when the reservoir is too full.',
    'In Colombia, most electricity is generated with water.',
    'When it rains little, as during El Niño, reservoirs drop and energy must be saved.',
    'Transformers raise the voltage to carry energy far away with fewer losses.',
    'Water energy is renewable: rain fills the rivers again.',
    'Running a reservoir means finding a balance: storing water without overflowing.'
  ],
  scene: {
    level: (level: number) =>
      `Side view of the dam. The reservoir is at ${level} of ${SCALE}; the safe band goes from ${BAND.low} to ${BAND.high}.`,
    rain: (rain: number) => `Rain is coming that will raise it by ${rain}.`,
    gates: (list: string) => (list ? `Open gates: ${list}.` : 'The gates are closed.'),
    town: (lit: number, total: number) => `Districts lit: ${lit} of ${total}.`,
    turn: (district: string) => `Next is ${district}.`,
    wrong: 'Downpour!',
    lit: 'Lights on!',
    spill: 'Overflow!',
    high: 'Too full!',
    low: 'Too low!',
    lack: 'More power'
  },
  summary: {
    kicker: 'Operation report',
    ranks: {
      1: 'Flawless operation!',
      2: 'Great reservoir control',
      3: 'Good shift',
      4: 'Keep practising'
    },
    text: (districts: number) =>
      districts === 1 ? 'You lit up the district.' : `You lit up all ${districts} districts of the town.`,
    chart: 'Reservoir level during your shift',
    chartText: (list: string) => `Level after each move: ${list}.`,
    chartAxis: 'Moves',
    score: 'Score',
    firstTry: 'First try',
    clean: 'Moves without mistakes',
    exact: 'Exact levels',
    releases: 'Water releases',
    hints: 'Hints used',
    review: 'Review the questions',
    again: 'Run it again'
  },
  init: {
    play: 'Play',
    rulesTitle: 'How to play',
    rules: [
      'Each right answer gives you control of the gates to light up the town.',
      'Each gate lets out 1, 2 or 3 of water. That water is the energy the district receives.',
      `Add the rain, subtract what goes out and keep the reservoir between ${BAND.low} and ${BAND.high}, without giving the district less energy than it needs.`,
      'If you miss a question, that answer is discarded and it rains: the reservoir rises.',
      `A first-try move earns ${SCORE.release[0]} points, plus ${SCORE.exact} if it ends exactly at ${BAND.ideal}. After two tries you can ask for a hint.`
    ],
    start: 'Start operating!',
    back: 'Back'
  }
};

export const i18n = { es, en };
