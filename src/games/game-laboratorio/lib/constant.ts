import { NEAR, POURS, SCORE, STREAK } from './lab';

import type { Outcome, Rank } from '../types/types';

export const FX = {
  mix: ['#5eead4', '#e879f9', '#bef264', '#ffffff'],
  party: ['#5eead4', '#e879f9', '#bef264', '#fbbf24', '#ffffff', '#a78bfa']
};

interface Texts {
  title: string;
  hud: { score: string; question: string; exact: string; experiment: string };
  questionOf: (at: number, total: number) => string;
  reward: { first: string; retry: string };
  earn: { first: string; retry: string };
  answers: string;
  crossed: string;
  correct: string;
  streak: (bonus: number) => string;
  wrong: { title: string; chosen: string; text: string; next: string };
  pour: { title: string; guided: string; unguided: string; help: string; rule: string; keys: string };
  desk: {
    experiment: (at: number, total: number) => string;
    pourOf: (at: number, size: number) => string;
    pipettes: string;
    target: string;
    level: string;
    left: string;
    ml: (n: number) => string;
    missing: (rest: number, pours: number) => string;
    pour: (dose: number) => string;
    would: (level: number) => string;
    reaches: string;
    stuck: string;
    poured: (dose: number) => string;
    wait: string;
  };
  report: {
    title: (dose: number) => string;
    poured: (dose: number, from: number, to: number) => string;
    nextPour: (rest: number, pours: number) => string;
    onMark: (pours: number) => string;
    past: (gap: number) => string;
    outcome: Record<Outcome, { title: string; text: (gap: number) => string }>;
    near: string;
    bonus: string;
    next: string;
    nextExperiment: string;
    summary: string;
  };
  facts: string[];
  scene: {
    label: (level: number, target: number) => string;
    mark: (target: number) => string;
    now: (level: number) => string;
    idle: string;
    wrong: string;
    choose: string;
    pouring: (dose: number) => string;
    exact: string;
    short: string;
    over: string;
  };
  summary: {
    kicker: string;
    ranks: Record<Rank, string>;
    text: (exact: number, experiments: number) => string;
    log: string;
    trial: (n: number, level: number, target: number) => string;
    score: string;
    firstTry: string;
    exact: string;
    gap: string;
    review: string;
    again: string;
  };
  live: { question: (at: number, question: string) => string; restart: string };
  init: { play: string; back: string; start: string; rulesTitle: string; rules: string[] };
}

export const i18n: Record<'es' | 'en', Texts> = {
  es: {
    title: 'El laboratorio',
    hud: { score: 'Puntos', question: 'Pregunta', exact: 'Perfectas', experiment: 'Experimento' },
    questionOf: (at, total) => `Pregunta ${at} de ${total}`,
    reward: { first: 'Vale 20 puntos', retry: 'Vale 10 puntos' },
    earn: {
      first: 'Acierte a la primera y las pipetas le dirán si todavía se llega a la marca.',
      retry: 'Si acierta ahora, tendrá que calcular usted solo si se llega a la marca.'
    },
    answers: 'Respuestas',
    crossed: 'descartada',
    correct: '¡Correcto!',
    streak: (bonus) => `¡Racha de ${STREAK}! +${bonus}`,
    wrong: {
      title: '¡La pipeta se atascó!',
      chosen: 'Respondió',
      text: 'Esa respuesta no destapa la pipeta: queda descartada y pierde la racha.',
      next: 'Intentar de nuevo'
    },
    pour: {
      title: 'Escoja la pipeta',
      guided: 'Las pipetas indican si con ellas todavía se llega a la marca.',
      unguided: 'Esta vez nadie le dice si se llega a la marca: calcule usted.',
      help: 'Cada pipeta vierte su cantidad en el matraz. Con los vertidos del experimento debe dejar el nivel justo en la marca de meta.',
      rule: 'Si se queda corto, la reacción es lenta; si se pasa de la marca, la mezcla se desborda.',
      keys: 'Con teclado: Tab pasa de una pipeta a otra.'
    },
    desk: {
      experiment: (at, total) => (total > 1 ? `Experimento ${at} de ${total}` : 'El experimento'),
      pourOf: (at, size) => `Vertido ${at} de ${size}`,
      pipettes: 'Pipetas',
      target: 'Meta',
      level: 'Nivel',
      left: 'Falta',
      ml: (n) => `${n}\u00a0mL`,
      missing: (rest, pours) => {
        const left = pours === 1 ? '1 vertido' : `${pours} vertidos`;

        if (pours === 0) {
          return rest === 0
            ? 'nada: el nivel está en la marca'
            : rest > 0
              ? `${rest}\u00a0mL: quedó corto`
              : `se pasó ${-rest}\u00a0mL de la marca`;
        }

        if (rest > 0) return `${rest}\u00a0mL en ${left}`;

        return rest === 0 ? `nada: ya está en la marca, con ${left} por hacer` : `se pasó ${-rest}\u00a0mL de la marca`;
      },
      pour: (dose) => `Verter ${dose}\u00a0mL`,
      would: (level) => `Quedaría en ${level}\u00a0mL`,
      reaches: 'Aún se llega a la marca',
      stuck: 'Ya no se llega a la marca',
      poured: (dose) => `${dose} mL`,
      wait: 'Acierte la pregunta para tomar una pipeta.'
    },
    report: {
      title: (dose) => `Vertió ${dose} mL`,
      poured: (dose, from, to) => `Vertió ${dose} mL: el nivel pasó de ${from} a ${to} mL.`,
      nextPour: (rest, pours) => `Faltan ${rest} mL en ${pours === 1 ? '1 vertido' : `${pours} vertidos`}.`,
      onMark: (pours) =>
        `El nivel ya está en la marca, pero aún quedan ${pours === 1 ? '1 vertido' : `${pours} vertidos`}.`,
      past: (gap) => `Ya se pasó ${gap} mL de la marca.`,
      outcome: {
        exact: {
          title: '¡Reacción perfecta!',
          text: () => 'El nivel quedó justo en la marca y el líquido brilla.'
        },
        short: {
          title: 'Reacción lenta',
          text: (gap) => `El nivel quedó ${gap} mL por debajo de la marca: la reacción no termina.`
        },
        over: {
          title: '¡Se desbordó!',
          text: (gap) => `El nivel se pasó ${gap} mL de la marca: la mezcla burbujea y rebosa.`
        }
      },
      near: `A menos de ${NEAR} mL de la marca todavía suma puntos.`,
      bonus: 'Nivel exacto',
      next: 'Siguiente pregunta',
      nextExperiment: 'Siguiente experimento',
      summary: 'Ver el cuaderno'
    },
    facts: [
      'La pipeta sirve para medir y pasar pequeños volúmenes de líquido con precisión.',
      'El matraz Erlenmeyer tiene el cuello angosto para que el líquido no salpique al agitarlo.',
      'El agua es una molécula de dos átomos de hidrógeno y uno de oxígeno: H₂O.',
      'El pH indica qué tan ácida o básica es una disolución; el agua pura tiene pH 7.',
      'En una reacción química unas sustancias se transforman en otras: puede cambiar el color o salir un gas.',
      'La curva que forma un líquido en un tubo se llama menisco y se lee por su parte baja.',
      'La tabla periódica ordena los elementos por su número atómico.',
      'Una disolución es una mezcla en la que el soluto se reparte parejo en el disolvente.',
      'Medir con cuidado importa: una pequeña diferencia puede cambiar el resultado de un experimento.',
      'En el laboratorio se usan bata, gafas y guantes para protegerse.'
    ],
    scene: {
      label: (level, target) => `El matraz tiene ${level} mL y la marca está en ${target} mL.`,
      mark: (target) => `Meta ${target} mL`,
      now: (level) => `Nivel ${level} mL`,
      idle: 'Un acierto destapa una pipeta',
      wrong: 'La pipeta sigue atascada',
      choose: 'Escoja la pipeta',
      pouring: (dose) => `Vertiendo ${dose} mL`,
      exact: '¡Reacción perfecta!',
      short: 'Reacción lenta: faltó',
      over: '¡Se desbordó!'
    },
    summary: {
      kicker: 'Cuaderno de laboratorio',
      ranks: {
        1: '¡Química de primera!',
        2: 'Muy buen pulso',
        3: 'Pulso regular',
        4: 'A seguir practicando'
      },
      text: (exact, experiments) => `Dejó ${exact} de ${experiments} matraces justo en la marca.`,
      log: 'Sus experimentos',
      trial: (n, level, target) => `Experimento ${n}: ${level} de ${target} mL`,
      score: 'Puntos',
      firstTry: 'A la primera',
      exact: 'Reacciones perfectas',
      gap: 'Diferencia total',
      review: 'Repasar las preguntas',
      again: 'Jugar de nuevo'
    },
    live: { question: (at, question) => `Pregunta ${at}: ${question}`, restart: 'Nuevo laboratorio.' },
    init: {
      play: 'Jugar',
      back: 'Volver',
      start: '¡Al laboratorio!',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada experimento tiene un matraz con una marca de meta, por ejemplo 35 mL.',
        'Cada respuesta correcta le da un vertido: escoja una pipeta de 5, 10 o 20 mL y viértala en el matraz.',
        `Cada experimento lleva hasta ${POURS} vertidos. Al terminar, el nivel debe quedar justo en la marca.`,
        'Si acierta a la primera, las pipetas le avisan si todavía se llega a la marca. Si falló antes, tendrá que calcularlo usted.',
        `Reacción perfecta: +${SCORE.exact} puntos. A menos de ${NEAR} mL de la marca: +${SCORE.near} puntos.`,
        `Cada ${STREAK} aciertos seguidos a la primera dan un bono de ${SCORE.streak} puntos.`
      ]
    }
  },
  en: {
    title: 'The laboratory',
    hud: { score: 'Score', question: 'Question', exact: 'Perfect', experiment: 'Experiment' },
    questionOf: (at, total) => `Question ${at} of ${total}`,
    reward: { first: 'Worth 20 points', retry: 'Worth 10 points' },
    earn: {
      first: 'Get it right first time and the pipettes will tell you whether the mark can still be reached.',
      retry: 'Get it right now and you will have to work out for yourself whether the mark can be reached.'
    },
    answers: 'Answers',
    crossed: 'ruled out',
    correct: 'Correct!',
    streak: (bonus) => `${STREAK} in a row! +${bonus}`,
    wrong: {
      title: 'The pipette is jammed!',
      chosen: 'You answered',
      text: 'That answer does not free the pipette: it is ruled out and your streak is over.',
      next: 'Try again'
    },
    pour: {
      title: 'Choose a pipette',
      guided: 'The pipettes tell you whether the mark can still be reached with them.',
      unguided: 'This time nobody tells you whether the mark can be reached: work it out yourself.',
      help: 'Each pipette pours its amount into the flask. With the pours of the experiment you must leave the level exactly on the target mark.',
      rule: 'If you fall short the reaction is slow; if you go past the mark the mixture overflows.',
      keys: 'With a keyboard: Tab moves from one pipette to the next.'
    },
    desk: {
      experiment: (at, total) => (total > 1 ? `Experiment ${at} of ${total}` : 'The experiment'),
      pourOf: (at, size) => `Pour ${at} of ${size}`,
      pipettes: 'Pipettes',
      target: 'Target',
      level: 'Level',
      left: 'Missing',
      ml: (n) => `${n}\u00a0mL`,
      missing: (rest, pours) => {
        const left = pours === 1 ? '1 pour' : `${pours} pours`;

        if (pours === 0) {
          return rest === 0
            ? 'nothing: the level is on the mark'
            : rest > 0
              ? `${rest}\u00a0mL: it fell short`
              : `${-rest}\u00a0mL past the mark`;
        }

        if (rest > 0) return `${rest}\u00a0mL in ${left}`;

        return rest === 0 ? `nothing: it is on the mark, with ${left} to go` : `${-rest}\u00a0mL past the mark`;
      },
      pour: (dose) => `Pour ${dose}\u00a0mL`,
      would: (level) => `It would reach ${level}\u00a0mL`,
      reaches: 'The mark can still be reached',
      stuck: 'The mark can no longer be reached',
      poured: (dose) => `${dose} mL`,
      wait: 'Answer the question to take a pipette.'
    },
    report: {
      title: (dose) => `You poured ${dose} mL`,
      poured: (dose, from, to) => `You poured ${dose} mL: the level went from ${from} to ${to} mL.`,
      nextPour: (rest, pours) => `${rest} mL missing in ${pours === 1 ? '1 pour' : `${pours} pours`}.`,
      onMark: (pours) =>
        `The level is on the mark, but ${pours === 1 ? '1 pour is' : `${pours} pours are`} still to go.`,
      past: (gap) => `You are already ${gap} mL past the mark.`,
      outcome: {
        exact: {
          title: 'Perfect reaction!',
          text: () => 'The level is exactly on the mark and the liquid glows.'
        },
        short: {
          title: 'Slow reaction',
          text: (gap) => `The level is ${gap} mL below the mark: the reaction does not finish.`
        },
        over: {
          title: 'It overflowed!',
          text: (gap) => `The level went ${gap} mL past the mark: the mixture bubbles over.`
        }
      },
      near: `Within ${NEAR} mL of the mark still earns points.`,
      bonus: 'Exact level',
      next: 'Next question',
      nextExperiment: 'Next experiment',
      summary: 'See the notebook'
    },
    facts: [
      'A pipette measures and moves small volumes of liquid precisely.',
      'The Erlenmeyer flask has a narrow neck so the liquid does not splash when swirled.',
      'Water is a molecule of two hydrogen atoms and one oxygen atom: H₂O.',
      'pH shows how acidic or basic a solution is; pure water has a pH of 7.',
      'In a chemical reaction some substances turn into others: the colour may change or a gas may come off.',
      'The curve a liquid forms in a tube is called the meniscus and is read from its lower part.',
      'The periodic table lists the elements by atomic number.',
      'A solution is a mixture in which the solute is spread evenly through the solvent.',
      'Careful measuring matters: a small difference can change the result of an experiment.',
      'In the laboratory people wear a lab coat, goggles and gloves to protect themselves.'
    ],
    scene: {
      label: (level, target) => `The flask holds ${level} mL and the mark is at ${target} mL.`,
      mark: (target) => `Target ${target} mL`,
      now: (level) => `Level ${level} mL`,
      idle: 'A right answer frees a pipette',
      wrong: 'The pipette is still jammed',
      choose: 'Choose a pipette',
      pouring: (dose) => `Pouring ${dose} mL`,
      exact: 'Perfect reaction!',
      short: 'Slow reaction: short by',
      over: 'It overflowed!'
    },
    summary: {
      kicker: 'Laboratory notebook',
      ranks: { 1: 'First-class chemistry!', 2: 'A very steady hand', 3: 'A fair hand', 4: 'Keep practising' },
      text: (exact, experiments) => `You left ${exact} of ${experiments} flasks exactly on the mark.`,
      log: 'Your experiments',
      trial: (n, level, target) => `Experiment ${n}: ${level} of ${target} mL`,
      score: 'Score',
      firstTry: 'First try',
      exact: 'Perfect reactions',
      gap: 'Total difference',
      review: 'Review the questions',
      again: 'Play again'
    },
    live: { question: (at, question) => `Question ${at}: ${question}`, restart: 'New laboratory.' },
    init: {
      play: 'Play',
      back: 'Back',
      start: 'To the laboratory!',
      rulesTitle: 'How to play',
      rules: [
        'Each experiment has a flask with a target mark, for example 35 mL.',
        'Each correct answer gives you one pour: choose a 5, 10 or 20 mL pipette and pour it into the flask.',
        `Each experiment takes up to ${POURS} pours. At the end, the level must be exactly on the mark.`,
        'If you get it right first time, the pipettes tell you whether the mark can still be reached. If you missed before, you have to work it out.',
        `Perfect reaction: +${SCORE.exact} points. Within ${NEAR} mL of the mark: +${SCORE.near} points.`,
        `Every ${STREAK} first-try answers in a row give a ${SCORE.streak}-point bonus.`
      ]
    }
  }
};
