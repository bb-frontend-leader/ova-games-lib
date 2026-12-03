import { BIG, STREAK, WAKE } from './wind';

import type { Block, Rank, Wind } from '../types/types';

export const FX = {
  build: ['#0f8b8d', '#ffd23f', '#ffffff', '#ff8a1f'],
  party: ['#c2185b', '#ff8a1f', '#ffd23f', '#0f8b8d', '#7b3fb5', '#ffffff']
};

interface Texts {
  title: string;
  hud: { score: string; question: string; energy: string; goal: string };
  mw: (value: number) => string;
  questionOf: (at: number, total: number) => string;
  reward: { first: string; retry: string };
  earn: { first: string; retry: string };
  answers: string;
  crossed: string;
  correct: string;
  streak: (bonus: number) => string;
  wrong: { title: string; chosen: string; text: string; next: string };
  right: { title: { big: string; mid: string }; got: { big: string; mid: string }; next: string };
  place: { title: string; help: string; keys: string };
  wind: Record<Wind, { name: string; wake: string }>;
  desk: {
    sector: (at: number, total: number) => string;
    goal: (value: number) => string;
    number: string;
    wake: string;
    pick: string;
    here: (row: number, col: number) => string;
    base: (value: number) => string;
    big: string;
    shade: (value: number) => string;
    makes: (value: number) => string;
    hurts: (number: number, loss: number) => string;
    gain: (value: number) => string;
    install: string;
    installing: string;
    blocked: Record<Block, string>;
    taken: (number: number) => string;
  };
  block: Record<Block, string>;
  cell: {
    position: (row: number, col: number) => string;
    wind: (value: number) => string;
    shade: (value: number) => string;
    turbine: (number: number, power: number) => string;
    preview: (value: number) => string;
  };
  built: {
    best: string;
    done: string;
    worse: string;
    power: (value: number) => string;
    lost: (value: number) => string;
    victim: (number: number, loss: number) => string;
    gain: (value: number) => string;
    bonus: string;
    other: string;
  };
  sector: {
    met: string;
    short: (value: number) => string;
    total: (total: number, goal: number) => string;
    bonus: string;
    goTo: (at: number) => string;
    next: string;
    light: string;
  };
  dusk: { title: string; going: string; arrived: string; report: string };
  facts: string[];
  scene: {
    map: (at: number, wind: string) => string;
    dusk: string;
    wrong: string;
    rise: string;
    best: string;
    done: string;
    worse: string;
    lit: string;
    town: string;
  };
  summary: {
    kicker: string;
    ranks: Record<Rank, string>;
    text: (turbines: number, energy: number) => string;
    maps: string;
    map: (at: number, total: number, goal: number) => string;
    met: string;
    notMet: string;
    score: string;
    firstTry: string;
    energy: string;
    goals: string;
    best: string;
    big: string;
    review: string;
    again: string;
  };
  live: { question: (at: number, question: string) => string; restart: string };
  init: { play: string; back: string; start: string; rulesTitle: string; rules: string[] };
}

const [near, far] = WAKE;

export const i18n: Record<'es' | 'en', Texts> = {
  es: {
    title: 'Parque eólico en La Guajira',
    hud: { score: 'Puntos', question: 'Pregunta', energy: 'Energía', goal: 'Meta' },
    mw: (value) => `${value} MW`,
    questionOf: (at, total) => `Pregunta ${at} de ${total}`,
    reward: { first: 'Vale 20 puntos', retry: 'Vale 10 puntos' },
    earn: {
      first: `Acierte a la primera y gane una torre grande: produce ${BIG} MW más.`,
      retry: 'Si acierta ahora, gana una torre mediana.'
    },
    answers: 'Respuestas',
    crossed: 'descartada',
    correct: '¡Correcto!',
    streak: (bonus) => `¡Racha de ${STREAK}! +${bonus}`,
    wrong: {
      title: '¡Ráfaga!',
      chosen: 'Respondió',
      text: 'A esa respuesta se la llevó el viento: queda descartada y pierde la racha.',
      next: 'Intentar de nuevo'
    },
    right: {
      title: { big: '¡Torre grande!', mid: 'Torre mediana' },
      got: {
        big: `Produce ${BIG} MW más que una mediana. Ahora escoja dónde ponerla.`,
        mid: 'Ahora escoja dónde ponerla.'
      },
      next: 'Ir al terreno'
    },
    place: {
      title: 'Escoja el lugar',
      help: 'Toque una casilla para estudiarla. Tóquela otra vez, o pulse «Instalar aquí», para poner el aerogenerador.',
      keys: 'Con teclado: las flechas recorren el terreno y Enter escoge.'
    },
    wind: {
      east: { name: 'Viento del este', wake: 'la estela cae a la izquierda' },
      north: { name: 'Viento del norte', wake: 'la estela cae hacia abajo' }
    },
    desk: {
      sector: (at, total) => `Sector ${at} de ${total}`,
      goal: (value) => `Meta: ${value} MW`,
      number: 'El número de cada casilla es lo que produce allí un molino.',
      wake: `Detrás de cada molino queda una estela: la casilla siguiente pierde ${near} MW y la que sigue, ${far}.`,
      pick: 'Toque una casilla del terreno.',
      here: (row, col) => `Fila ${row}, columna ${col}`,
      base: (value) => `viento ${value}`,
      big: `torre grande +${BIG}`,
      shade: (value) => `estela −${value}`,
      makes: (value) => `Produciría ${value} MW`,
      hurts: (number, loss) => `Le quitaría ${loss} MW al molino ${number}.`,
      gain: (value) =>
        value < 0
          ? `El sector perdería ${-value} MW`
          : value
            ? `El sector ganaría ${value} MW`
            : 'El sector no ganaría energía',
      install: 'Instalar aquí',
      installing: 'Instalando el aerogenerador…',
      blocked: {
        home: 'Aquí vive una comunidad: no se construye.',
        pond: 'Es un jagüey, la reserva de agua: no se construye.',
        lagoon: 'Aquí se alimentan los flamencos: no se construye.'
      },
      taken: (number) => `Ahí ya está el molino ${number}.`
    },
    block: { home: 'Ranchería', pond: 'Jagüey', lagoon: 'Flamencos' },
    cell: {
      position: (row, col) => `Fila ${row}, columna ${col}`,
      wind: (value) => `viento de ${value} MW`,
      shade: (value) => `en una estela, pierde ${value}`,
      turbine: (number, power) => `molino ${number}, produce ${power} MW`,
      preview: (value) => `quedaría en la nueva estela, perdería ${value}`
    },
    built: {
      best: '¡El mejor sitio!',
      done: 'Molino instalado',
      worse: 'Ese sitio no sumó energía',
      power: (value) => `El nuevo molino produce ${value} MW.`,
      lost: (value) => `La estela de adelante le quita ${value} MW.`,
      victim: (number, loss) => `Le quita ${loss} MW al molino ${number}.`,
      gain: (value) =>
        value < 0
          ? `El sector perdió ${-value} MW.`
          : value
            ? `El sector ganó ${value} MW.`
            : 'El sector no ganó energía.',
      bonus: 'Mejor sitio',
      other: 'Había otro sitio que sumaba más.'
    },
    sector: {
      met: '¡Meta cumplida!',
      short: (value) => `Faltaron ${value} MW para la meta`,
      total: (total, goal) => `El sector produce ${total} MW y su meta era ${goal}.`,
      bonus: 'Meta',
      goTo: (at) => `Ir al sector ${at}`,
      next: 'Siguiente pregunta',
      light: 'Encender el parque'
    },
    dusk: {
      title: '¡Parque encendido!',
      going: 'Cae la tarde y la energía viaja hacia el pueblo.',
      arrived: 'El pueblo ya tiene luz.',
      report: 'Ver el informe'
    },
    facts: [
      'La Guajira tiene algunos de los vientos más fuertes y constantes de Colombia.',
      'Jepírachi, en La Guajira, fue el primer parque eólico de Colombia: empezó a funcionar en 2004.',
      'Las aspas mueven un generador que convierte el giro en electricidad.',
      'Un molino detrás de otro recibe un viento más lento y revuelto: es el efecto estela.',
      'Si el viento va el doble de rápido, trae ocho veces más potencia.',
      'A mayor altura, el viento suele ser más fuerte y parejo.',
      'En Colombia, los pueblos indígenas tienen derecho a ser consultados sobre las obras que los afectan.',
      'El santuario Los Flamencos, en La Guajira, protege lagunas donde se alimentan flamencos rosados.',
      'Antes de levantar un parque eólico se estudian las rutas de las aves.',
      'En un parque eólico se deja bastante distancia entre molinos para que no se quiten el viento.'
    ],
    scene: {
      map: (at, wind) => `Terreno del sector ${at}. ${wind}.`,
      dusk: 'Los aerogeneradores del parque giran al atardecer y la energía llega al pueblo.',
      wrong: '¡Ráfaga!',
      rise: '¡Instalando!',
      best: '¡El mejor sitio!',
      done: '¡A girar!',
      worse: '¡Se robaron el viento!',
      lit: '¡Parque encendido!',
      town: 'Pueblo'
    },
    summary: {
      kicker: 'Informe del parque',
      ranks: { 1: '¡Parque modelo!', 2: 'Gran parque', 3: 'Buen viento', 4: 'A seguir practicando' },
      text: (turbines, energy) =>
        turbines === 1
          ? `Instaló 1 aerogenerador que produce ${energy} MW.`
          : `Instaló ${turbines} aerogeneradores que producen ${energy} MW.`,
      maps: 'Sus sectores',
      map: (at, total, goal) => `Sector ${at}: ${total} de ${goal} MW`,
      met: 'meta cumplida',
      notMet: 'meta sin cumplir',
      score: 'Puntos',
      firstTry: 'A la primera',
      energy: 'Energía',
      goals: 'Metas',
      best: 'Mejores sitios',
      big: 'Torres grandes',
      review: 'Repasar las preguntas',
      again: 'Construir otro parque'
    },
    live: { question: (at, question) => `Pregunta ${at}: ${question}`, restart: 'Nuevo parque.' },
    init: {
      play: 'Jugar',
      back: 'Volver',
      start: '¡A construir!',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        `Cada respuesta correcta entrega un aerogenerador. A la primera es de torre grande y produce ${BIG} MW más.`,
        'Escoja dónde ponerlo. El número de la casilla es lo que produce allí.',
        `Detrás de cada molino queda una estela: la casilla siguiente pierde ${near} MW y la que sigue, ${far}.`,
        'No se construye sobre rancherías, jagüeyes ni lagunas de flamencos.',
        'Cada sector tiene hasta 5 molinos y una meta de energía. Cumplirla da puntos extra.'
      ]
    }
  },
  en: {
    title: 'Wind farm in La Guajira',
    hud: { score: 'Score', question: 'Question', energy: 'Energy', goal: 'Goal' },
    mw: (value) => `${value} MW`,
    questionOf: (at, total) => `Question ${at} of ${total}`,
    reward: { first: 'Worth 20 points', retry: 'Worth 10 points' },
    earn: {
      first: `Get it right first time to win a tall tower: it makes ${BIG} MW more.`,
      retry: 'Get it right now to win a medium tower.'
    },
    answers: 'Answers',
    crossed: 'ruled out',
    correct: 'Correct!',
    streak: (bonus) => `${STREAK} in a row! +${bonus}`,
    wrong: {
      title: 'A gust!',
      chosen: 'You answered',
      text: 'The wind took that answer away: it is ruled out and your streak is over.',
      next: 'Try again'
    },
    right: {
      title: { big: 'Tall tower!', mid: 'Medium tower' },
      got: {
        big: `It makes ${BIG} MW more than a medium one. Now choose where to put it.`,
        mid: 'Now choose where to put it.'
      },
      next: 'Go to the site'
    },
    place: {
      title: 'Choose the spot',
      help: 'Tap a square to study it. Tap it again, or press “Install here”, to place the turbine.',
      keys: 'With a keyboard: arrows move around the site and Enter chooses.'
    },
    wind: {
      east: { name: 'East wind', wake: 'the wake falls to the left' },
      north: { name: 'North wind', wake: 'the wake falls downwards' }
    },
    desk: {
      sector: (at, total) => `Sector ${at} of ${total}`,
      goal: (value) => `Goal: ${value} MW`,
      number: 'The number on each square is what a turbine makes there.',
      wake: `Every turbine leaves a wake behind: the next square loses ${near} MW and the one after, ${far}.`,
      pick: 'Tap a square of the site.',
      here: (row, col) => `Row ${row}, column ${col}`,
      base: (value) => `wind ${value}`,
      big: `tall tower +${BIG}`,
      shade: (value) => `wake −${value}`,
      makes: (value) => `It would make ${value} MW`,
      hurts: (number, loss) => `It would take ${loss} MW from turbine ${number}.`,
      gain: (value) =>
        value < 0
          ? `The sector would lose ${-value} MW`
          : value
            ? `The sector would gain ${value} MW`
            : 'The sector would gain nothing',
      install: 'Install here',
      installing: 'Installing the turbine…',
      blocked: {
        home: 'A community lives here: no building.',
        pond: 'This is a water reservoir: no building.',
        lagoon: 'Flamingos feed here: no building.'
      },
      taken: (number) => `Turbine ${number} is already there.`
    },
    block: { home: 'Village', pond: 'Reservoir', lagoon: 'Flamingos' },
    cell: {
      position: (row, col) => `Row ${row}, column ${col}`,
      wind: (value) => `wind of ${value} MW`,
      shade: (value) => `in a wake, loses ${value}`,
      turbine: (number, power) => `turbine ${number}, makes ${power} MW`,
      preview: (value) => `would be in the new wake and lose ${value}`
    },
    built: {
      best: 'The best spot!',
      done: 'Turbine installed',
      worse: 'That spot added no energy',
      power: (value) => `The new turbine makes ${value} MW.`,
      lost: (value) => `The wake in front takes ${value} MW from it.`,
      victim: (number, loss) => `It takes ${loss} MW from turbine ${number}.`,
      gain: (value) =>
        value < 0
          ? `The sector lost ${-value} MW.`
          : value
            ? `The sector gained ${value} MW.`
            : 'The sector gained nothing.',
      bonus: 'Best spot',
      other: 'Another spot would have added more.'
    },
    sector: {
      met: 'Goal met!',
      short: (value) => `${value} MW short of the goal`,
      total: (total, goal) => `The sector makes ${total} MW and its goal was ${goal}.`,
      bonus: 'Goal',
      goTo: (at) => `Go to sector ${at}`,
      next: 'Next question',
      light: 'Switch the farm on'
    },
    dusk: {
      title: 'The farm is on!',
      going: 'Evening falls and the energy travels to the town.',
      arrived: 'The town has light.',
      report: 'See the report'
    },
    facts: [
      'La Guajira has some of the strongest and steadiest winds in Colombia.',
      'Jepírachi, in La Guajira, was Colombia’s first wind farm: it started working in 2004.',
      'The blades drive a generator that turns spinning into electricity.',
      'A turbine behind another gets slower, rougher wind: that is the wake effect.',
      'Wind twice as fast carries eight times more power.',
      'Higher up, the wind is usually stronger and steadier.',
      'In Colombia, Indigenous peoples have the right to be consulted about works that affect them.',
      'Los Flamencos sanctuary, in La Guajira, protects lagoons where pink flamingos feed.',
      'Bird routes are studied before a wind farm is built.',
      'Wind farms leave plenty of room between turbines so they do not steal each other’s wind.'
    ],
    scene: {
      map: (at, wind) => `Site of sector ${at}. ${wind}.`,
      dusk: 'The turbines of the farm spin at sunset and the energy reaches the town.',
      wrong: 'A gust!',
      rise: 'Installing!',
      best: 'The best spot!',
      done: 'Spinning!',
      worse: 'Wind stolen!',
      lit: 'The farm is on!',
      town: 'Town'
    },
    summary: {
      kicker: 'Farm report',
      ranks: { 1: 'Model wind farm!', 2: 'Great farm', 3: 'Good wind', 4: 'Keep practising' },
      text: (turbines, energy) =>
        turbines === 1
          ? `You installed 1 turbine making ${energy} MW.`
          : `You installed ${turbines} turbines making ${energy} MW.`,
      maps: 'Your sectors',
      map: (at, total, goal) => `Sector ${at}: ${total} of ${goal} MW`,
      met: 'goal met',
      notMet: 'goal not met',
      score: 'Score',
      firstTry: 'First try',
      energy: 'Energy',
      goals: 'Goals',
      best: 'Best spots',
      big: 'Tall towers',
      review: 'Review the questions',
      again: 'Build another farm'
    },
    live: { question: (at, question) => `Question ${at}: ${question}`, restart: 'New farm.' },
    init: {
      play: 'Play',
      back: 'Back',
      start: 'Start building!',
      rulesTitle: 'How to play',
      rules: [
        `Each correct answer gives you a turbine. First time right, it is a tall tower and makes ${BIG} MW more.`,
        'Choose where to put it. The number on the square is what it makes there.',
        `Every turbine leaves a wake behind: the next square loses ${near} MW and the one after, ${far}.`,
        'No building on villages, reservoirs or flamingo lagoons.',
        'Each sector takes up to 5 turbines and has an energy goal. Meeting it gives extra points.'
      ]
    }
  }
};
