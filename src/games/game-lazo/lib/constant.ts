import type { Mode, Rank, Speed } from '../types/types';

export const FX_COLORS = ['#ffd54a', '#ff6fa5', '#4fd1c5', '#8c7bff', '#ffffff'];

export const i18n = {
  es: {
    title: 'Salto de lazo',
    hud: { score: 'Puntos', question: 'Pregunta', jumps: 'Saltos', chain: 'Seguidos' },
    modes: { rhythm: 'Con ritmo', calm: 'Sin ritmo' } satisfies Record<Mode, string>,
    speeds: { soft: 'Cuerda suave', light: 'Cuerda ligera', fire: 'Cuerda a toda' } satisfies Record<Speed, string>,
    counts: ['¡Una!', '¡Dos!', '¡Tres!', '¡Cuatro!'],
    questionOf: (at: number, total: number) => `Pregunta ${at} de ${total}`,
    prize: '1 tanda',
    answers: 'Respuestas',
    crossed: 'descartada',
    earn: 'Responda bien para ganar una tanda de saltos.',
    correct: '¡Correcto!',
    wrong: {
      banner: '¡Se soltó el lazo!',
      title: '¡Se soltó el lazo!',
      chosen: 'Respondió',
      back: 'Esa respuesta queda descartada. Pierde la racha de respuestas y esta pregunta dará menos puntos.',
      next: 'Recoger el lazo y volver a intentar'
    },
    ready: {
      title: '¡A saltar!',
      how: {
        rhythm: 'Un salto por vuelta: hágalo cuando el piso se ponga verde.',
        calm: 'Salta sin ayuda: cada salto sale 90 de cada 100 veces.'
      } satisfies Record<Mode, string>,
      mode: 'Cómo saltar',
      start: { rhythm: '¡Que den cuerda!', calm: 'Saltar la tanda' } satisfies Record<Mode, string>,
      spare: 'Repuesto: perdona un tropiezo',
      streak: (bonus: number) => `Seguidilla: +${bonus} si completa`,
      stopped: 'Cuerda quieta. Puede empezar la tanda cuando quiera.',
      announce: (goal: number) => `Dan cuerda. Salte ${goal} veces.`
    },
    jump: {
      title: '¡Salte!',
      leap: '¡Salte!',
      stop: 'Parar la cuerda',
      flight: '¡Va la tanda!',
      count: (jumps: number, goal: number) => `Saltos: ${jumps} de ${goal}`,
      saved: '¡Se salvó!'
    },
    result: {
      full: '¡Tanda completa!',
      trip: '¡Tropezó!',
      fullText: (goal: number) => `Completó los ${goal} saltos.`,
      saved: 'El salto de repuesto lo salvó de un tropiezo.',
      tripText: (jumps: number, goal: number) => `Le salieron ${jumps} de ${goal} saltos.`,
      bonus: (bonus: number) => `Incluye ${bonus} por la seguidilla.`
    },
    next: 'Siguiente pregunta',
    finish: 'Ver el resultado',
    progress: (jumps: number, completed: number) =>
      `Saltos: ${jumps}. ${completed === 1 ? '1 tanda completa' : `${completed} tandas completas`}`,
    live: {
      question: (at: number, text: string) => `Pregunta ${at}. ${text}`,
      restart: 'Empieza un recreo nuevo.'
    },
    summary: {
      kicker: 'Sonó la campana',
      ranks: {
        1: '¡Campeón del lazo!',
        2: '¡Qué buen ritmo!',
        3: '¡Buenos brincos!',
        4: '¡Recreo saltado!'
      } satisfies Record<Rank, string>,
      text: (total: number) => `Respondió las ${total} preguntas.`,
      score: 'Puntos',
      firstTry: 'Al primer intento',
      jumps: 'Saltos',
      completed: 'Tandas completas',
      run: 'Mejor seguidilla',
      attempts: 'Respuestas dadas',
      review: 'Repasar las respuestas',
      again: 'Jugar otro recreo'
    },
    init: {
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada respuesta correcta le da una tanda de cuatro saltos.',
        'La cuerda baja por delante: salte cuando el piso se ponga verde. La barra espaciadora y Enter también sirven.',
        'Hay un solo salto por vuelta: si presiona antes de tiempo, lo gasta.',
        'En cada pregunta la cuerda va más rápida.',
        'Si tropieza, la tanda termina y se cuentan los saltos que hizo.',
        'Completar la tanda da un premio, y completar varias seguidas suma más.',
        'Con tres respuestas correctas seguidas gana un salto de repuesto.',
        'Si prefiere no jugar contra el tiempo, elija «Sin ritmo».',
        'Si se equivoca, se suelta el lazo: esa respuesta queda descartada.',
        'Teclas: 1 a 4 (o la letra) para responder.'
      ],
      back: 'Volver',
      start: '¡A jugar!'
    }
  },
  en: {
    title: 'Jump rope',
    hud: { score: 'Score', question: 'Question', jumps: 'Jumps', chain: 'In a row' },
    modes: { rhythm: 'With rhythm', calm: 'No rhythm' } satisfies Record<Mode, string>,
    speeds: { soft: 'Gentle rope', light: 'Brisk rope', fire: 'Rope at full speed' } satisfies Record<Speed, string>,
    counts: ['One!', 'Two!', 'Three!', 'Four!'],
    questionOf: (at: number, total: number) => `Question ${at} of ${total}`,
    prize: '1 round',
    answers: 'Answers',
    crossed: 'ruled out',
    earn: 'Answer right to win a round of jumps.',
    correct: 'Correct!',
    wrong: {
      banner: 'The rope slipped!',
      title: 'The rope slipped!',
      chosen: 'You answered',
      back: 'That answer is ruled out. You lose your answer streak and this question will give fewer points.',
      next: 'Pick up the rope and try again'
    },
    ready: {
      title: 'Time to jump!',
      how: {
        rhythm: 'One jump per turn: make it when the floor turns green.',
        calm: 'The jumper goes alone: each jump works 90 times out of 100.'
      } satisfies Record<Mode, string>,
      mode: 'How to jump',
      start: { rhythm: 'Turn the rope!', calm: 'Jump the round' } satisfies Record<Mode, string>,
      spare: 'Spare jump: forgives one trip',
      streak: (bonus: number) => `On a roll: +${bonus} if you finish`,
      stopped: 'Rope stopped. Start the round whenever you like.',
      announce: (goal: number) => `The rope turns. Jump ${goal} times.`
    },
    jump: {
      title: 'Jump!',
      leap: 'Jump!',
      stop: 'Stop the rope',
      flight: 'There goes the round!',
      count: (jumps: number, goal: number) => `Jumps: ${jumps} of ${goal}`,
      saved: 'Saved!'
    },
    result: {
      full: 'Round complete!',
      trip: 'You tripped!',
      fullText: (goal: number) => `You made all ${goal} jumps.`,
      saved: 'The spare jump saved you from a trip.',
      tripText: (jumps: number, goal: number) => `You made ${jumps} of ${goal} jumps.`,
      bonus: (bonus: number) => `Includes ${bonus} for your run.`
    },
    next: 'Next question',
    finish: 'See the result',
    progress: (jumps: number, completed: number) =>
      `Jumps: ${jumps}. ${completed === 1 ? '1 full round' : `${completed} full rounds`}`,
    live: {
      question: (at: number, text: string) => `Question ${at}. ${text}`,
      restart: 'A new break begins.'
    },
    summary: {
      kicker: 'The bell rang',
      ranks: {
        1: 'Jump rope champion!',
        2: 'Great rhythm!',
        3: 'Nice hops!',
        4: 'Break completed!'
      } satisfies Record<Rank, string>,
      text: (total: number) => `You answered all ${total} questions.`,
      score: 'Score',
      firstTry: 'First try',
      jumps: 'Jumps',
      completed: 'Full rounds',
      run: 'Best run',
      attempts: 'Answers given',
      review: 'Review the answers',
      again: 'Play another break'
    },
    init: {
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Every right answer gives you a round of four jumps.',
        'The rope comes down in front: jump when the floor turns green. Space and Enter work too.',
        'You have one jump per turn: press too early and it is spent.',
        'The rope goes faster with every question.',
        'If you trip, the round ends and the jumps you made count.',
        'Finishing the round gives a prize, and finishing several in a row adds more.',
        'Three right answers in a row win a spare jump.',
        'If you would rather not play against time, choose “No rhythm”.',
        'If you get it wrong the rope slips: that answer is ruled out.',
        'Keys: 1 to 4 (or the letter) to answer.'
      ],
      back: 'Back',
      start: 'Let’s play!'
    }
  }
};
