import type { Mode, Rank, Throw, TrickId } from '../types/types';

export const FX_COLORS = ['#e0412f', '#12a5a0', '#ffc53d', '#ffffff', '#7a4bd6'];

export const i18n = {
  es: {
    title: 'El trompo',
    hud: { score: 'Puntos', question: 'Pregunta', spin: 'Giro', tricks: 'Trucos' },
    modes: { pulse: 'Con pulso', calm: 'Sin pulso' } satisfies Record<Mode, string>,
    throws: { clean: '¡Tiro limpio!', good: 'Buen tiro', weak: 'Tiro flojo' } satisfies Record<Throw, string>,
    zones: { clean: 'Limpio', good: 'Bueno', weak: 'Flojo' } satisfies Record<Throw, string>,
    tricks: {
      sleep: 'La dormida',
      palm: 'A la mano',
      swing: 'El columpio',
      walk: 'El paseo'
    } satisfies Record<TrickId, string>,
    shouts: {
      sleep: '¡Se durmió!',
      palm: '¡A la mano!',
      swing: '¡El columpio!',
      walk: '¡De paseo!'
    } satisfies Record<TrickId, string>,
    questionOf: (at: number, total: number) => `Pregunta ${at} de ${total}`,
    prize: '1 tiro',
    answers: 'Respuestas',
    crossed: 'descartada',
    earn: 'Responda bien para ganar un tiro de trompo.',
    correct: '¡Correcto!',
    wrong: {
      banner: '¡Se enredó la pita!',
      title: '¡Se enredó la pita!',
      chosen: 'Respondió',
      back: 'Esa respuesta queda descartada. Pierde la racha de respuestas y esta pregunta dará menos puntos.',
      next: 'Desenredar y volver a intentar'
    },
    ready: {
      title: '¡A bailar el trompo!',
      how: {
        pulse: 'Lance cuando la aguja pase por el centro.',
        calm: 'Sin aguja: siempre sale un buen tiro.'
      } satisfies Record<Mode, string>,
      mode: 'Cómo lanzar',
      start: { pulse: 'Enrollar la pita', calm: 'Lanzar el trompo' } satisfies Record<Mode, string>,
      wax: (extra: number) => `Punta encerada: +${extra} de giro`,
      request: (trick: string, extra: number) => `El parche pide: ${trick} (+${extra})`,
      stopped: 'Trompo guardado. Puede lanzar cuando quiera.',
      announce: 'Enrolla la pita. Lance cuando la aguja pase por el centro.'
    },
    aim: {
      title: '¡Lance!',
      throw: '¡Lanzar!',
      stop: 'Guardar el trompo',
      flight: '¡Va el trompo!'
    },
    dance: {
      title: 'Haga sus trucos',
      help: 'Cada truco necesita giro y gasta una parte. Piense el orden.',
      spin: 'Giro',
      group: 'Trucos',
      needs: (needs: number, cost: number) => `Pide ${needs} · gasta ${cost}`,
      done: 'Hecho',
      short: (needs: number) => `Falta giro: pide ${needs}`,
      request: (extra: number) => `Parche +${extra}`,
      start: (spin: number, trick: string) => `El trompo baila con ${spin} de giro. El parche pide: ${trick}.`,
      did: (trick: string, points: number, spin: number) => `${trick}, +${points}. Le queda ${spin} de giro.`
    },
    result: {
      full: '¡Función completa!',
      end: 'Se acostó el trompo',
      tricks: (n: number) => (n === 1 ? 'Hizo 1 truco' : `Hizo ${n} trucos`),
      pleased: 'El parche quedó contento.',
      bonus: (n: number) => `Incluye ${n} por hacer los cuatro.`
    },
    next: 'Siguiente pregunta',
    finish: 'Ver el resultado',
    progress: (tricks: number, full: number) =>
      `Trucos: ${tricks}. ${full === 1 ? '1 función completa' : `${full} funciones completas`}`,
    live: {
      question: (at: number, text: string) => `Pregunta ${at}. ${text}`,
      restart: 'Empieza una partida nueva.'
    },
    summary: {
      kicker: 'Se guardó el trompo',
      ranks: {
        1: '¡Rey del trompo!',
        2: '¡Qué buena pita!',
        3: '¡Ya lo hace bailar!',
        4: '¡A seguir enrollando!'
      } satisfies Record<Rank, string>,
      text: (total: number) => `Respondió las ${total} preguntas.`,
      score: 'Puntos',
      firstTry: 'Al primer intento',
      tricks: 'Trucos',
      full: 'Funciones completas',
      clean: 'Tiros limpios',
      attempts: 'Respuestas dadas',
      review: 'Repasar las respuestas',
      again: 'Jugar otra vez'
    },
    init: {
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada respuesta correcta le da un tiro de trompo.',
        'Enrolle la pita y lance cuando la aguja pase por el centro: entre más limpio el tiro, más giro. La barra espaciadora y Enter también sirven.',
        'Con el trompo bailando, haga trucos. Cada uno pide un mínimo de giro y gasta una parte.',
        'Piense el orden: los trucos que más piden van primero.',
        'El truco que pide el parche da puntos extra, y hacer los cuatro, todavía más.',
        'Con tres respuestas correctas seguidas se encera la punta y el trompo gira más.',
        'Si prefiere no medir el pulso, elija «Sin pulso».',
        'Si se equivoca, se enreda la pita: esa respuesta queda descartada.',
        'Teclas: 1 a 4 para responder y para elegir los trucos.'
      ],
      back: 'Volver',
      start: '¡A jugar!'
    }
  },
  en: {
    title: 'The spinning top',
    hud: { score: 'Score', question: 'Question', spin: 'Spin', tricks: 'Tricks' },
    modes: { pulse: 'Timed throw', calm: 'No timing' } satisfies Record<Mode, string>,
    throws: { clean: 'Clean throw!', good: 'Good throw', weak: 'Weak throw' } satisfies Record<Throw, string>,
    zones: { clean: 'Clean', good: 'Good', weak: 'Weak' } satisfies Record<Throw, string>,
    tricks: {
      sleep: 'The sleeper',
      palm: 'On the palm',
      swing: 'The swing',
      walk: 'The walk'
    } satisfies Record<TrickId, string>,
    shouts: {
      sleep: 'Fast asleep!',
      palm: 'On the palm!',
      swing: 'The swing!',
      walk: 'Out for a walk!'
    } satisfies Record<TrickId, string>,
    questionOf: (at: number, total: number) => `Question ${at} of ${total}`,
    prize: '1 throw',
    answers: 'Answers',
    crossed: 'ruled out',
    earn: 'Answer correctly to earn a throw.',
    correct: 'Correct!',
    wrong: {
      banner: 'The string got tangled!',
      title: 'The string got tangled!',
      chosen: 'You answered',
      back: 'That answer is ruled out. You lose your answer streak and this question will give fewer points.',
      next: 'Untangle it and try again'
    },
    ready: {
      title: 'Time to spin!',
      how: {
        pulse: 'Throw when the needle crosses the centre.',
        calm: 'No needle: you always get a good throw.'
      } satisfies Record<Mode, string>,
      mode: 'How to throw',
      start: { pulse: 'Wind the string', calm: 'Throw the top' } satisfies Record<Mode, string>,
      wax: (extra: number) => `Waxed tip: +${extra} spin`,
      request: (trick: string, extra: number) => `Your friends ask for: ${trick} (+${extra})`,
      stopped: 'Top put away. Throw whenever you like.',
      announce: 'Winding the string. Throw when the needle crosses the centre.'
    },
    aim: {
      title: 'Throw!',
      throw: 'Throw!',
      stop: 'Put the top away',
      flight: 'There it goes!'
    },
    dance: {
      title: 'Do your tricks',
      help: 'Every trick needs spin and uses some of it. Plan the order.',
      spin: 'Spin',
      group: 'Tricks',
      needs: (needs: number, cost: number) => `Needs ${needs} · uses ${cost}`,
      done: 'Done',
      short: (needs: number) => `Not enough spin: needs ${needs}`,
      request: (extra: number) => `Friends +${extra}`,
      start: (spin: number, trick: string) => `The top spins with ${spin}. Your friends ask for: ${trick}.`,
      did: (trick: string, points: number, spin: number) => `${trick}, +${points}. ${spin} spin left.`
    },
    result: {
      full: 'Full show!',
      end: 'The top lay down',
      tricks: (n: number) => (n === 1 ? 'You did 1 trick' : `You did ${n} tricks`),
      pleased: 'Your friends loved it.',
      bonus: (n: number) => `Includes ${n} for doing all four.`
    },
    next: 'Next question',
    finish: 'See the result',
    progress: (tricks: number, full: number) =>
      `Tricks: ${tricks}. ${full === 1 ? '1 full show' : `${full} full shows`}`,
    live: {
      question: (at: number, text: string) => `Question ${at}. ${text}`,
      restart: 'A new game begins.'
    },
    summary: {
      kicker: 'The top is put away',
      ranks: {
        1: 'Spinning top champion!',
        2: 'Great string work!',
        3: 'You can make it dance!',
        4: 'Keep winding!'
      } satisfies Record<Rank, string>,
      text: (total: number) => `You answered all ${total} questions.`,
      score: 'Score',
      firstTry: 'First try',
      tricks: 'Tricks',
      full: 'Full shows',
      clean: 'Clean throws',
      attempts: 'Answers given',
      review: 'Review the answers',
      again: 'Play again'
    },
    init: {
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Every right answer gives you one throw.',
        'Wind the string and throw when the needle crosses the centre: the cleaner the throw, the more spin. Space and Enter work too.',
        'While the top spins, do tricks. Each one needs some spin and uses part of it.',
        'Plan the order: the most demanding tricks go first.',
        'The trick your friends ask for gives extra points, and doing all four gives even more.',
        'Three right answers in a row wax the tip, so the top spins longer.',
        'If you would rather not time your throw, choose “No timing”.',
        'If you get it wrong the string tangles: that answer is ruled out.',
        'Keys: 1 to 4 to answer and to pick tricks.'
      ],
      back: 'Back',
      start: 'Let’s play!'
    }
  }
};
