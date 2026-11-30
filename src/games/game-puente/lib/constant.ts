import type { Effort, Material, Rank, SlotKind, VehicleId } from '../types/types';

export const FX_COLORS = ['#ffc233', '#ff7a2f', '#ffffff', '#8fe3ff', '#8ee08a'];

type Side = 'left' | 'middle' | 'right';

export const i18n = {
  es: {
    title: 'El puente',
    locale: 'es-CO',
    hud: { score: 'Puntos', question: 'Pregunta', pieces: 'Vigas', capacity: 'Aguanta' },
    materials: { steel: 'acero', wood: 'madera' } satisfies Record<Material, string>,
    beam: { steel: 'Viga de acero', wood: 'Viga de madera' } satisfies Record<Material, string>,
    efforts: { 1: 'bajo', 2: 'medio', 3: 'alto' } satisfies Record<Effort, string>,
    effort: (level: string) => `esfuerzo ${level}`,
    slots: {
      rise: (n: number) => `diagonal ${n}`,
      fall: (n: number) => `diagonal ${n}`,
      top: (n: number) => `viga de arriba ${n}`
    } satisfies Record<SlotKind, (n: number) => string>,
    sides: { left: 'a la izquierda', middle: 'al centro', right: 'a la derecha' } satisfies Record<Side, string>,
    vehicles: {
      moto: { name: 'Moto', the: 'la moto' },
      carro: { name: 'Carro', the: 'el carro' },
      chiva: { name: 'Chiva', the: 'la chiva' },
      volqueta: { name: 'Vol­queta', the: 'la volqueta' },
      mula: { name: 'Tracto­mula', the: 'la tractomula' }
    } satisfies Record<VehicleId, { name: string; the: string }>,
    facts: [
      'Un triángulo no cambia de forma sin que cambie el largo de sus lados: por eso las cerchas se arman con triángulos.',
      'En una cercha, unas barras se aprietan (compresión) y otras se estiran (tracción).',
      'En un puente de cercha apoyado en sus extremos, la parte de arriba se comprime y la de abajo se estira.',
      'Las vigas de arriba cargan más hacia el centro del puente; las diagonales, cerca de los apoyos.',
      'Un puente es tan resistente como su punto más débil: se revisa pieza por pieza.',
      'Con piezas del mismo tamaño, el acero resiste mucho más que la madera.',
      'Los apoyos reciben el peso del puente y de lo que pasa por él, y lo llevan al terreno.',
      'Antes de abrir un puente al público se le hace una prueba de carga con vehículos pesados.',
      'El Puente de Occidente, en Santa Fe de Antioquia, es un puente colgante sobre el río Cauca hecho a finales del siglo XIX.'
    ],
    questionOf: (at: number, total: number) => `Pregunta ${at} de ${total}`,
    answers: 'Respuestas',
    crossed: 'descartada',
    earn: {
      steel: 'Responda bien para ganar una viga de acero.',
      wood: 'Responda bien para ganar una viga. Ahora será de madera.'
    } satisfies Record<Material, string>,
    correct: '¡Correcto!',
    wrong: {
      banner: '¡Al río!',
      title: '¡La viga cayó al río!',
      chosen: 'Respondió',
      back: 'Esa respuesta queda descartada. Pierde la racha y la viga de esta pregunta será de madera.',
      next: 'Pedir otra viga'
    },
    place: {
      title: { steel: '¿Dónde pone la viga de acero?', wood: '¿Dónde pone la viga de madera?' } satisfies Record<
        Material,
        string
      >,
      help: {
        steel: 'Toque un hueco del puente. El acero aguanta en cualquier sitio: aprovéchelo donde haya más esfuerzo.',
        wood: 'Toque un hueco del puente. La madera es débil donde hay mucho esfuerzo: mire las barritas.'
      } satisfies Record<Material, string>,
      upgrade: 'Ya no quedan huecos: toque una viga de madera para cambiarla por esta de acero.',
      group: 'Huecos del puente',
      slot: (name: string, side: string, effort: string) => `Poner en la ${name}, ${side}: ${effort}`,
      swap: (name: string, side: string, effort: string) => `Cambiar la madera de la ${name}, ${side}: ${effort}`,
      announce: (material: string) => `La grúa tiene una viga de ${material}. Elija un hueco con Tab y Enter.`
    },
    result: {
      good: '¡Bien puesta!',
      fine: 'Viga puesta',
      weak: 'Quedó un punto débil',
      spare: 'Viga de repuesto',
      done: (beam: string, name: string, effort: string) => `${beam} en la ${name}, con ${effort}.`,
      holds: (vehicle: string) => `Ahí la madera solo aguanta hasta ${vehicle}.`,
      stored: 'El puente ya no necesita esta viga: queda guardada y suma puntos.',
      reinforced: (name: string) =>
        `¡Tres seguidas a la primera! La cuadrilla cambió por acero la madera de la ${name}.`,
      crew: (points: number) => `¡Tres seguidas a la primera! No había madera que reforzar: +${points} puntos.`,
      capacity: (tons: string) => `El puente aguanta ${tons} t.`
    },
    next: 'Siguiente pregunta',
    toTest: 'Hacer la prueba de carga',
    mat: {
      title: 'La madera aguanta según el sitio',
      upTo: (vehicle: string) => `hasta ${vehicle}`,
      steel: 'El acero aguanta todos los vehículos en cualquier sitio.',
      hand: 'En la grúa',
      stresses: { push: 'Se aprieta', pull: 'Se estira' }
    },
    test: {
      title: 'Prueba de carga',
      help: 'Envíe los vehículos de menor a mayor peso y mire cómo trabajan las barras.',
      announce: 'Empieza la prueba de carga. Envíe los vehículos de menor a mayor peso.',
      group: 'Vehículos de la prueba',
      send: (vehicle: string) => `Enviar ${vehicle}`,
      driving: (vehicle: string) => `Va cruzando ${vehicle}…`,
      weight: (tons: string) => `${tons} t`,
      status: { passed: 'cruzó', failed: 'no pudo', next: 'sigue', waiting: 'espera' },
      crossed: (vehicle: string, points: number) => `¡Cruzó ${vehicle}! +${points} puntos.`,
      approved: '¡Puente aprobado!',
      approvedText: (points: number) => `Cruzaron todos los vehículos. Premio de la obra: +${points} puntos.`,
      stopped: (vehicle: string) => `No pasó ${vehicle}`,
      broke: (names: string, tons: string) =>
        `Cedió la madera de la ${names}. El puente aguanta ${tons} t: ahí termina la prueba.`,
      and: ' y la ',
      next: 'Ver el informe'
    },
    live: {
      question: (at: number, text: string) => `Pregunta ${at}: ${text}`,
      restart: 'La obra empieza de nuevo.'
    },
    summary: {
      kicker: 'Informe de obra',
      ranks: {
        1: '¡Ingeniería de primera!',
        2: 'Puente confiable',
        3: 'Obra por reforzar',
        4: 'Hay que volver al plano'
      } satisfies Record<Rank, string>,
      text: (total: number) => `Respondió las ${total} preguntas y entregó el puente.`,
      score: 'Puntos',
      firstTry: 'A la primera',
      vehicles: 'Vehículos',
      capacity: 'Resistencia',
      steel: 'Vigas de acero',
      wood: 'Vigas de madera',
      attempts: 'Intentos',
      bridge: (steel: number, wood: number) => `Puente terminado con ${steel} vigas de acero y ${wood} de madera.`,
      review: 'Repasar las preguntas',
      again: 'Construir otro puente'
    },
    init: {
      play: 'Jugar',
      back: 'Atrás',
      start: '¡A construir!',
      rulesTitle: 'Cómo se juega',
      rules: [
        'Cada respuesta correcta le entrega una viga: de acero si acierta a la primera y de madera si necesitó reintentar.',
        'Toque un hueco del puente para instalarla. Las barritas muestran el esfuerzo de ese sitio: una, dos o tres.',
        'El acero aguanta en cualquier sitio. La madera es débil donde hay mucho esfuerzo.',
        'El puente es tan fuerte como su viga más débil.',
        'Tres respuestas seguidas a la primera traen a la cuadrilla, que cambia por acero la madera peor ubicada.',
        'Si la respuesta es incorrecta, la viga cae al río y esa opción se descarta.',
        'Al final, la prueba de carga: moto, carro, chiva, volqueta y tractomula.',
        'Con teclado: números o letras para responder; Tab y Enter para elegir el hueco.'
      ]
    }
  },
  en: {
    title: 'The bridge',
    locale: 'en-US',
    hud: { score: 'Score', question: 'Question', pieces: 'Beams', capacity: 'Holds' },
    materials: { steel: 'steel', wood: 'wood' },
    beam: { steel: 'Steel beam', wood: 'Wooden beam' },
    efforts: { 1: 'low', 2: 'medium', 3: 'high' },
    effort: (level: string) => `${level} stress`,
    slots: {
      rise: (n: number) => `diagonal ${n}`,
      fall: (n: number) => `diagonal ${n}`,
      top: (n: number) => `top beam ${n}`
    },
    sides: { left: 'on the left', middle: 'in the middle', right: 'on the right' },
    vehicles: {
      moto: { name: 'Motor­bike', the: 'the motorbike' },
      carro: { name: 'Car', the: 'the car' },
      chiva: { name: 'Chiva bus', the: 'the chiva bus' },
      volqueta: { name: 'Dump truck', the: 'the dump truck' },
      mula: { name: 'Trailer truck', the: 'the trailer truck' }
    },
    facts: [
      'A triangle cannot change shape unless the length of its sides changes: that is why trusses are made of triangles.',
      'In a truss, some members are squeezed (compression) and others are stretched (tension).',
      'In a truss bridge resting on its ends, the top is in compression and the bottom is in tension.',
      'Top beams carry more towards the middle of the bridge; diagonals carry more near the supports.',
      'A bridge is only as strong as its weakest point: it is checked piece by piece.',
      'For pieces of the same size, steel is much stronger than wood.',
      'The supports take the weight of the bridge and of whatever crosses it down to the ground.',
      'Before a bridge opens to the public, it is load tested with heavy vehicles.',
      'The Puente de Occidente, in Santa Fe de Antioquia, is a suspension bridge over the Cauca river built in the late 19th century.'
    ],
    questionOf: (at: number, total: number) => `Question ${at} of ${total}`,
    answers: 'Answers',
    crossed: 'ruled out',
    earn: {
      steel: 'Answer correctly to win a steel beam.',
      wood: 'Answer correctly to win a beam. It will be wooden now.'
    },
    correct: 'Correct!',
    wrong: {
      banner: 'Splash!',
      title: 'The beam fell into the river!',
      chosen: 'You answered',
      back: 'That answer is ruled out. You lose your streak and this question’s beam will be wooden.',
      next: 'Order another beam'
    },
    place: {
      title: { steel: 'Where does the steel beam go?', wood: 'Where does the wooden beam go?' },
      help: {
        steel: 'Tap a gap in the bridge. Steel holds anywhere: use it where the stress is highest.',
        wood: 'Tap a gap in the bridge. Wood is weak where stress is high: check the bars.'
      },
      upgrade: 'No gaps left: tap a wooden beam to replace it with this steel one.',
      group: 'Bridge gaps',
      slot: (name: string, side: string, effort: string) => `Place in ${name}, ${side}: ${effort}`,
      swap: (name: string, side: string, effort: string) => `Replace the wood in ${name}, ${side}: ${effort}`,
      announce: (material: string) => `The crane holds a ${material} beam. Choose a gap with Tab and Enter.`
    },
    result: {
      good: 'Well placed!',
      fine: 'Beam placed',
      weak: 'That left a weak spot',
      spare: 'Spare beam',
      done: (beam: string, name: string, effort: string) => `${beam} in ${name}, with ${effort}.`,
      holds: (vehicle: string) => `There, wood only holds up to ${vehicle}.`,
      stored: 'The bridge does not need this beam: it is stored and scores points.',
      reinforced: (name: string) => `Three first tries in a row! The crew replaced the wood in ${name} with steel.`,
      crew: (points: number) => `Three first tries in a row! No wood to reinforce: +${points} points.`,
      capacity: (tons: string) => `The bridge holds ${tons} t.`
    },
    next: 'Next question',
    toTest: 'Run the load test',
    mat: {
      title: 'What wood holds, by position',
      upTo: (vehicle: string) => `up to ${vehicle}`,
      steel: 'Steel holds every vehicle in any position.',
      hand: 'On the crane',
      stresses: { push: 'Squeezed', pull: 'Stretched' }
    },
    test: {
      title: 'Load test',
      help: 'Send the vehicles from lightest to heaviest and watch the members work.',
      announce: 'The load test begins. Send the vehicles from lightest to heaviest.',
      group: 'Test vehicles',
      send: (vehicle: string) => `Send ${vehicle}`,
      driving: (vehicle: string) => `Crossing: ${vehicle}…`,
      weight: (tons: string) => `${tons} t`,
      status: { passed: 'crossed', failed: 'failed', next: 'next', waiting: 'waiting' },
      crossed: (vehicle: string, points: number) => `${vehicle} made it across! +${points} points.`,
      approved: 'Bridge approved!',
      approvedText: (points: number) => `Every vehicle crossed. Construction award: +${points} points.`,
      stopped: (vehicle: string) => `${vehicle} could not cross`,
      broke: (names: string, tons: string) =>
        `The wood in ${names} gave way. The bridge holds ${tons} t: the test ends here.`,
      and: ' and ',
      next: 'See the report'
    },
    live: {
      question: (at: number, text: string) => `Question ${at}: ${text}`,
      restart: 'Construction starts over.'
    },
    summary: {
      kicker: 'Site report',
      ranks: {
        1: 'First-class engineering!',
        2: 'A reliable bridge',
        3: 'Needs reinforcing',
        4: 'Back to the drawing board'
      },
      text: (total: number) => `You answered all ${total} questions and delivered the bridge.`,
      score: 'Score',
      firstTry: 'First try',
      vehicles: 'Vehicles',
      capacity: 'Strength',
      steel: 'Steel beams',
      wood: 'Wooden beams',
      attempts: 'Attempts',
      bridge: (steel: number, wood: number) => `Finished bridge with ${steel} steel and ${wood} wooden beams.`,
      review: 'Review the questions',
      again: 'Build another bridge'
    },
    init: {
      play: 'Play',
      back: 'Back',
      start: 'Start building!',
      rulesTitle: 'How to play',
      rules: [
        'Each correct answer gives you a beam: steel if you get it first try, wood if you needed another go.',
        'Tap a gap in the bridge to install it. The bars show the stress at that spot: one, two or three.',
        'Steel holds anywhere. Wood is weak where stress is high.',
        'The bridge is only as strong as its weakest beam.',
        'Three first-try answers in a row bring the crew, who replace the worst placed wood with steel.',
        'If your answer is wrong, the beam falls into the river and that option is ruled out.',
        'At the end comes the load test: motorbike, car, chiva bus, dump truck and trailer truck.',
        'With a keyboard: numbers or letters to answer; Tab and Enter to choose the gap.'
      ]
    }
  }
};
