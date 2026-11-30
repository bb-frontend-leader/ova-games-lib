/** Colores de las chispas y el confeti. */
export const FX_COLORS = ['#ffffff', '#ffd23c', '#ff6b4a', '#45d6c5', '#b9a4ff'];

export const i18n = {
  es: {
    title: 'El cohete',
    locale: 'es-CO',
    tons: (value: string) => `${value} t`,
    hud: { score: 'Puntos', question: 'Pregunta', thrust: 'Empuje', fuel: 'Combustible' },
    kinds: { engine: 'Motor', tank: 'Tanque' },
    qualities: { fine: 'Pieza nueva', retry: 'Pieza reparada' },
    answers: 'Respuestas',
    crossed: 'descartada',
    questionOf: (n: number, total: number) => `Pregunta ${n} de ${total}`,
    earn: {
      fine: 'Esta respuesta vale una pieza nueva.',
      retry: 'Ya hubo un intento: ahora la pieza será reparada, que rinde menos y pesa más.'
    },
    correct: '¡Correcto!',
    next: 'Siguiente pregunta',
    toFuel: 'Cargar combustible',
    wrong: {
      banner: '¡Pieza rechazada!',
      title: '¡La pieza no pasó la revisión!',
      chosen: 'Respondió',
      back: 'Esa respuesta queda descartada. Pierde la racha y la pieza de esta pregunta será reparada.',
      next: 'Pedir otra pieza'
    },
    fit: {
      title: '¿Qué le agrega al cohete?',
      help: 'Elija debajo del dibujo. Los motores empujan y los tanques guardan combustible: el cohete necesita los dos.',
      group: 'Elija la pieza',
      engine: (thrust: string, weight: string) => `+${thrust} t de empuje · pesa ${weight} t`,
      tank: (capacity: string, weight: string) => `+${capacity} t de combustible · pesa ${weight} t`,
      announce: (quality: string) => `${quality}: elija si es un motor o un tanque`
    },
    result: {
      engine: '¡Motor instalado!',
      tank: '¡Tanque instalado!',
      numbers: (thrust: string, capacity: string) =>
        `Los motores empujan ${thrust} t y en los tanques caben ${capacity} t.`,
      booster: '¡Tres seguidas a la primera! Le regalan dos propulsores laterales.',
      bonus: (points: number) => `¡Otra racha de tres! +${points} puntos.`
    },
    gauge: {
      full: 'Con los tanques llenos',
      now: 'Con esta carga',
      sum: (thrust: string, weight: string) => `Empuje ${thrust} t ÷ peso ${weight} t`,
      times: (ratio: string) => `${ratio} veces`,
      balance: {
        short: 'Faltan motores: no podrá llenar los tanques',
        even: 'Bien equilibrado',
        spare: 'Sobra empuje: cabe más combustible'
      },
      zones: {
        none: 'No despega: pesa más de lo que empuja',
        lazy: 'Sube con pereza: gasta combustible casi sin avanzar',
        ideal: 'Despega con fuerza'
      },
      empty: 'Todavía no ha cargado combustible',
      scale: { none: 'No despega', ideal: '1,3 o más' }
    },
    fuel: {
      title: 'Cargue el combustible',
      help: 'Más combustible lleva más lejos, pero pesa. Cargue todo el que pueda con un empuje de al menos 1,3 veces el peso.',
      label: 'Combustible (toneladas)',
      amount: (fuel: string, capacity: string) => `${fuel} de ${capacity} t`,
      title2: 'Combustible',
      less: 'quitar',
      more: 'agregar',
      launch: '¡Lanzar!',
      empty: 'Cargue combustible',
      launching: 'Despegando…',
      attempts: (left: number) => (left === 1 ? 'Le queda 1 lanzamiento.' : `Le quedan ${left} lanzamientos.`),
      announce: 'Todas las piezas están puestas. Cargue el combustible.',
      grounded: '¡No se levantó!',
      groundedText: (weight: string, thrust: string) =>
        `El cohete pesa ${weight} t y los motores solo empujan ${thrust} t. Quite combustible. No perdió el lanzamiento.`,
      go: '¡Despegue!'
    },
    destinations: [
      { name: 'La plataforma', short: 'Plataforma', at: '0 km', to: 'Apenas se levantó' },
      { name: 'Las nubes', short: 'Nubes', at: '10 km', to: '¡Llegó a las nubes!' },
      { name: 'El espacio', short: 'Espacio', at: '100 km', to: '¡Llegó al espacio!' },
      { name: 'La Estación Espacial', short: 'Estación', at: '400 km', to: '¡Llegó a la Estación Espacial!' },
      { name: 'Los satélites GPS', short: 'GPS', at: '20.200 km', to: '¡Llegó hasta los satélites GPS!' },
      { name: 'La Luna', short: 'Luna', at: '384.400 km', to: '¡Llegó a la Luna!' }
    ],
    altitude: 'Destinos',
    reached: 'alcanzado',
    landed: {
      points: (n: number) => `+${n} puntos`,
      lazy: 'Subió con pereza: con menos combustible el empuje llega a 1,3 veces el peso.',
      further: 'Con otra carga, este mismo cohete puede llegar más lejos.',
      max: 'Este cohete ya dio todo lo que podía.',
      moon: 'Misión completa: no se puede ir más lejos.',
      again: 'Ajustar la carga',
      report: 'Ver el informe'
    },
    facts: [
      'Un cohete avanza porque lanza gases hacia abajo: es la tercera ley de Newton.',
      'Al despegar, la mayor parte del peso de un cohete grande es combustible.',
      'Para despegar, los motores deben empujar más de lo que pesa el cohete.',
      'Muchos cohetes van por etapas: sueltan los tanques vacíos para pesar menos.',
      'En el espacio no hay aire para quemar, así que el cohete lleva su propio oxígeno.',
      'La línea de Kármán, a 100 km de altura, se usa como el comienzo del espacio.',
      'La Estación Espacial Internacional da una vuelta a la Tierra cada hora y media, más o menos.',
      'Los satélites GPS giran a unos 20.200 km de altura.',
      'La Luna está, en promedio, a 384.400 km de la Tierra.',
      'Colombia ha puesto en órbita satélites para observar su territorio: FACSAT-1 (2018) y FACSAT-2 (2023).',
      'Cerca del ecuador, el giro de la Tierra da un impulso extra a los cohetes que salen hacia el este.',
      'Hay cohetes que regresan y aterrizan para volver a usarse.'
    ],
    live: {
      restart: 'La misión empieza de nuevo.',
      question: (n: number, text: string) => `Pregunta ${n}: ${text}`
    },
    summary: {
      kicker: 'Informe de la misión',
      ranks: {
        1: '¡Comandante de misión!',
        2: 'Gran lanzamiento',
        3: 'Buen vuelo de prueba',
        4: 'De vuelta al taller'
      },
      text: (total: number) => `Respondió las ${total} preguntas y lanzó su cohete.`,
      score: 'Puntos',
      firstTry: 'A la primera',
      destination: 'Destino',
      fuel: 'Combustible cargado',
      engines: 'Motores',
      tanks: 'Tanques',
      rocket: (destination: string, engines: number, tanks: number) =>
        `Su cohete con ${engines} motores y ${tanks} tanques. Lo más lejos: ${destination}.`,
      review: 'Repasar las preguntas',
      again: 'Diseñar otro cohete'
    },
    init: {
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada respuesta correcta le da una pieza: usted elige si es un motor o un tanque.',
        'Los motores dan empuje y los tanques guardan combustible. Todo pesa.',
        'A la primera la pieza es nueva; si hubo reintento es reparada: rinde menos y pesa más.',
        'Con una respuesta incorrecta la pieza se rechaza y esa opción queda descartada.',
        'Tres respuestas seguidas a la primera: dos propulsores laterales de regalo.',
        'Para despegar, los motores deben empujar más de lo que pesa el cohete.',
        'Al final cargue todo el combustible que pueda con un empuje de al menos 1,3 veces el peso.',
        'Tiene tres lanzamientos para llegar lo más lejos posible: ¿hasta la Luna?'
      ],
      back: 'Volver',
      start: '¡A la plataforma!'
    }
  },
  en: {
    title: 'The rocket',
    locale: 'en-US',
    tons: (value: string) => `${value} t`,
    hud: { score: 'Score', question: 'Question', thrust: 'Thrust', fuel: 'Fuel' },
    kinds: { engine: 'Engine', tank: 'Tank' },
    qualities: { fine: 'New part', retry: 'Repaired part' },
    answers: 'Answers',
    crossed: 'discarded',
    questionOf: (n: number, total: number) => `Question ${n} of ${total}`,
    earn: {
      fine: 'This answer is worth a new part.',
      retry: 'There was one try already: the part will now be repaired, so it does less and weighs more.'
    },
    correct: 'Correct!',
    next: 'Next question',
    toFuel: 'Load the fuel',
    wrong: {
      banner: 'Part rejected!',
      title: 'The part failed the inspection!',
      chosen: 'You answered',
      back: 'That answer is discarded. You lose your streak and this part will be a repaired one.',
      next: 'Ask for another part'
    },
    fit: {
      title: 'What do you add to the rocket?',
      help: 'Choose below the drawing. Engines push and tanks hold fuel: the rocket needs both.',
      group: 'Choose the part',
      engine: (thrust: string, weight: string) => `+${thrust} t of thrust · weighs ${weight} t`,
      tank: (capacity: string, weight: string) => `+${capacity} t of fuel · weighs ${weight} t`,
      announce: (quality: string) => `${quality}: choose an engine or a tank`
    },
    result: {
      engine: 'Engine installed!',
      tank: 'Tank installed!',
      numbers: (thrust: string, capacity: string) => `The engines push ${thrust} t and the tanks hold ${capacity} t.`,
      booster: 'Three first-try answers in a row! You get two side boosters.',
      bonus: (points: number) => `Another streak of three! +${points} points.`
    },
    gauge: {
      full: 'With full tanks',
      now: 'With this load',
      sum: (thrust: string, weight: string) => `Thrust ${thrust} t ÷ weight ${weight} t`,
      times: (ratio: string) => `${ratio} times`,
      balance: {
        short: 'More engines needed: you cannot fill the tanks',
        even: 'Well balanced',
        spare: 'Thrust to spare: there is room for more fuel'
      },
      zones: {
        none: 'No lift-off: it weighs more than it pushes',
        lazy: 'Sluggish: it burns fuel while barely climbing',
        ideal: 'Strong lift-off'
      },
      empty: 'No fuel loaded yet',
      scale: { none: 'No lift-off', ideal: '1.3 or more' }
    },
    fuel: {
      title: 'Load the fuel',
      help: 'More fuel goes further, but it weighs. Load as much as you can keeping the thrust at least 1.3 times the weight.',
      label: 'Fuel (tonnes)',
      amount: (fuel: string, capacity: string) => `${fuel} of ${capacity} t`,
      title2: 'Fuel',
      less: 'remove',
      more: 'add',
      launch: 'Launch!',
      empty: 'Load some fuel',
      launching: 'Lifting off…',
      attempts: (left: number) => (left === 1 ? 'You have 1 launch left.' : `You have ${left} launches left.`),
      announce: 'All the parts are in place. Load the fuel.',
      grounded: 'It did not lift off!',
      groundedText: (weight: string, thrust: string) =>
        `The rocket weighs ${weight} t and the engines only push ${thrust} t. Remove some fuel. No launch was used.`,
      go: 'Lift-off!'
    },
    destinations: [
      { name: 'The launch pad', short: 'Pad', at: '0 km', to: 'It barely lifted off' },
      { name: 'The clouds', short: 'Clouds', at: '10 km', to: 'It reached the clouds!' },
      { name: 'Space', short: 'Space', at: '100 km', to: 'It reached space!' },
      { name: 'The Space Station', short: 'Station', at: '400 km', to: 'It reached the Space Station!' },
      { name: 'The GPS satellites', short: 'GPS', at: '20,200 km', to: 'It reached the GPS satellites!' },
      { name: 'The Moon', short: 'Moon', at: '384,400 km', to: 'It reached the Moon!' }
    ],
    altitude: 'Destinations',
    reached: 'reached',
    landed: {
      points: (n: number) => `+${n} points`,
      lazy: 'It climbed sluggishly: with less fuel the thrust gets to 1.3 times the weight.',
      further: 'With another load, this same rocket can go further.',
      max: 'This rocket gave all it could.',
      moon: 'Mission complete: there is no going further.',
      again: 'Adjust the load',
      report: 'See the report'
    },
    facts: [
      'A rocket moves because it throws gas downwards: that is Newton’s third law.',
      'At lift-off, most of the weight of a large rocket is fuel.',
      'To lift off, the engines must push more than the rocket weighs.',
      'Many rockets fly in stages: they drop empty tanks to weigh less.',
      'There is no air to burn in space, so a rocket carries its own oxygen.',
      'The Kármán line, 100 km up, is used as the start of space.',
      'The International Space Station goes around the Earth roughly every hour and a half.',
      'GPS satellites orbit about 20,200 km up.',
      'The Moon is on average 384,400 km from the Earth.',
      'Colombia has put satellites in orbit to observe its land: FACSAT-1 (2018) and FACSAT-2 (2023).',
      'Near the equator, the spin of the Earth gives an extra push to rockets heading east.',
      'Some rockets come back and land to be used again.'
    ],
    live: {
      restart: 'The mission starts again.',
      question: (n: number, text: string) => `Question ${n}: ${text}`
    },
    summary: {
      kicker: 'Mission report',
      ranks: {
        1: 'Mission commander!',
        2: 'Great launch',
        3: 'Good test flight',
        4: 'Back to the workshop'
      },
      text: (total: number) => `You answered all ${total} questions and launched your rocket.`,
      score: 'Score',
      firstTry: 'First try',
      destination: 'Destination',
      fuel: 'Fuel loaded',
      engines: 'Engines',
      tanks: 'Tanks',
      rocket: (destination: string, engines: number, tanks: number) =>
        `Your rocket with ${engines} engines and ${tanks} tanks. Furthest: ${destination}.`,
      review: 'Review the questions',
      again: 'Design another rocket'
    },
    init: {
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Each correct answer gives you a part: you choose an engine or a tank.',
        'Engines give thrust and tanks hold fuel. Everything weighs.',
        'On the first try the part is new; after a retry it is repaired: it does less and weighs more.',
        'A wrong answer gets the part rejected and that option discarded.',
        'Three first-try answers in a row: two free side boosters.',
        'To lift off, the engines must push more than the rocket weighs.',
        'At the end, load as much fuel as you can keeping the thrust at least 1.3 times the weight.',
        'You have three launches to go as far as possible: all the way to the Moon?'
      ],
      back: 'Back',
      start: 'To the launch pad!'
    }
  }
};
