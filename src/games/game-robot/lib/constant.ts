import { SCORE, STREAK } from './robot';

import type { Ending, Heading, Rank, Theme, Turn } from '../types/types';

export const FX_COLORS = ['#5ee6b5', '#ffd23f', '#ff7a59', '#8d6bff', '#ffffff', '#4aa8ff'];

const es = {
  locale: 'es-CO',
  title: 'Programar el robot',
  hud: { score: 'Puntos', question: 'Pregunta', mission: 'Misión', clean: 'Sin fallos' },
  questionOf: (current: number, total: number) => `Pregunta ${current} de ${total}`,
  live: {
    question: (current: number, question: string) => `Pregunta ${current}: ${question}`,
    restart: 'Nueva partida.',
    added: (position: number, step: string) => `Paso ${position}: ${step}`,
    removed: (step: string) => `Quitó ${step}`,
    full: 'El programa está lleno.',
    hint: (steps: number) =>
      steps === 1 ? 'Pista: quedó fijo el primer paso.' : `Pista: quedaron fijos los primeros ${steps} pasos.`
  },
  answers: 'Respuestas',
  crossed: 'descartada',
  correct: '¡Correcto!',
  streak: (points: number) => `¡Racha de ${STREAK} aciertos! +${points}`,
  move: (cells: number) => `Avanzar ${cells}`,
  turns: { [-1]: 'Girar a la izquierda', 1: 'Girar a la derecha' } as Record<Turn, string>,
  turnsShort: { [-1]: 'Izquierda', 1: 'Derecha' } as Record<Turn, string>,
  headings: { 0: 'arriba', 1: 'la derecha', 2: 'abajo', 3: 'la izquierda' } as Record<Heading, string>,
  qualities: { gold: 'Bloque dorado', silver: 'Bloque plateado' },
  earn: { gold: 'Acierte y gane un bloque dorado.', silver: 'Acierte y gane un bloque plateado.' },
  missions: {
    coffee: {
      name: 'Bodega de café',
      goal: 'la báscula',
      wall: 'bultos de café',
      works: '¡El café llegó a la báscula!',
      fact: 'En las bodegas modernas, muchos robots mueven la carga de un lado a otro.'
    },
    flowers: {
      name: 'Cultivo de flores',
      goal: 'la matera seca',
      wall: 'cajones de flores',
      works: '¡La planta quedó regada!',
      fact: 'En algunos cultivos hay sensores que avisan cuándo hace falta regar.'
    },
    library: {
      name: 'Biblioteca',
      goal: 'el estante',
      wall: 'pilas de libros',
      works: '¡El libro quedó en su estante!',
      fact: 'Algunas bibliotecas usan robots para buscar y guardar libros.'
    },
    hospital: {
      name: 'Hospital',
      goal: 'la farmacia',
      wall: 'carritos',
      works: '¡Las medicinas llegaron a la farmacia!',
      fact: 'En varios hospitales hay robots que llevan medicinas y muestras.'
    },
    lab: {
      name: 'Laboratorio de robótica',
      goal: 'el cargador',
      wall: 'cajas de repuestos',
      works: '¡Batería cargada!',
      fact: 'Muchas aspiradoras robot vuelven solas a su base cuando les queda poca batería.'
    }
  } as Record<Theme, { name: string; goal: string; wall: string; works: string; fact: string }>,
  facts: [
    'Un programa es una lista de instrucciones que se cumplen en orden.',
    'Un algoritmo es una receta paso a paso para resolver un problema.',
    'Buscar y corregir los errores de un programa se llama depurar.',
    'Si cambia el orden de las instrucciones, puede cambiar el resultado.',
    'Un robot no adivina: hace exactamente lo que se le ordena.',
    'Dividir un problema grande en pasos pequeños ayuda a resolverlo.',
    'Quien programa prueba su código muchas veces antes de darlo por terminado.',
    'Ada Lovelace publicó en 1843 lo que muchos consideran el primer programa.',
    'La palabra «robot» se hizo famosa con una obra de teatro checa de 1920.',
    'Girar a la izquierda o a la derecha depende de hacia dónde esté mirando el robot.'
  ],
  wrong: {
    title: '¡Señal con interferencia!',
    chosen: 'Respondió',
    back: 'Esa respuesta queda descartada. Pierde la racha y el bloque de esta pregunta será plateado.',
    next: 'Intentar de nuevo'
  },
  earned: {
    title: '¡Bloque ganado!',
    got: (block: string) => `Ganó «${block}».`,
    more: (have: number, total: number) => `Lleva ${have} de ${total} bloques de esta misión.`,
    full: 'Ya tiene todos los bloques de la misión.',
    next: 'Siguiente pregunta',
    build: 'Programar el robot'
  },
  memory: {
    label: (current: number, total: number) => `Misión ${current} de ${total}`,
    blocks: 'Bloques ganados',
    pending: 'por ganar'
  },
  build: {
    title: (goal: string) => `Programe el camino hasta ${goal}`,
    help: 'Toque los bloques en el orden en que el robot debe cumplirlos. Use todos los de avanzar; los giros se pueden repetir. La izquierda y la derecha son las del robot.',
    program: 'Su programa',
    empty: 'Su programa está vacío: toque un bloque.',
    palette: 'Bloques disponibles',
    used: 'ya está en el programa',
    remove: (position: number, step: string) => `Paso ${position}: ${step}. Quitar`,
    locked: (position: number, step: string) => `Paso ${position}: ${step}. Fijo por una pista`,
    step: (position: number, step: string) => `Paso ${position}: ${step}`,
    failed: 'aquí falló',
    undo: 'Borrar último',
    hint: 'Pedir pista',
    run: 'Ejecutar',
    missing: (count: number) =>
      count === 1 ? 'Falta usar 1 bloque de avanzar.' : `Falta usar ${count} bloques de avanzar.`,
    ready: 'Programa listo para ejecutar.',
    again: 'El robot volvió a la salida. La línea punteada muestra por dónde pasó la última vez.'
  },
  run: 'El robot está cumpliendo el programa…',
  crash: {
    edge: '¡Se salió del tablero!',
    wall: '¡Choque!',
    short: 'No llegó a la meta'
  } as Record<Exclude<Ending, 'goal'>, string>,
  crashText: {
    edge: (position: number, step: string) => `Pasó en el paso ${position} («${step}»): iba a salirse.`,
    wall: (position: number, step: string) => `Pasó en el paso ${position} («${step}»): había un obstáculo.`,
    short: () => 'El robot cumplió todo el programa, pero terminó en otra casilla.'
  } as Record<Exclude<Ending, 'goal'>, (position: number, step: string) => string>,
  fix: 'Revise el programa y vuelva a probar.',
  canHint: 'Si quiere, ahora puede pedir una pista.',
  crashNext: 'Corregir el programa',
  arrived: {
    first: 'El programa funcionó a la primera.',
    later: (tries: number) => `El programa funcionó en el intento ${tries}.`,
    hinted: 'Lo logró con ayuda de las pistas.',
    next: 'Siguiente misión',
    report: 'Ver el informe'
  },
  scene: {
    board: (cols: number, rows: number) => `Tablero de ${cols} columnas por ${rows} filas.`,
    robot: (column: number, row: number, heading: string) =>
      `El robot está en la columna ${column}, fila ${row}, y mira hacia ${heading}.`,
    goal: (goal: string, column: number, row: number) => `La meta, ${goal}, está en la columna ${column}, fila ${row}.`,
    walls: (wall: string, list: string) => `Hay ${wall} en: ${list}.`,
    cell: (column: number, row: number) => `columna ${column} fila ${row}`,
    goalTag: 'Meta',
    avoid: 'Evite chocar',
    start: 'Salida',
    wrong: '¡Interferencia!',
    arrived: '¡Llegó!',
    edge: '¡Fuera!',
    wall: '¡Choque!',
    short: 'No llegó'
  },
  summary: {
    kicker: 'Informe de programación',
    ranks: {
      1: '¡Lógica impecable!',
      2: 'Gran programación',
      3: 'Buen código',
      4: 'A seguir depurando'
    } as Record<Rank, string>,
    text: (blocks: number, missions: number) =>
      `Ganó ${blocks} ${blocks === 1 ? 'bloque' : 'bloques'} y cumplió ${missions} ${missions === 1 ? 'misión' : 'misiones'}.`,
    gallery: 'Los recorridos del robot',
    score: 'Puntos',
    firstTry: 'A la primera',
    clean: 'Misiones sin fallos',
    runs: 'Ejecuciones',
    gold: 'Bloques dorados',
    hints: 'Pistas usadas',
    review: 'Repasar las preguntas',
    again: 'Programar otra vez'
  },
  init: {
    play: 'Jugar',
    rulesTitle: '¿Cómo se juega?',
    rules: [
      'Cada respuesta correcta le da un bloque de «Avanzar»: dorado si acierta a la primera, plateado si tuvo que reintentar.',
      'Si falla una pregunta, esa respuesta se descarta y vuelve a intentar.',
      'Con los bloques de la misión arme el programa: póngalos en orden y agregue los giros que necesite.',
      'Toque «Ejecutar» y el robot hará el recorrido. Si choca o no llega, corrija el programa.',
      `Si funciona en la primera ejecución gana ${SCORE.run[0]} puntos; después gana menos. Tras dos intentos puede pedir una pista.`
    ],
    start: '¡A programar!',
    back: 'Volver'
  }
};

const en: typeof es = {
  locale: 'en-US',
  title: 'Program the robot',
  hud: { score: 'Score', question: 'Question', mission: 'Mission', clean: 'First run' },
  questionOf: (current: number, total: number) => `Question ${current} of ${total}`,
  live: {
    question: (current: number, question: string) => `Question ${current}: ${question}`,
    restart: 'New game.',
    added: (position: number, step: string) => `Step ${position}: ${step}`,
    removed: (step: string) => `Removed ${step}`,
    full: 'The program is full.',
    hint: (steps: number) =>
      steps === 1 ? 'Hint: the first step is now fixed.' : `Hint: the first ${steps} steps are now fixed.`
  },
  answers: 'Answers',
  crossed: 'discarded',
  correct: 'Correct!',
  streak: (points: number) => `${STREAK} in a row! +${points}`,
  move: (cells: number) => `Forward ${cells}`,
  turns: { [-1]: 'Turn left', 1: 'Turn right' },
  turnsShort: { [-1]: 'Left', 1: 'Right' },
  headings: { 0: 'the top', 1: 'the right', 2: 'the bottom', 3: 'the left' },
  qualities: { gold: 'Gold block', silver: 'Silver block' },
  earn: { gold: 'Answer right and earn a gold block.', silver: 'Answer right and earn a silver block.' },
  missions: {
    coffee: {
      name: 'Coffee warehouse',
      goal: 'the scale',
      wall: 'coffee sacks',
      works: 'The coffee reached the scale!',
      fact: 'In modern warehouses, many robots move goods from one place to another.'
    },
    flowers: {
      name: 'Flower farm',
      goal: 'the dry pot',
      wall: 'flower crates',
      works: 'The plant has been watered!',
      fact: 'Some farms use sensors that tell when watering is needed.'
    },
    library: {
      name: 'Library',
      goal: 'the shelf',
      wall: 'piles of books',
      works: 'The book is back on its shelf!',
      fact: 'Some libraries use robots to find and store books.'
    },
    hospital: {
      name: 'Hospital',
      goal: 'the pharmacy',
      wall: 'carts',
      works: 'The medicine reached the pharmacy!',
      fact: 'Several hospitals have robots that carry medicine and samples.'
    },
    lab: {
      name: 'Robotics lab',
      goal: 'the charger',
      wall: 'boxes of spare parts',
      works: 'Battery charged!',
      fact: 'Many robot vacuums go back to their base on their own when the battery runs low.'
    }
  },
  facts: [
    'A program is a list of instructions carried out in order.',
    'An algorithm is a step-by-step recipe to solve a problem.',
    'Finding and fixing errors in a program is called debugging.',
    'Changing the order of the instructions can change the result.',
    'A robot does not guess: it does exactly what it is told.',
    'Splitting a big problem into small steps helps to solve it.',
    'Programmers test their code many times before calling it done.',
    'Ada Lovelace published in 1843 what many consider the first program.',
    'The word “robot” became famous with a Czech play from 1920.',
    'Left and right depend on where the robot is facing.'
  ],
  wrong: {
    title: 'The signal is scrambled!',
    chosen: 'You answered',
    back: 'That answer is discarded. You lose the streak and this question gives a silver block.',
    next: 'Try again'
  },
  earned: {
    title: 'Block earned!',
    got: (block: string) => `You earned “${block}”.`,
    more: (have: number, total: number) => `You have ${have} of ${total} blocks for this mission.`,
    full: 'You have every block for this mission.',
    next: 'Next question',
    build: 'Program the robot'
  },
  memory: {
    label: (current: number, total: number) => `Mission ${current} of ${total}`,
    blocks: 'Blocks earned',
    pending: 'still to earn'
  },
  build: {
    title: (goal: string) => `Program the way to ${goal}`,
    help: 'Tap the blocks in the order the robot must follow. Use every forward block; turns can be repeated. Left and right are the robot’s.',
    program: 'Your program',
    empty: 'Your program is empty: tap a block.',
    palette: 'Available blocks',
    used: 'already in the program',
    remove: (position: number, step: string) => `Step ${position}: ${step}. Remove`,
    locked: (position: number, step: string) => `Step ${position}: ${step}. Fixed by a hint`,
    step: (position: number, step: string) => `Step ${position}: ${step}`,
    failed: 'it failed here',
    undo: 'Delete last',
    hint: 'Get a hint',
    run: 'Run',
    missing: (count: number) =>
      count === 1 ? '1 forward block still to use.' : `${count} forward blocks still to use.`,
    ready: 'Program ready to run.',
    again: 'The robot is back at the start. The dotted line shows where it went last time.'
  },
  run: 'The robot is following the program…',
  crash: {
    edge: 'It left the board!',
    wall: 'Crash!',
    short: 'It did not reach the goal'
  },
  crashText: {
    edge: (position: number, step: string) => `It happened at step ${position} (“${step}”): it was about to fall off.`,
    wall: (position: number, step: string) => `It happened at step ${position} (“${step}”): there was an obstacle.`,
    short: () => 'The robot followed the whole program but ended on another tile.'
  },
  fix: 'Check the program and try again.',
  canHint: 'You can now ask for a hint.',
  crashNext: 'Fix the program',
  arrived: {
    first: 'The program worked on the first run.',
    later: (tries: number) => `The program worked on run ${tries}.`,
    hinted: 'You made it with the help of hints.',
    next: 'Next mission',
    report: 'See the report'
  },
  scene: {
    board: (cols: number, rows: number) => `Board of ${cols} columns by ${rows} rows.`,
    robot: (column: number, row: number, heading: string) =>
      `The robot is at column ${column}, row ${row}, facing ${heading}.`,
    goal: (goal: string, column: number, row: number) => `The goal, ${goal}, is at column ${column}, row ${row}.`,
    walls: (wall: string, list: string) => `There are ${wall} at: ${list}.`,
    cell: (column: number, row: number) => `column ${column} row ${row}`,
    goalTag: 'Goal',
    avoid: 'Do not crash',
    start: 'Start',
    wrong: 'Scrambled!',
    arrived: 'Arrived!',
    edge: 'Off board!',
    wall: 'Crash!',
    short: 'Not there'
  },
  summary: {
    kicker: 'Programming report',
    ranks: {
      1: 'Flawless logic!',
      2: 'Great programming',
      3: 'Good code',
      4: 'Keep debugging'
    },
    text: (blocks: number, missions: number) =>
      `You earned ${blocks} ${blocks === 1 ? 'block' : 'blocks'} and completed ${missions} ${missions === 1 ? 'mission' : 'missions'}.`,
    gallery: 'The robot’s routes',
    score: 'Score',
    firstTry: 'First try',
    clean: 'First-run missions',
    runs: 'Runs',
    gold: 'Gold blocks',
    hints: 'Hints used',
    review: 'Review the questions',
    again: 'Program again'
  },
  init: {
    play: 'Play',
    rulesTitle: 'How to play',
    rules: [
      'Each right answer gives you a “Forward” block: gold on the first try, silver after a retry.',
      'If you miss a question, that answer is discarded and you try again.',
      'With the mission blocks build the program: put them in order and add the turns you need.',
      'Tap “Run” and the robot follows the route. If it crashes or misses the goal, fix the program.',
      `A first-run success earns ${SCORE.run[0]} points; later runs earn less. After two tries you can ask for a hint.`
    ],
    start: 'Start programming!',
    back: 'Back'
  }
};

export const i18n = { es, en };
