import type { RoscoSummary } from '../types/types';

/** Puntos: acierto, acierto tras fallar, lo que resta cada nivel de pista, mínimo y bono por racha. */
export const SCORE = { answer: 10, retry: 6, hintCost: 2, min: 1, streakStep: 2, streakCap: 5 };

/** Nivel máximo de pista: con él se muestra la palabra completa para que ninguna letra quede sin resolver. */
export const MAX_LEVEL = 3;
/** Las pistas pedidas llegan hasta este nivel: la palabra completa solo aparece tras fallar. */
export const MAX_BOUGHT_LEVEL = 2;

export const START_HINTS = 2;
export const MAX_HINTS = 3;
export const STREAK_HINT = 3;

/** Longitud mínima de una respuesta para avisar de un error de una sola letra. */
export const NEAR_MIN_LENGTH = 5;

export const FX_COLORS = ['#ffd23f', '#06d6a0', '#4cc9f0', '#ff6b9a', '#ffffff'];

export const rankOf = (firstTry: number, total: number): RoscoSummary['rank'] => {
  const share = total ? firstTry / total : 0;

  if (share >= 1) return 1;
  if (share >= 0.75) return 2;
  return share >= 0.5 ? 3 : 4;
};

export const i18n = {
  es: {
    wheel: (solved: number, total: number) => `Rosco: ${solved} de ${total} letras completas.`,
    letterState: { pending: 'pendiente', passed: 'pasada', failed: 'por repasar', solved: 'acertada' },
    current: 'en turno',
    letter: 'Letra',
    rule: { starts: 'Empieza por la', contains: 'Contiene la' },
    lap: 'Vuelta',
    done: '¡Completo!',
    hud: { score: 'Puntos', streak: 'Racha', hints: 'Pistas', solved: 'Aciertos' },
    answer: 'Su respuesta',
    note: 'Las mayúsculas y las tildes no cuentan.',
    check: 'Responder',
    pass: 'Pasar',
    hint: 'Pista',
    hintLeft: (n: number) => `quedan ${n}`,
    near: '¡Casi! Revise la escritura y responda de nuevo.',
    hintLength: (n: number) => `Pista: ${n} letras.`,
    hintKnown: (list: string) => `Letras descubiertas: ${list}.`,
    hintFull: (word: string) => `La respuesta es «${word}». Escríbala para completar la letra.`,
    hintPosition: (position: number, char: string) => `la ${position}.ª es ${char}`,
    verdict: { ok: '¡Correcto!', ko: 'Incorrecto' },
    okHint: 'La letra queda en verde.',
    okExtraHint: 'Racha de tres: ganó una pista.',
    okClean: 'A la primera y sin pistas.',
    koHint: (typed: string) => `Escribió «${typed}». Esta letra vuelve en la siguiente vuelta, con una pista más.`,
    next: 'Siguiente letra',
    results: 'Ver resultados',
    live: {
      turn: (letter: string, rule: string) => `${rule} ${letter}.`,
      passed: (letter: string) => `Pasó la letra ${letter}.`,
      ok: (points: number) => `Correcto. Gana ${points} puntos.`,
      extraHint: 'Ganó una pista.',
      ko: 'Incorrecto. La letra volverá en la siguiente vuelta.',
      lap: (n: number) => `Empieza la vuelta ${n}.`
    },
    summary: {
      title: '¡Rosco completo!',
      score: 'Puntos',
      firstTry: 'A la primera',
      bestStreak: 'Mejor racha',
      attempts: 'Intentos',
      laps: 'Vueltas',
      hintsUsed: 'Pistas pedidas',
      review: 'Repasar las palabras',
      again: 'Jugar de nuevo',
      ranks: {
        1: { title: '¡Rosco perfecto!', text: 'Todas a la primera y sin pistas: domina el vocabulario del tema.' },
        2: { title: '¡Gran rosco!', text: 'Casi todas a la primera. Repase las pocas que se resistieron.' },
        3: { title: '¡Buen rosco!', text: 'Completó la rueda. Un repaso de las palabras le ayudará a fijarlas.' },
        4: {
          title: '¡Rosco superado!',
          text: 'No se rindió hasta completarlo. Revise las definiciones y juegue otra vez.'
        }
      }
    },
    init: {
      title: 'El rosco',
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada letra del rosco esconde una palabra: lea la definición y escríbala.',
        'La palabra empieza por esa letra o la contiene; la tarjeta se lo indica.',
        'Si no la sabe todavía, pulse «Pasar»: la letra vuelve en la siguiente vuelta.',
        'Si falla, la letra queda en rojo y regresa con una pista más. Con tres, verá la palabra para copiarla.',
        'Puede pedir pistas. Cada tres aciertos seguidos gana una más.',
        'Termina cuando todas las letras están en verde.'
      ],
      back: 'Volver',
      start: '¡Girar el rosco!'
    }
  },
  en: {
    wheel: (solved: number, total: number) => `Letter wheel: ${solved} of ${total} letters complete.`,
    letterState: { pending: 'pending', passed: 'passed', failed: 'to review', solved: 'correct' },
    current: 'current turn',
    letter: 'Letter',
    rule: { starts: 'Starts with', contains: 'Contains' },
    lap: 'Lap',
    done: 'Complete!',
    hud: { score: 'Score', streak: 'Streak', hints: 'Hints', solved: 'Correct' },
    answer: 'Your answer',
    note: 'Capital letters and accents do not matter.',
    check: 'Answer',
    pass: 'Pass',
    hint: 'Hint',
    hintLeft: (n: number) => `${n} left`,
    near: 'So close! Check the spelling and answer again.',
    hintLength: (n: number) => `Hint: ${n} letters.`,
    hintKnown: (list: string) => `Revealed letters: ${list}.`,
    hintFull: (word: string) => `The answer is “${word}”. Type it to complete the letter.`,
    hintPosition: (position: number, char: string) => `number ${position} is ${char}`,
    verdict: { ok: 'Correct!', ko: 'Incorrect' },
    okHint: 'The letter turns green.',
    okExtraHint: 'Three in a row: you earned a hint.',
    okClean: 'First try, no hints.',
    koHint: (typed: string) => `You typed “${typed}”. This letter returns next lap, with one more hint.`,
    next: 'Next letter',
    results: 'See results',
    live: {
      turn: (letter: string, rule: string) => `${rule} ${letter}.`,
      passed: (letter: string) => `You passed letter ${letter}.`,
      ok: (points: number) => `Correct. You earn ${points} points.`,
      extraHint: 'You earned a hint.',
      ko: 'Incorrect. The letter will return next lap.',
      lap: (n: number) => `Lap ${n} begins.`
    },
    summary: {
      title: 'Wheel complete!',
      score: 'Score',
      firstTry: 'First try',
      bestStreak: 'Best streak',
      attempts: 'Attempts',
      laps: 'Laps',
      hintsUsed: 'Hints used',
      review: 'Review the words',
      again: 'Play again',
      ranks: {
        1: { title: 'Perfect wheel!', text: 'All on the first try with no hints: you master the vocabulary.' },
        2: { title: 'Great wheel!', text: 'Almost all on the first try. Review the few that resisted.' },
        3: { title: 'Good wheel!', text: 'You completed the wheel. A review will help the words stick.' },
        4: { title: 'Wheel beaten!', text: 'You never gave up. Review the definitions and play again.' }
      }
    },
    init: {
      title: 'The letter wheel',
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Each letter of the wheel hides a word: read the definition and type it.',
        'The word starts with that letter or contains it; the card tells you.',
        'If you do not know it yet, press “Pass”: the letter returns next lap.',
        'If you miss, the letter turns red and comes back with one more hint. With three, you see the word to copy it.',
        'You can ask for hints. Every three correct answers in a row earn one more.',
        'The game ends when every letter is green.'
      ],
      back: 'Back',
      start: 'Spin the wheel!'
    }
  }
};
