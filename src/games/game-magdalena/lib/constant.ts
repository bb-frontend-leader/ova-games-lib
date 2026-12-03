import { MAX_TUGS, STREAK } from './river';

import type { Rank, Report, Side } from '../types/types';

export const FX = {
  load: ['#f0b429', '#b73a22', '#fff3cf', '#2f8f83'],
  party: ['#f0b429', '#b73a22', '#fff3cf', '#2f8f83', '#6fb34a', '#ffffff']
};

interface Texts {
  title: string;
  hud: { score: string; question: string; cargo: string; tugs: string };
  questionOf: (at: number, total: number) => string;
  reward: { first: string; retry: string };
  earn: { first: string; retry: string };
  answers: string;
  crossed: string;
  correct: string;
  streak: (bonus: number) => string;
  tug: string;
  wrong: { title: string; chosen: string; text: string; next: string };
  right: { title: { clear: string; murky: string }; got: { clear: string; murky: string }; next: string };
  side: Record<Side, string>;
  boxes: (n: number) => string;
  meters: (n: number) => string;
  plan: { title: string; help: string; rule: string; keys: string };
  arm: {
    island: (n: number) => string;
    name: (island: number, side: string) => string;
    depth: (n: number) => string;
    murky: string;
    cargo: string;
    empty: string;
  };
  desk: {
    voyage: (at: number, total: number) => string;
    stretch: (at: number, total: number) => string;
    to: (from: string, port: string) => string;
    tugs: (n: number) => string;
    pick: (island: number) => string;
    ready: string;
    none: string;
    depart: string;
    sailing: string;
    skip: string;
    legend: { deep: string; deepHint: string; sand: string; sandHint: string; dock: string; dockHint: string };
  };
  sail: { title: string; text: string };
  report: {
    full: string;
    arrived: (port: string) => string;
    grounded: (port: string) => string;
    delivered: (n: number, best: number) => string;
    noGround: string;
    island: (n: number) => string;
    towed: string;
    dropped: (n: number) => string;
    stuck: string;
    best: (route: string) => string;
    bonus: string;
    next: string;
    summary: string;
  };
  facts: string[];
  scene: {
    board: (port: string) => string;
    fog: string;
    wrong: string;
    ready: string;
    heading: (port: string) => string;
    ground: string;
    towed: string;
    loaded: string;
    full: string;
    arrived: string;
    draft: (n: number) => string;
  };
  summary: {
    kicker: string;
    ranks: Record<Rank, string>;
    text: (n: number, total: number) => string;
    log: string;
    voyage: (n: number) => string;
    stop: (port: string, n: number, best: number) => string;
    score: string;
    firstTry: string;
    cargo: string;
    perfect: string;
    grounded: string;
    review: string;
    again: string;
  };
  live: { question: (at: number, question: string) => string; restart: string };
  init: { play: string; back: string; start: string; rulesTitle: string; rules: string[] };
}

/** Lo que le pasó al barco, isla por isla. */
export const mishapsOf = (t: Texts, report: Report) =>
  report.legs.flatMap((leg, i) => {
    if (!leg.grounded) return [];

    const what = leg.towed ? t.report.towed : leg.lost ? t.report.dropped(leg.lost) : t.report.stuck;

    return [`${t.report.island(i + 1)}: ${what}`];
  });

export const routeText = (t: Texts, route: (Side | null)[]) =>
  route.map((side) => (side === null ? t.desk.none : t.side[side])).join(' · ');

export const i18n: Record<'es' | 'en', Texts> = {
  es: {
    title: 'Por el río Magdalena',
    hud: { score: 'Puntos', question: 'Pregunta', cargo: 'Cajas', tugs: 'Remolcador' },
    questionOf: (at, total) => `Pregunta ${at} de ${total}`,
    reward: { first: 'Vale 20 puntos', retry: 'Vale 10 puntos' },
    earn: {
      first: 'Acierte a la primera y verá cuánta agua tiene cada brazo.',
      retry: 'Si acierta ahora, el tramo se abre con agua turbia en dos brazos.'
    },
    answers: 'Respuestas',
    crossed: 'descartada',
    correct: '¡Correcto!',
    streak: (bonus) => `¡Racha de ${STREAK}! +${bonus}`,
    tug: 'La racha trae un remolcador: lo sacará de un banco de arena.',
    wrong: {
      title: '¡Niebla en el río!',
      chosen: 'Respondió',
      text: 'Esa respuesta no abre el paso: queda descartada y pierde la racha.',
      next: 'Intentar de nuevo'
    },
    right: {
      title: { clear: '¡Tramo despejado!', murky: 'Tramo abierto' },
      got: {
        clear: 'Se ve la profundidad de todos los brazos. Escoja por dónde pasar.',
        murky: 'El agua turbia tapa dos brazos. Escoja por dónde pasar.'
      },
      next: 'Ir al timón'
    },
    side: { 0: 'norte', 1: 'sur' },
    boxes: (n) => (n === 1 ? '1 caja' : `${n} cajas`),
    meters: (n) => `${n} m`,
    plan: {
      title: 'Trace la ruta',
      help: 'Toque un brazo en cada isla, de izquierda a derecha, y pulse «¡Zarpar!».',
      rule: 'El barco vacío necesita 1 m de agua, y 1 m más por cada caja que lleve. Si el brazo tiene menos, encalla y deja toda la carga.',
      keys: 'Con teclado: Tab pasa de isla y las flechas escogen el brazo.'
    },
    arm: {
      island: (n) => `Isla ${n}`,
      name: (island, side) => `Isla ${island}, brazo ${side}`,
      depth: (n) => (n === 1 ? '1 metro de agua' : `${n} metros de agua`),
      murky: 'agua turbia, no se sabe la profundidad',
      cargo: 'con una caja en el muelle',
      empty: 'sin carga'
    },
    desk: {
      voyage: (at, total) => (total > 1 ? `Viaje ${at} de ${total}` : 'El viaje'),
      stretch: (at, total) => `Tramo ${at} de ${total}`,
      to: (from, port) => `${from} → ${port}`,
      tugs: (n) => (n === 0 ? 'Sin remolcador' : n === 1 ? '1 remolcador listo' : `${n} remolcadores listos`),
      pick: (island) => `Falta escoger el brazo de la isla ${island}.`,
      ready: 'Ruta completa',
      none: '—',
      depart: '¡Zarpar!',
      sailing: 'El vapor va navegando…',
      skip: 'Saltar el recorrido',
      legend: {
        deep: 'Agua honda',
        deepHint: 'Pasa con más carga',
        sand: 'Banco de arena',
        sandHint: 'Solo barco liviano',
        dock: 'Muelle',
        dockHint: 'Una caja que subir'
      }
    },
    sail: { title: '¡Zarpamos!', text: 'En cada brazo se ve si el barco pasa con la carga que lleva.' },
    report: {
      full: '¡Carga completa!',
      arrived: (port) => `Llegó a ${port}`,
      grounded: (port) => `Llegó a ${port} tras encallar`,
      delivered: (n, best) => `Entregó ${n} de ${best} cajas posibles.`,
      noGround: 'No encalló.',
      island: (n) => `Isla ${n}`,
      towed: 'encalló y el remolcador lo sacó sin perder carga.',
      dropped: (n) => (n === 1 ? 'encalló y dejó 1 caja.' : `encalló y dejó ${n} cajas.`),
      stuck: 'encalló.',
      best: (route) => `Una mejor ruta, en puntos amarillos: ${route}.`,
      bonus: 'Carga completa sin encallar',
      next: 'Siguiente pregunta',
      summary: 'Ver la bitácora'
    },
    facts: [
      'El río Magdalena nace en el Macizo Colombiano y desemboca en el mar Caribe, cerca de Barranquilla.',
      'El calado es la parte del barco que queda bajo el agua: entre más carga, más se hunde.',
      'El río arrastra arena que forma bancos y los cambia de lugar; por eso se mide la profundidad.',
      'Desde el siglo XIX, barcos de vapor con rueda subieron y bajaron por el Magdalena.',
      'Honda fue un puerto clave: sus raudales obligaban a pasar la carga de una embarcación a otra.',
      'El río Cauca es el principal afluente del Magdalena.',
      'Santa Cruz de Mompox, a orillas del río, es Patrimonio de la Humanidad.',
      'En Mompox se trabaja la filigrana, una joyería hecha con hilos muy finos de metal.',
      'En Calamar comienza el canal del Dique, que une el Magdalena con la bahía de Cartagena.',
      'Las ciénagas reciben el agua de las crecientes y son hogar de peces, aves y manatíes.'
    ],
    scene: {
      board: (port) => `El río rumbo a ${port}: tres islas, cada una con un brazo al norte y otro al sur.`,
      fog: 'Un acierto abre el tramo',
      wrong: '¡Niebla en el río!',
      ready: '¡Se abre el tramo!',
      heading: (port) => `Rumbo a ${port}`,
      ground: '¡Encalló en la arena!',
      towed: '¡El remolcador lo saca!',
      loaded: '¡Caja a bordo!',
      full: '¡Carga completa!',
      arrived: '¡A puerto!',
      draft: (n) => `${n} m`
    },
    summary: {
      kicker: 'Bitácora del viaje',
      ranks: {
        1: '¡Gran capitanía!',
        2: 'Muy buen timón',
        3: 'Viaje con tropiezos',
        4: 'A seguir practicando'
      },
      text: (n, total) => `Entregó ${n} de ${total} cajas posibles.`,
      log: 'Sus puertos',
      voyage: (n) => `Viaje ${n}`,
      stop: (port, n, best) => `${port}: ${n} de ${best}`,
      score: 'Puntos',
      firstTry: 'A la primera',
      cargo: 'Cajas entregadas',
      perfect: 'Cargas completas',
      grounded: 'Veces que encalló',
      review: 'Repasar las preguntas',
      again: 'Zarpar de nuevo'
    },
    live: { question: (at, question) => `Pregunta ${at}: ${question}`, restart: 'Nuevo viaje.' },
    init: {
      play: 'Jugar',
      back: 'Volver',
      start: '¡Al agua!',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada respuesta correcta abre un tramo del río. A la primera, se ve la profundidad de todos los brazos.',
        'En cada una de las tres islas escoja el brazo del norte o el del sur, y pulse «¡Zarpar!».',
        'El barco vacío necesita 1 m de agua, y 1 m más por cada caja que lleve.',
        'Si un brazo tiene menos agua de la necesaria, el barco encalla y deja toda la carga.',
        'Algunos brazos tienen un muelle con una caja: lleve al puerto tantas como pueda.',
        `Cada ${STREAK} aciertos seguidos a la primera traen un remolcador (máximo ${MAX_TUGS}), que lo saca de la arena sin perder la carga.`
      ]
    }
  },
  en: {
    title: 'Down the Magdalena river',
    hud: { score: 'Score', question: 'Question', cargo: 'Crates', tugs: 'Tugboat' },
    questionOf: (at, total) => `Question ${at} of ${total}`,
    reward: { first: 'Worth 20 points', retry: 'Worth 10 points' },
    earn: {
      first: 'Get it right first time and you will see how deep every channel is.',
      retry: 'Get it right now and the stretch opens with two murky channels.'
    },
    answers: 'Answers',
    crossed: 'ruled out',
    correct: 'Correct!',
    streak: (bonus) => `${STREAK} in a row! +${bonus}`,
    tug: 'Your streak brings a tugboat: it will pull you off a sandbank.',
    wrong: {
      title: 'Fog on the river!',
      chosen: 'You answered',
      text: 'That answer does not open the way: it is ruled out and your streak is over.',
      next: 'Try again'
    },
    right: {
      title: { clear: 'Clear stretch!', murky: 'Stretch open' },
      got: {
        clear: 'You can see how deep every channel is. Choose your way.',
        murky: 'Murky water hides two channels. Choose your way.'
      },
      next: 'Take the helm'
    },
    side: { 0: 'north', 1: 'south' },
    boxes: (n) => (n === 1 ? '1 crate' : `${n} crates`),
    meters: (n) => `${n} m`,
    plan: {
      title: 'Plot the route',
      help: 'Tap a channel at each island, from left to right, and press “Set sail!”.',
      rule: 'The empty boat needs 1 m of water, plus 1 m for each crate on board. If a channel is shallower, it runs aground and leaves all the cargo.',
      keys: 'With a keyboard: Tab moves between islands and arrows choose the channel.'
    },
    arm: {
      island: (n) => `Island ${n}`,
      name: (island, side) => `Island ${island}, ${side} channel`,
      depth: (n) => (n === 1 ? '1 metre of water' : `${n} metres of water`),
      murky: 'murky water, depth unknown',
      cargo: 'with a crate on the dock',
      empty: 'no cargo'
    },
    desk: {
      voyage: (at, total) => (total > 1 ? `Voyage ${at} of ${total}` : 'The voyage'),
      stretch: (at, total) => `Stretch ${at} of ${total}`,
      to: (from, port) => `${from} → ${port}`,
      tugs: (n) => (n === 0 ? 'No tugboat' : n === 1 ? '1 tugboat ready' : `${n} tugboats ready`),
      pick: (island) => `Choose the channel at island ${island}.`,
      ready: 'Route complete',
      none: '—',
      depart: 'Set sail!',
      sailing: 'The steamboat is on its way…',
      skip: 'Skip the trip',
      legend: {
        deep: 'Deep water',
        deepHint: 'Takes more cargo',
        sand: 'Sandbank',
        sandHint: 'Light boats only',
        dock: 'Dock',
        dockHint: 'A crate to load'
      }
    },
    sail: {
      title: 'Setting sail!',
      text: 'At each channel you will see whether the boat gets through with its cargo.'
    },
    report: {
      full: 'Full cargo!',
      arrived: (port) => `You reached ${port}`,
      grounded: (port) => `You reached ${port} after running aground`,
      delivered: (n, best) => `You delivered ${n} of ${best} possible crates.`,
      noGround: 'You never ran aground.',
      island: (n) => `Island ${n}`,
      towed: 'ran aground and the tugboat pulled it off with its cargo.',
      dropped: (n) => (n === 1 ? 'ran aground and left 1 crate.' : `ran aground and left ${n} crates.`),
      stuck: 'ran aground.',
      best: (route) => `A better route, in yellow dots: ${route}.`,
      bonus: 'Full cargo without running aground',
      next: 'Next question',
      summary: 'See the log'
    },
    facts: [
      'The Magdalena river rises in the Colombian Massif and flows into the Caribbean near Barranquilla.',
      'Draught is the part of a boat under water: the more cargo, the deeper it sits.',
      'The river carries sand that forms banks and moves them around, so depth has to be measured.',
      'Since the 19th century, paddle steamers have travelled up and down the Magdalena.',
      'Honda was a key port: its rapids forced cargo to be moved from one boat to another.',
      'The Cauca is the main tributary of the Magdalena.',
      'Santa Cruz de Mompox, on the riverside, is a World Heritage Site.',
      'Mompox is known for filigree, jewellery made of very fine metal threads.',
      'The Dique canal starts at Calamar and links the Magdalena with Cartagena bay.',
      'Wetlands take in the river floods and are home to fish, birds and manatees.'
    ],
    scene: {
      board: (port) => `The river towards ${port}: three islands, each with a north and a south channel.`,
      fog: 'A right answer opens the way',
      wrong: 'Fog on the river!',
      ready: 'The way opens!',
      heading: (port) => `Heading to ${port}`,
      ground: 'Aground on the sand!',
      towed: 'The tugboat pulls it off!',
      loaded: 'Crate on board!',
      full: 'Full cargo!',
      arrived: 'In port!',
      draft: (n) => `${n} m`
    },
    summary: {
      kicker: 'Voyage log',
      ranks: { 1: 'Master captain!', 2: 'Great steering', 3: 'A bumpy voyage', 4: 'Keep practising' },
      text: (n, total) => `You delivered ${n} of ${total} possible crates.`,
      log: 'Your ports',
      voyage: (n) => `Voyage ${n}`,
      stop: (port, n, best) => `${port}: ${n} of ${best}`,
      score: 'Score',
      firstTry: 'First try',
      cargo: 'Crates delivered',
      perfect: 'Full cargoes',
      grounded: 'Times aground',
      review: 'Review the questions',
      again: 'Set sail again'
    },
    live: { question: (at, question) => `Question ${at}: ${question}`, restart: 'New voyage.' },
    init: {
      play: 'Play',
      back: 'Back',
      start: 'Cast off!',
      rulesTitle: 'How to play',
      rules: [
        'Each correct answer opens a stretch of river. First time right, you see how deep every channel is.',
        'At each of the three islands choose the north or the south channel, and press “Set sail!”.',
        'The empty boat needs 1 m of water, plus 1 m for each crate on board.',
        'If a channel is shallower than needed, the boat runs aground and leaves all its cargo.',
        'Some channels have a dock with a crate: bring as many as you can into port.',
        `Every ${STREAK} first-try answers in a row bring a tugboat (up to ${MAX_TUGS}), which pulls you off the sand with your cargo.`
      ]
    }
  }
};
