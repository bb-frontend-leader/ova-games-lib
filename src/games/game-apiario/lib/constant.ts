import { BEES, SCORE, STREAK, VEILED } from './hive';

import type { Rank } from '../types/types';

export const FX = {
  harvest: ['#ffc933', '#f2a900', '#fff4cc', '#14110a'],
  party: ['#ffc933', '#f2a900', '#ff9ccf', '#c2b2ff', '#ffffff', '#14110a']
};

interface Texts {
  title: string;
  hud: { score: string; question: string; honey: string; bees: string };
  questionOf: (at: number, total: number) => string;
  reward: { first: string; retry: string };
  earn: { first: string; retry: string };
  answers: string;
  crossed: string;
  correct: string;
  streak: (bonus: number) => string;
  wrong: { title: string; chosen: string; text: string; next: string };
  plan: {
    title: string;
    clear: string;
    veiled: (n: number) => string;
    help: string;
    rule: string;
    keys: string;
  };
  cell: {
    name: (row: number, col: number) => string;
    nectar: (n: number) => string;
    none: string;
    capped: string;
    taken: string;
    bee: (n: number) => string;
    gain: (n: number, hidden: number) => string;
  };
  desk: {
    panal: (at: number, total: number) => string;
    bee: (at: number, size: number) => string;
    bees: string;
    choose: string;
    none: string;
    place: string;
    cappedNote: string;
    legend: {
      nectar: string;
      nectarHint: string;
      capped: string;
      cappedHint: string;
      taken: string;
      takenHint: string;
      reach: string;
      reachHint: string;
    };
  };
  report: {
    got: (n: number) => string;
    empty: string;
    panal: string;
    honey: (n: number, best: number) => string;
    perfect: string;
    best: (cells: string) => string;
    bonus: string;
    next: string;
    summary: string;
  };
  facts: string[];
  scene: {
    board: (panal: number, panals: number) => string;
    closed: string;
    wrong: string;
    clear: string;
    veiled: (n: number) => string;
    got: (n: number) => string;
    full: string;
    marked: string;
  };
  summary: {
    kicker: string;
    ranks: Record<Rank, string>;
    text: (n: number, total: number) => string;
    log: string;
    panal: (n: number, honey: number, best: number) => string;
    score: string;
    firstTry: string;
    honey: string;
    perfect: string;
    review: string;
    again: string;
  };
  live: { question: (at: number, question: string) => string; restart: string };
  init: { play: string; back: string; start: string; rulesTitle: string; rules: string[] };
}

export const i18n: Record<'es' | 'en', Texts> = {
  es: {
    title: 'El apiario',
    hud: { score: 'Puntos', question: 'Pregunta', honey: 'Miel', bees: 'Abejas' },
    questionOf: (at, total) => `Pregunta ${at} de ${total}`,
    reward: { first: 'Vale 20 puntos', retry: 'Vale 10 puntos' },
    earn: {
      first: 'Acierte a la primera y se destapa todo el panal.',
      retry: `Si acierta ahora, la cera seguirá tapando ${VEILED} celdas.`
    },
    answers: 'Respuestas',
    crossed: 'descartada',
    correct: '¡Correcto!',
    streak: (bonus) => `¡Racha de ${STREAK}! +${bonus}`,
    wrong: {
      title: '¡La colmena sigue cerrada!',
      chosen: 'Respondió',
      text: 'Esa respuesta no deja salir a la abeja: queda descartada y pierde la racha.',
      next: 'Intentar de nuevo'
    },
    plan: {
      title: 'Ponga la abeja',
      clear: 'El panal está destapado: se ve el néctar de todas las celdas.',
      veiled: (n) => `La cera tapa ${n} celdas y no se ve cuánto néctar tienen.`,
      help: 'Escoja una celda del panal y pulse «Poner la abeja». La abeja cosecha el néctar de su celda y de las seis vecinas.',
      rule: 'Una celda cosechada ya no da más néctar: conviene que las abejas no se pisen.',
      keys: 'Con teclado: Tab entra al panal y las flechas escogen la celda.'
    },
    cell: {
      name: (row, col) => `Fila ${row}, celda ${col}`,
      nectar: (n) => (n === 1 ? '1 gota de néctar' : `${n} gotas de néctar`),
      none: 'sin néctar',
      capped: 'tapada con cera, no se sabe su néctar',
      taken: 'ya cosechada',
      bee: (n) => `con la abeja ${n}`,
      gain: (n, hidden) => {
        const drops = n === 1 ? '1 gota' : `${n} gotas`;
        const covered = `${hidden} ${hidden === 1 ? 'celda tapada' : 'celdas tapadas'}`;

        if (hidden) return `cosecharía ${n ? `${drops} o más` : 'algo o nada'}, y hay ${covered} a su alcance`;

        return n ? `cosecharía ${drops}` : 'no cosecharía nada';
      }
    },
    desk: {
      panal: (at, total) => (total > 1 ? `Panal ${at} de ${total}` : 'El panal'),
      bee: (at, size) => `Abeja ${at} de ${size}`,
      bees: 'Abejas puestas',
      choose: 'Escoja una celda del panal.',
      none: 'Ninguna todavía',
      place: 'Poner la abeja',
      cappedNote: 'Las celdas con cera no dejan ver su néctar.',
      legend: {
        nectar: 'Néctar',
        nectarHint: 'Las gotas que da la celda',
        capped: 'Cera',
        cappedHint: 'No se ve lo que hay',
        taken: 'Cosechada',
        takenHint: 'Ya no da néctar',
        reach: 'Alcance',
        reachHint: 'Su celda y las seis vecinas'
      }
    },
    report: {
      got: (n) =>
        n === 0 ? 'No encontró néctar' : n === 1 ? 'La abeja cosechó 1 gota' : `La abeja cosechó ${n} gotas`,
      empty: 'Esa zona ya estaba cosechada o no tenía flores.',
      panal: '¡Panal cosechado!',
      honey: (n, best) => `Cosechó ${n} de ${best} gotas posibles.`,
      perfect: '¡La mejor cosecha posible!',
      best: (cells) => `Una mejor colocación, marcada con rombos: ${cells}.`,
      bonus: 'Mejor cosecha',
      next: 'Siguiente pregunta',
      summary: 'Ver el resumen'
    },
    facts: [
      'Las abejas obreras recogen néctar de las flores y lo transforman en miel dentro de la colmena.',
      'Cada celda del panal es un hexágono: esa forma aprovecha el espacio sin dejar huecos y gasta poca cera.',
      'Al buscar néctar, las abejas llevan polen de flor en flor: así ayudan a polinizar.',
      'Una colmena tiene una sola reina, que pone los huevos; las obreras hacen casi todo el trabajo.',
      'Con una danza, una abeja exploradora avisa a las demás dónde hay flores.',
      'En Colombia también hay abejas sin aguijón, como la angelita, que produce una miel muy apreciada.',
      'Las abejas ayudan a que den fruto cultivos como el aguacate y muchas frutas.',
      'La cera de los panales la fabrican las propias abejas con glándulas de su abdomen.',
      'Cuando la miel está lista, las abejas tapan las celdas con cera para guardarla.',
      'Sin abejas y otros polinizadores, buena parte de los alimentos que comemos sería más escasa.'
    ],
    scene: {
      board: (panal, panals) =>
        panals > 1
          ? `Panal ${panal} de ${panals}: diecinueve celdas hexagonales.`
          : 'El panal: diecinueve celdas hexagonales.',
      closed: 'Un acierto destapa el panal',
      wrong: 'La cera sigue cerrada',
      clear: '¡Panal destapado!',
      veiled: (n) => `Panal destapado, salvo ${n} celdas`,
      got: (n) => `+${n} ${n === 1 ? 'gota' : 'gotas'}`,
      full: '¡Panal cosechado!',
      marked: 'Mejor colocación'
    },
    summary: {
      kicker: 'Cuaderno del apiario',
      ranks: {
        1: '¡Apicultura de primera!',
        2: 'Muy buena cosecha',
        3: 'Cosecha regular',
        4: 'A seguir practicando'
      },
      text: (n, total) => `Cosechó ${n} de ${total} gotas posibles.`,
      log: 'Sus panales',
      panal: (n, honey, best) => `Panal ${n}: ${honey} de ${best}`,
      score: 'Puntos',
      firstTry: 'A la primera',
      honey: 'Miel cosechada',
      perfect: 'Mejores cosechas',
      review: 'Repasar las preguntas',
      again: 'Jugar de nuevo'
    },
    live: { question: (at, question) => `Pregunta ${at}: ${question}`, restart: 'Nuevo apiario.' },
    init: {
      play: 'Jugar',
      back: 'Volver',
      start: '¡Al panal!',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada respuesta correcta le da una abeja. Si acierta a la primera, se destapa todo el panal.',
        'Escoja una celda y pulse «Poner la abeja»: cosecha el néctar de esa celda y de las seis vecinas.',
        'Una celda cosechada ya no da más néctar: ponga las abejas de modo que no se pisen.',
        `Si falló antes, la cera tapa ${VEILED} celdas y no se ve cuánto néctar tienen.`,
        `Cada panal lleva hasta ${BEES} abejas. Al terminar, su miel se compara con la mejor cosecha posible (+${SCORE.perfect} puntos si la iguala).`,
        `Cada ${STREAK} aciertos seguidos a la primera dan un bono de ${SCORE.streak} puntos.`
      ]
    }
  },
  en: {
    title: 'The apiary',
    hud: { score: 'Score', question: 'Question', honey: 'Honey', bees: 'Bees' },
    questionOf: (at, total) => `Question ${at} of ${total}`,
    reward: { first: 'Worth 20 points', retry: 'Worth 10 points' },
    earn: {
      first: 'Get it right first time and the whole honeycomb opens.',
      retry: `Get it right now and wax will still cover ${VEILED} cells.`
    },
    answers: 'Answers',
    crossed: 'ruled out',
    correct: 'Correct!',
    streak: (bonus) => `${STREAK} in a row! +${bonus}`,
    wrong: {
      title: 'The hive is still shut!',
      chosen: 'You answered',
      text: 'That answer does not let the bee out: it is ruled out and your streak is over.',
      next: 'Try again'
    },
    plan: {
      title: 'Place the bee',
      clear: 'The honeycomb is open: you can see the nectar in every cell.',
      veiled: (n) => `Wax covers ${n} cells, so you cannot see how much nectar they hold.`,
      help: 'Choose a cell and press “Place the bee”. The bee collects the nectar of its cell and of the six neighbours.',
      rule: 'A harvested cell gives no more nectar: it pays to keep your bees from overlapping.',
      keys: 'With a keyboard: Tab enters the honeycomb and arrows choose the cell.'
    },
    cell: {
      name: (row, col) => `Row ${row}, cell ${col}`,
      nectar: (n) => (n === 1 ? '1 drop of nectar' : `${n} drops of nectar`),
      none: 'no nectar',
      capped: 'covered with wax, nectar unknown',
      taken: 'already harvested',
      bee: (n) => `with bee ${n}`,
      gain: (n, hidden) => {
        const drops = n === 1 ? '1 drop' : `${n} drops`;
        const covered = `${hidden} covered ${hidden === 1 ? 'cell is' : 'cells are'}`;

        if (hidden) return `would collect ${n ? `${drops} or more` : 'something or nothing'}, and ${covered} in reach`;

        return n ? `would collect ${drops}` : 'would collect nothing';
      }
    },
    desk: {
      panal: (at, total) => (total > 1 ? `Honeycomb ${at} of ${total}` : 'The honeycomb'),
      bee: (at, size) => `Bee ${at} of ${size}`,
      bees: 'Bees placed',
      choose: 'Choose a cell.',
      none: 'None yet',
      place: 'Place the bee',
      cappedNote: 'Cells with wax hide their nectar.',
      legend: {
        nectar: 'Nectar',
        nectarHint: 'The drops in the cell',
        capped: 'Wax',
        cappedHint: 'You cannot see inside',
        taken: 'Harvested',
        takenHint: 'No more nectar',
        reach: 'Reach',
        reachHint: 'Its cell and the six neighbours'
      }
    },
    report: {
      got: (n) => (n === 0 ? 'No nectar found' : n === 1 ? 'The bee collected 1 drop' : `The bee collected ${n} drops`),
      empty: 'That area was already harvested or had no flowers.',
      panal: 'Honeycomb harvested!',
      honey: (n, best) => `You collected ${n} of ${best} possible drops.`,
      perfect: 'The best harvest possible!',
      best: (cells) => `A better placement, marked with diamonds: ${cells}.`,
      bonus: 'Best harvest',
      next: 'Next question',
      summary: 'See the summary'
    },
    facts: [
      'Worker bees collect nectar from flowers and turn it into honey inside the hive.',
      'Every cell of the honeycomb is a hexagon: that shape uses space without gaps and takes little wax.',
      'While looking for nectar, bees carry pollen from flower to flower: that is how they pollinate.',
      'A hive has a single queen, who lays the eggs; the workers do almost all the work.',
      'With a dance, a scout bee tells the others where the flowers are.',
      'Colombia also has stingless bees, such as the angelita, which makes a much-prized honey.',
      'Bees help crops such as avocado and many fruits to bear fruit.',
      'Honeycomb wax is made by the bees themselves, with glands in their abdomen.',
      'When the honey is ready, bees cap the cells with wax to keep it.',
      'Without bees and other pollinators, much of the food we eat would be scarcer.'
    ],
    scene: {
      board: (panal, panals) =>
        panals > 1
          ? `Honeycomb ${panal} of ${panals}: nineteen hexagonal cells.`
          : 'The honeycomb: nineteen hexagonal cells.',
      closed: 'A right answer opens the honeycomb',
      wrong: 'The wax is still shut',
      clear: 'Honeycomb open!',
      veiled: (n) => `Honeycomb open, except ${n} cells`,
      got: (n) => `+${n} ${n === 1 ? 'drop' : 'drops'}`,
      full: 'Honeycomb harvested!',
      marked: 'Best placement'
    },
    summary: {
      kicker: 'Apiary notebook',
      ranks: { 1: 'First-class beekeeping!', 2: 'A very good harvest', 3: 'A fair harvest', 4: 'Keep practising' },
      text: (n, total) => `You collected ${n} of ${total} possible drops.`,
      log: 'Your honeycombs',
      panal: (n, honey, best) => `Honeycomb ${n}: ${honey} of ${best}`,
      score: 'Score',
      firstTry: 'First try',
      honey: 'Honey collected',
      perfect: 'Best harvests',
      review: 'Review the questions',
      again: 'Play again'
    },
    live: { question: (at, question) => `Question ${at}: ${question}`, restart: 'New apiary.' },
    init: {
      play: 'Play',
      back: 'Back',
      start: 'To the honeycomb!',
      rulesTitle: 'How to play',
      rules: [
        'Each correct answer gives you a bee. First time right, the whole honeycomb opens.',
        'Choose a cell and press “Place the bee”: it collects the nectar of that cell and the six neighbours.',
        'A harvested cell gives no more nectar: place your bees so they do not overlap.',
        `If you missed before, wax covers ${VEILED} cells and you cannot see how much nectar they hold.`,
        `Each honeycomb takes up to ${BEES} bees. At the end, your honey is compared with the best harvest possible (+${SCORE.perfect} points if you match it).`,
        `Every ${STREAK} first-try answers in a row give a ${SCORE.streak}-point bonus.`
      ]
    }
  }
};
