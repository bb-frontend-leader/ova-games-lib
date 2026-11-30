import type { Fit, Rank, Spin, Theme } from '../types/types';

/** Bronce, hierro, naranja y crema: las esquirlas y la celebración. */
export const FX_COLORS = ['#f2c14e', '#d98b2b', '#e07a2f', '#9fb4bd', '#fbf1da', '#2f8f73'];

interface Machine {
  name: string;
  /** Con artículo, para las frases. */
  the: string;
  works: string;
  fact: string;
}

const es = {
  locale: 'es-CO',
  title: 'Los engranajes',
  answers: 'Respuestas',
  questionOf: (n: number, total: number) => `Pregunta ${n} de ${total}`,
  crossed: 'descartada',
  correct: '¡Correcto!',
  streak: (bonus: number) => `Racha de tres: +${bonus}`,
  cm: (value: number | string) => `${value} cm`,
  radius: (cm: number) => `Radio ${cm}\u00a0cm`,
  teeth: (count: number) => `${count} dientes`,
  motor: 'Motor',
  radiusShort: (cm: number) => `r ${cm}`,
  spins: { 1: 'Horario', [-1]: 'Antihorario' } as Record<Spin, string>,
  spinsLower: { 1: 'horario', [-1]: 'antihorario' } as Record<Spin, string>,
  qualities: { brass: 'Engranaje de bronce', iron: 'Engranaje de hierro' },
  earn: { brass: 'Acierte y gane un engranaje de bronce.', iron: 'Acierte y gane un engranaje de hierro.' },
  hud: { score: 'Puntos', question: 'Pregunta', machine: 'Máquina', exact: 'Encajes' },
  machines: {
    pulper: {
      name: 'Despulpadora de café',
      the: 'la despulpadora',
      works: '¡La despulpadora funciona!',
      fact: 'La despulpadora le quita la cáscara a las cerezas de café.'
    },
    trapiche: {
      name: 'Trapiche panelero',
      the: 'el trapiche',
      works: '¡El trapiche funciona!',
      fact: 'El trapiche exprime la caña, y con su jugo se hace la panela.'
    },
    corn: {
      name: 'Molino de maíz',
      the: 'el molino',
      works: '¡El molino funciona!',
      fact: 'El molino muele el maíz, la base de las arepas.'
    },
    clock: {
      name: 'Reloj de la torre',
      the: 'el reloj',
      works: '¡El reloj anda!',
      fact: 'En un reloj, el minutero da doce vueltas por cada vuelta del horario.'
    },
    carousel: {
      name: 'Carrusel de la feria',
      the: 'el carrusel',
      works: '¡El carrusel gira!',
      fact: 'En un carrusel, los engranajes le bajan la velocidad al motor para que gire despacio.'
    }
  } as Record<Theme, Machine>,
  scene: {
    pins: (placed: number, total: number) =>
      `${placed} de ${total} ${total === 1 ? 'engranaje puesto' : 'engranajes puestos'}`,
    wrong: '¡Salió oxidado!',
    big: '¡Se atasca!',
    small: '¡No alcanza!',
    works: '¡Funciona!',
    over: (cm: number) => `sobra ${cm} cm`,
    short: (cm: number) => `falta ${cm} cm`
  },
  wrong: {
    title: '¡El engranaje salió oxidado!',
    chosen: 'Respondió',
    back: 'Esa respuesta queda descartada. Pierde la racha y el engranaje de esta pregunta será de hierro.',
    next: 'Pedir otro engranaje'
  },
  fit: {
    title: '¿Qué tamaño encaja?',
    help: 'La suma de los dos radios debe ser igual a la distancia entre los ejes. Escoja el engranaje debajo del dibujo.',
    group: 'Engranajes de la bandeja',
    previous: 'Radio anterior',
    yours: 'Radio nuevo',
    distance: 'Entre ejes',
    formula: (previous: number, distance: number) =>
      `El radio anterior, ${previous} centímetros, más el radio nuevo deben sumar ${distance} centímetros entre ejes.`,
    tried: 'ya probado',
    misfit: {
      big: {
        title: 'Muy grande: se atasca',
        text: (cm: number) => `Sobran ${cm} cm: los engranajes se montan uno sobre otro. Pruebe uno más pequeño.`
      },
      small: {
        title: 'Muy pequeño: no alcanza',
        text: (cm: number) => `Faltan ${cm} cm: los dientes no se tocan. Pruebe uno más grande.`
      }
    } as Record<Exclude<Fit, 'ok'>, { title: string; text: (cm: number) => string }>,
    announce: (quality: string) => `Ganó un ${quality.toLowerCase()}. Escoja el tamaño que encaja.`
  },
  placed: {
    title: '¡Encajó!',
    exact: 'Al primer intento.',
    chain: (placed: number, total: number) => `Lleva ${placed} de ${total} engranajes en esta máquina.`,
    full: 'La cadena quedó completa.'
  },
  next: 'Siguiente pregunta',
  toRun: 'Probar la máquina',
  predict: {
    title: (the: string) => `¿Hacia dónde girará ${the}?`,
    help: 'Cuando dos engranajes se tocan, giran en sentidos contrarios.',
    group: 'Sentido de giro de la máquina',
    chain: (between: number, spin: string) =>
      `Entre el motor y la máquina hay ${between} ${between === 1 ? 'engranaje' : 'engranajes'}. El motor gira en sentido ${spin}.`
  },
  run: 'Encendiendo el motor…',
  ran: {
    right: (spin: string) => `Acertó: gira en sentido ${spin}.`,
    wrong: (spin: string) => `Giró en sentido ${spin}.`,
    why: (contacts: number, same: boolean) =>
      `Hubo ${contacts} contactos, un número ${contacts % 2 ? 'impar' : 'par'}: la máquina gira ${same ? 'igual que' : 'al revés que'} el motor.`,
    speed: (turns: string, one: boolean) =>
      `Por cada vuelta del motor, la máquina da ${turns} ${one ? 'vuelta' : 'vueltas'}.`,
    next: 'Siguiente máquina',
    report: 'Ver el informe'
  },
  mat: {
    machine: (n: number, total: number) => `Máquina ${n} de ${total}`
  },
  facts: [
    'Dos engranajes que se tocan giran en sentidos contrarios.',
    'Si un engranaje pequeño mueve a uno grande, el grande gira más despacio pero con más fuerza.',
    'Los engranajes del medio cambian el sentido del giro, no la velocidad final.',
    'Para encajar, dos engranajes deben tener dientes del mismo tamaño.',
    'La distancia entre los ejes de dos engranajes es la suma de sus radios.',
    'En la bicicleta, una cadena une dos piñones: al cambiarlos, cambia la fuerza del pedaleo.',
    'Leonardo da Vinci dibujó muchas máquinas con engranajes hace más de quinientos años.',
    'El mecanismo de Anticitera, de la antigua Grecia, usaba engranajes para calcular el movimiento de los astros.',
    'El aceite reduce el roce y hace que los engranajes duren más.',
    'Los relojes mecánicos usan cadenas de engranajes para mover cada manecilla a su ritmo.'
  ],
  live: {
    question: (n: number, text: string) => `Pregunta ${n}: ${text}`,
    restart: 'Juego reiniciado.'
  },
  summary: {
    kicker: 'Informe del taller',
    ranks: {
      1: '¡Maestro de engranajes!',
      2: 'Gran mecánico',
      3: 'Buen ajuste',
      4: 'A seguir engrasando'
    } as Record<Rank, string>,
    text: (gears: number, machines: number) =>
      `Montó ${gears} ${gears === 1 ? 'engranaje' : 'engranajes'} y puso a funcionar ${machines} ${machines === 1 ? 'máquina' : 'máquinas'}.`,
    gallery: 'Máquinas que quedaron funcionando',
    score: 'Puntos',
    firstTry: 'A la primera',
    exact: 'Encajes exactos',
    guessed: 'Sentidos acertados',
    brass: 'Engranajes de bronce',
    machines: 'Máquinas',
    review: 'Repasar las preguntas',
    again: 'Volver al taller'
  },
  init: {
    play: 'Jugar',
    back: 'Volver',
    start: '¡Al taller!',
    rulesTitle: 'Cómo se juega',
    rules: [
      'Cada respuesta correcta le da un engranaje: de bronce si acierta a la primera, de hierro si tuvo que reintentar.',
      'Escoja el tamaño que encaja: el radio anterior más el radio nuevo debe ser igual a la distancia entre ejes.',
      'Si es muy grande se atasca y si es muy pequeño no alcanza. Encajar al primer intento suma 10 puntos.',
      'Si falla una pregunta, el engranaje sale oxidado: esa respuesta se descarta y vuelve a intentar.',
      'Tres respuestas seguidas a la primera suman 10 puntos de premio.',
      'Cuando la cadena esté completa, prediga hacia dónde girará la máquina: si acierta, suma 20 puntos.',
      'Encienda el motor y ponga a funcionar todas las máquinas del taller.',
      'Puede responder con las teclas 1 a 4 o con las letras.'
    ]
  }
};

const en: typeof es = {
  locale: 'en-US',
  title: 'The gears',
  answers: 'Answers',
  questionOf: (n: number, total: number) => `Question ${n} of ${total}`,
  crossed: 'ruled out',
  correct: 'Correct!',
  streak: (bonus: number) => `Three in a row: +${bonus}`,
  cm: (value: number | string) => `${value} cm`,
  radius: (cm: number) => `Radius ${cm}\u00a0cm`,
  teeth: (count: number) => `${count} teeth`,
  motor: 'Motor',
  radiusShort: (cm: number) => `r ${cm}`,
  spins: { 1: 'Clockwise', [-1]: 'Counterclockwise' },
  spinsLower: { 1: 'clockwise', [-1]: 'counterclockwise' },
  qualities: { brass: 'Brass gear', iron: 'Iron gear' },
  earn: { brass: 'Answer right and earn a brass gear.', iron: 'Answer right and earn an iron gear.' },
  hud: { score: 'Score', question: 'Question', machine: 'Machine', exact: 'Fits' },
  machines: {
    pulper: {
      name: 'Coffee pulper',
      the: 'the pulper',
      works: 'The pulper works!',
      fact: 'A pulper takes the skin off coffee cherries.'
    },
    trapiche: {
      name: 'Sugarcane mill',
      the: 'the cane mill',
      works: 'The cane mill works!',
      fact: 'The mill squeezes the cane, and its juice becomes panela.'
    },
    corn: {
      name: 'Corn mill',
      the: 'the mill',
      works: 'The mill works!',
      fact: 'The mill grinds corn, the base of arepas.'
    },
    clock: {
      name: 'Tower clock',
      the: 'the clock',
      works: 'The clock is ticking!',
      fact: 'In a clock, the minute hand goes round twelve times for each turn of the hour hand.'
    },
    carousel: {
      name: 'Fair carousel',
      the: 'the carousel',
      works: 'The carousel spins!',
      fact: 'In a carousel, gears slow the motor down so that it turns gently.'
    }
  },
  scene: {
    pins: (placed: number, total: number) => `${placed} of ${total} ${total === 1 ? 'gear' : 'gears'} in place`,
    wrong: 'It is rusty!',
    big: 'Jammed!',
    small: 'Too short!',
    works: 'It works!',
    over: (cm: number) => `${cm} cm over`,
    short: (cm: number) => `${cm} cm short`
  },
  wrong: {
    title: 'The gear came out rusty!',
    chosen: 'You answered',
    back: 'That answer is ruled out. You lose the streak and the gear for this question will be made of iron.',
    next: 'Ask for another gear'
  },
  fit: {
    title: 'Which size fits?',
    help: 'The two radii must add up to the distance between the shafts. Pick the gear below the picture.',
    group: 'Gears on the tray',
    previous: 'Previous radius',
    yours: 'New radius',
    distance: 'Between shafts',
    formula: (previous: number, distance: number) =>
      `The previous radius, ${previous} centimetres, plus the new radius must add up to ${distance} centimetres between shafts.`,
    tried: 'already tried',
    misfit: {
      big: {
        title: 'Too big: it jams',
        text: (cm: number) => `${cm} cm over: the gears run into each other. Try a smaller one.`
      },
      small: {
        title: 'Too small: it does not reach',
        text: (cm: number) => `${cm} cm short: the teeth do not touch. Try a bigger one.`
      }
    },
    announce: (quality: string) => `You earned a ${quality.toLowerCase()}. Pick the size that fits.`
  },
  placed: {
    title: 'It fits!',
    exact: 'On the first try.',
    chain: (placed: number, total: number) => `${placed} of ${total} gears in this machine.`,
    full: 'The chain is complete.'
  },
  next: 'Next question',
  toRun: 'Test the machine',
  predict: {
    title: (the: string) => `Which way will ${the} turn?`,
    help: 'Two gears that touch turn in opposite directions.',
    group: 'Direction the machine will turn',
    chain: (between: number, spin: string) =>
      `There ${between === 1 ? 'is 1 gear' : `are ${between} gears`} between the motor and the machine. The motor turns ${spin}.`
  },
  run: 'Starting the motor…',
  ran: {
    right: (spin: string) => `Right: it turns ${spin}.`,
    wrong: (spin: string) => `It turned ${spin}.`,
    why: (contacts: number, same: boolean) =>
      `There were ${contacts} contacts, an ${contacts % 2 ? 'odd' : 'even'} number: the machine turns ${same ? 'the same way as' : 'opposite to'} the motor.`,
    speed: (turns: string, one: boolean) =>
      `For each turn of the motor, the machine makes ${turns} ${one ? 'turn' : 'turns'}.`,
    next: 'Next machine',
    report: 'See the report'
  },
  mat: {
    machine: (n: number, total: number) => `Machine ${n} of ${total}`
  },
  facts: [
    'Two gears that touch turn in opposite directions.',
    'When a small gear drives a big one, the big one turns slower but with more force.',
    'The gears in the middle change the direction, not the final speed.',
    'To mesh, two gears need teeth of the same size.',
    'The distance between the shafts of two gears is the sum of their radii.',
    'On a bicycle, a chain joins two sprockets: changing them changes the effort of pedalling.',
    'Leonardo da Vinci drew many machines with gears over five hundred years ago.',
    'The Antikythera mechanism, from ancient Greece, used gears to calculate the movement of the sky.',
    'Oil reduces friction and makes gears last longer.',
    'Mechanical clocks use trains of gears to move each hand at its own pace.'
  ],
  live: {
    question: (n: number, text: string) => `Question ${n}: ${text}`,
    restart: 'Game restarted.'
  },
  summary: {
    kicker: 'Workshop report',
    ranks: {
      1: 'Gear master!',
      2: 'Great mechanic',
      3: 'Good fit',
      4: 'Keep greasing'
    },
    text: (gears: number, machines: number) =>
      `You mounted ${gears} ${gears === 1 ? 'gear' : 'gears'} and got ${machines} ${machines === 1 ? 'machine' : 'machines'} running.`,
    gallery: 'Machines left running',
    score: 'Score',
    firstTry: 'First try',
    exact: 'Exact fits',
    guessed: 'Directions guessed',
    brass: 'Brass gears',
    machines: 'Machines',
    review: 'Review the questions',
    again: 'Back to the workshop'
  },
  init: {
    play: 'Play',
    back: 'Back',
    start: 'To the workshop!',
    rulesTitle: 'How to play',
    rules: [
      'Each right answer earns a gear: brass on the first try, iron if you had to retry.',
      'Pick the size that fits: the previous radius plus the new one must equal the distance between shafts.',
      'Too big and it jams, too small and it does not reach. Fitting on the first try adds 10 points.',
      'If you miss a question the gear comes out rusty: that answer is ruled out and you try again.',
      'Three first-try answers in a row add a 10 point bonus.',
      'When the chain is complete, predict which way the machine will turn: a right guess adds 20 points.',
      'Start the motor and get every machine in the workshop running.',
      'You can answer with keys 1 to 4 or with the letters.'
    ]
  }
};

export const i18n = { es, en };
