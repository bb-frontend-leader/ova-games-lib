import type { Mode, Rank, TrickId } from '../types/types';

export const FX_COLORS = ['#ffd95a', '#ff7a5c', '#4fc3f7', '#8bd66a', '#ffffff'];

export const i18n = {
  es: {
    title: 'La coca',
    hud: { score: 'Puntos', question: 'Pregunta', catches: 'Encajadas', streak: 'Seguidas' },
    tricks: {
      single: 'Sencilla',
      double: 'Doble',
      world: 'Vuelta al mundo'
    } satisfies Record<TrickId, string>,
    modes: { rhythm: 'Con ritmo', calm: 'Sin ritmo' } satisfies Record<Mode, string>,
    modeHelp: {
      rhythm: 'La bola se mece: jale cuando pase por la franja amarilla.',
      calm: 'Sin tiempos: elija la jugada y la bola sale de una, con la probabilidad que ve.'
    } satisfies Record<Mode, string>,
    questionOf: (at: number, total: number) => `Pregunta ${at} de ${total}`,
    prize: '1 lanzamiento',
    answers: 'Respuestas',
    crossed: 'descartada',
    earn: 'Responda bien para lanzar la coca.',
    correct: '¡Correcto!',
    wrong: {
      banner: '¡Se enredó la pita!',
      title: '¡Se enredó la pita!',
      chosen: 'Respondió',
      back: 'Esa respuesta queda descartada. Pierde la racha de respuestas y esta pregunta dará menos puntos.',
      next: 'Desenredar y volver a intentar'
    },
    aim: {
      title: 'Elija la jugada',
      how: 'Entre más difícil la jugada, más puntos si la bola encaja.',
      mode: 'Forma de lanzar',
      tricks: 'Jugadas',
      beats: (count: number) => (count === 1 ? '1 golpe de ritmo' : `${count} golpes de ritmo`),
      odds: (percent: number) => `Encaja ${percent} de cada 100`,
      points: (count: number) => `+${count}`,
      streak: (bonus: number) => `Va en seguidilla: si encaja, suma ${bonus} más.`,
      steady: 'Pulso firme: es más fácil encajar en este lanzamiento.',
      stopped: 'La bola se quedó quieta. Cuando quiera, elija la jugada otra vez.'
    },
    swing: {
      title: (trick: string) => `Jugada: ${trick}`,
      how: 'Presione «¡Jale!» cuando la bola pase por la franja amarilla. También sirven la barra espaciadora y Enter.',
      pull: '¡Jale!',
      stop: 'Dejar quieta la bola',
      beat: (at: number, total: number) => `Golpe ${at} de ${total}`,
      good: (left: number) => (left === 1 ? '¡Bien! Falta 1 golpe.' : `¡Bien! Faltan ${left} golpes.`),
      start: (count: number) => (count === 1 ? 'La bola se mece. Un golpe.' : `La bola se mece. ${count} golpes.`)
    },
    flight: { title: '¡Va la bola!' },
    result: {
      caught: '¡Encajó!',
      world: '¡Vuelta al mundo!',
      missed: '¡Por poquito!',
      early: '¡Fuera de ritmo!',
      caughtText: (trick: string) => `${trick}: la bola quedó en el palo.`,
      missedText: (trick: string) => `${trick}: la bola no encajó. La seguidilla vuelve a cero.`,
      bonus: (bonus: number) => `Incluye ${bonus} por la seguidilla.`
    },
    next: 'Siguiente pregunta',
    finish: 'Ver el resultado',
    progress: (catches: number, throws: number) =>
      throws
        ? `Encajadas: ${catches} de ${throws} ${throws === 1 ? 'lanzamiento' : 'lanzamientos'}`
        : 'Todavía no ha lanzado',
    live: {
      question: (at: number, text: string) => `Pregunta ${at}. ${text}`,
      restart: 'Empieza un recreo nuevo.'
    },
    summary: {
      kicker: 'Se acabó el recreo',
      ranks: {
        1: '¡Campeón de la coca!',
        2: '¡Qué buen pulso!',
        3: '¡Buen recreo!',
        4: '¡Recreo cumplido!'
      } satisfies Record<Rank, string>,
      text: (total: number) => `Respondió las ${total} preguntas.`,
      score: 'Puntos',
      firstTry: 'Al primer intento',
      catches: 'Encajadas',
      streak: 'Mejor seguidilla',
      worlds: 'Vueltas al mundo',
      attempts: 'Respuestas dadas',
      review: 'Repasar las respuestas',
      again: 'Jugar otro recreo'
    },
    init: {
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada respuesta correcta le da un lanzamiento.',
        'Elija la jugada: Sencilla, Doble o Vuelta al mundo. La más difícil da más puntos.',
        'Con ritmo: la bola se mece y usted jala cuando pase por la franja amarilla, una vez por cada golpe.',
        'Sin ritmo: no hay tiempos; la bola sale de una con la probabilidad que ve.',
        'Encajar seguido suma puntos extra.',
        'Tres respuestas correctas seguidas dan pulso firme: es más fácil encajar.',
        'Si se equivoca, se enreda la pita: esa respuesta queda descartada.',
        'Teclas: 1 a 4 (o la letra) para responder.'
      ],
      back: 'Volver',
      start: '¡A jugar!'
    }
  },
  en: {
    title: 'Cup and ball',
    hud: { score: 'Score', question: 'Question', catches: 'Catches', streak: 'In a row' },
    tricks: {
      single: 'Simple',
      double: 'Double',
      world: 'Around the world'
    } satisfies Record<TrickId, string>,
    modes: { rhythm: 'With rhythm', calm: 'No rhythm' } satisfies Record<Mode, string>,
    modeHelp: {
      rhythm: 'The ball swings: pull when it crosses the yellow band.',
      calm: 'No timing: pick a trick and the ball goes at once, with the odds you see.'
    } satisfies Record<Mode, string>,
    questionOf: (at: number, total: number) => `Question ${at} of ${total}`,
    prize: '1 throw',
    answers: 'Answers',
    crossed: 'ruled out',
    earn: 'Answer right to throw the ball.',
    correct: 'Correct!',
    wrong: {
      banner: 'Tangled string!',
      title: 'The string got tangled!',
      chosen: 'You answered',
      back: 'That answer is ruled out. You lose your answer streak and this question will give fewer points.',
      next: 'Untangle and try again'
    },
    aim: {
      title: 'Pick a trick',
      how: 'The harder the trick, the more points if the ball lands.',
      mode: 'Way of throwing',
      tricks: 'Tricks',
      beats: (count: number) => (count === 1 ? '1 beat' : `${count} beats`),
      odds: (percent: number) => `Lands ${percent} out of 100`,
      points: (count: number) => `+${count}`,
      streak: (bonus: number) => `You are on a roll: land it for ${bonus} extra.`,
      steady: 'Steady hand: this throw is easier to land.',
      stopped: 'The ball came to rest. Pick a trick again whenever you like.'
    },
    swing: {
      title: (trick: string) => `Trick: ${trick}`,
      how: 'Press “Pull!” when the ball crosses the yellow band. The space bar and Enter work too.',
      pull: 'Pull!',
      stop: 'Rest the ball',
      beat: (at: number, total: number) => `Beat ${at} of ${total}`,
      good: (left: number) => (left === 1 ? 'Nice! 1 beat to go.' : `Nice! ${left} beats to go.`),
      start: (count: number) =>
        count === 1 ? 'The ball is swinging. One beat.' : `The ball is swinging. ${count} beats.`
    },
    flight: { title: 'There goes the ball!' },
    result: {
      caught: 'Landed!',
      world: 'Around the world!',
      missed: 'So close!',
      early: 'Off the beat!',
      caughtText: (trick: string) => `${trick}: the ball is on the spike.`,
      missedText: (trick: string) => `${trick}: the ball missed. Your run goes back to zero.`,
      bonus: (bonus: number) => `Includes ${bonus} for your run.`
    },
    next: 'Next question',
    finish: 'See the result',
    progress: (catches: number, throws: number) =>
      throws ? `Catches: ${catches} out of ${throws} ${throws === 1 ? 'throw' : 'throws'}` : 'No throws yet',
    live: {
      question: (at: number, text: string) => `Question ${at}. ${text}`,
      restart: 'A new playtime begins.'
    },
    summary: {
      kicker: 'Playtime is over',
      ranks: {
        1: 'Cup and ball champion!',
        2: 'What a steady hand!',
        3: 'A fine playtime!',
        4: 'Playtime completed!'
      } satisfies Record<Rank, string>,
      text: (total: number) => `You answered all ${total} questions.`,
      score: 'Score',
      firstTry: 'First try',
      catches: 'Catches',
      streak: 'Best run',
      worlds: 'Around the world',
      attempts: 'Answers given',
      review: 'Review the answers',
      again: 'Play another round'
    },
    init: {
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Every right answer gives you one throw.',
        'Pick a trick: Simple, Double or Around the world. The harder one gives more points.',
        'With rhythm: the ball swings and you pull when it crosses the yellow band, once per beat.',
        'No rhythm: no timing; the ball goes at once with the odds you see.',
        'Landing several in a row adds extra points.',
        'Three right answers in a row give you a steady hand: landing gets easier.',
        'If you get it wrong the string tangles: that answer is ruled out.',
        'Keys: 1 to 4 (or the letter) to answer.'
      ],
      back: 'Back',
      start: 'Let’s play!'
    }
  }
};
