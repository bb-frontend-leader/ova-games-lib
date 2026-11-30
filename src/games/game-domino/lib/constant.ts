import type { End } from '../types/types';

export const SCORE = {
  /** Al primer intento. */
  first: 10,
  /** En un intento posterior. */
  retry: 5,
  /** Extra por cada acierto seguido (a partir del segundo). */
  streakStep: 2,
  streakCap: 5,
  /** Cadena completada sin errores. */
  bonus: 20
};

export const MAX_PAIRS = 6;

export const START_WHISPERS = 1;
export const MAX_WHISPERS = 3;
/** Aciertos seguidos que dan un soplo. */
export const STREAK_WHISPER = 3;
/** Fichas que deja el soplo. Solo se ofrece si hay más candidatas que estas. */
export const WHISPER_LEAVES = 2;

/** Duración (ms) del viaje de la ficha hasta la cadena. */
export const FLIGHT_MS = 520;

/** Color de los puntos según la unión (1 a 6). Todos contrastan sobre el marfil de la ficha. */
export const PIP_COLORS = ['#b4121b', '#1456a8', '#146c33', '#6a2496', '#9a4a00', '#00626b'];

export const FX_COLORS = ['#ffd166', '#ef476f', '#4cc9f0', '#80ed99', '#fffaf0'];

/** Nivel final según las uniones logradas al primer intento. */
export const rankOf = (firstTry: number, total: number): 1 | 2 | 3 | 4 => {
  const ratio = total ? firstTry / total : 0;

  if (ratio === 1) return 1;
  if (ratio >= 0.7) return 2;

  return ratio >= 0.4 ? 3 : 4;
};

export const i18n = {
  es: {
    hud: { score: 'Puntos', streak: 'Racha', whispers: 'Soplos', left: 'Uniones' },
    table: 'Cadena de dominó',
    chain: (placed: number, total: number) => `Cadena: ${placed} de ${total} fichas puestas.`,
    ends: 'Extremo en juego',
    end: { left: 'Extremo izquierdo', right: 'Extremo derecho' } as Record<End, string>,
    need: { left: 'Falta el concepto de', right: 'Falta la definición de' } as Record<End, string>,
    closed: 'Cerrado',
    round: (at: number, total: number) => `Mesa ${at} de ${total}`,
    ask: { left: 'Busque el concepto de', right: 'Busque la definición de' } as Record<End, string>,
    hand: 'Sus fichas',
    how: 'Elija un extremo y toque la ficha que encaja.',
    half: { definition: 'Definición', term: 'Concepto', cap: 'Cierre' },
    play: {
      left: (tile: string) => `Poner en el extremo izquierdo. ${tile}`,
      right: (tile: string) => `Poner en el extremo derecho. ${tile}`
    } as Record<End, (tile: string) => string>,
    tile: (definition: string | null, term: string | null) =>
      [
        definition === null ? 'Cierre de la cadena.' : `Definición: ${definition}`,
        term === null ? 'Cierre de la cadena.' : `Concepto: ${term}`
      ].join(' '),
    excluded: { wrong: 'Ya la probó aquí.', whisper: 'Descartada por el soplo.' },
    whisper: 'Pedir un soplo',
    whisperHelp: 'El soplo deja solo dos fichas posibles',
    hint: 'Pista',
    joined: (term: string) => `¡Encajó! ${term} quedó unido a su definición.`,
    earned: '¡Ganó un soplo!',
    wrong: {
      title: 'No encaja',
      text: 'Esa ficha no corresponde a este extremo. Vuelve a su mano.',
      next: 'Seguir'
    },
    done: {
      title: '¡Dominó!',
      links: 'Uniones de la cadena',
      bonus: (points: number) => `Sin errores: +${points}`,
      next: 'Siguiente mesa',
      finish: 'Ver resultados'
    },
    live: {
      end: (end: string, need: string, text: string) => `${end}. ${need}: ${text}`,
      whisper: 'El soplo dejó dos fichas posibles.',
      round: (title: string) => `Nueva mesa: ${title}.`,
      restart: 'Se reparten de nuevo las fichas.'
    },
    summary: {
      kicker: 'Fin de la partida',
      ranks: { 1: '¡Maestro del dominó!', 2: '¡Gran partida!', 3: '¡Buena mano!', 4: '¡Cadenas completas!' },
      text: (total: number) => `Logró las ${total} uniones.`,
      score: 'Puntos',
      links: 'Uniones',
      firstTry: 'A la primera',
      streak: 'Mejor racha',
      attempts: 'Intentos',
      whispers: 'Soplos usados',
      review: 'Repasar las uniones',
      again: 'Jugar de nuevo'
    },
    init: {
      title: 'Dominó de conceptos',
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada ficha tiene una definición a la izquierda y un concepto a la derecha.',
        'La cadena tiene dos extremos abiertos: elija en cuál va a jugar.',
        'Toque la ficha que encaja: debe unir cada concepto con su definición.',
        'Si no encaja, la ficha vuelve a su mano. El soplo deja solo dos fichas posibles.',
        'Cierre los dos extremos para hacer ¡Dominó!'
      ],
      back: 'Volver',
      start: 'Repartir fichas'
    }
  },
  en: {
    hud: { score: 'Score', streak: 'Streak', whispers: 'Whispers', left: 'Links' },
    table: 'Domino chain',
    chain: (placed: number, total: number) => `Chain: ${placed} of ${total} tiles placed.`,
    ends: 'End in play',
    end: { left: 'Left end', right: 'Right end' } as Record<End, string>,
    need: { left: 'Missing the concept for', right: 'Missing the definition of' } as Record<End, string>,
    closed: 'Closed',
    round: (at: number, total: number) => `Table ${at} of ${total}`,
    ask: { left: 'Find the concept for', right: 'Find the definition of' } as Record<End, string>,
    hand: 'Your tiles',
    how: 'Choose an end and select the tile that fits.',
    half: { definition: 'Definition', term: 'Concept', cap: 'Cap' },
    play: {
      left: (tile: string) => `Play on the left end. ${tile}`,
      right: (tile: string) => `Play on the right end. ${tile}`
    } as Record<End, (tile: string) => string>,
    tile: (definition: string | null, term: string | null) =>
      [
        definition === null ? 'Closes the chain.' : `Definition: ${definition}`,
        term === null ? 'Closes the chain.' : `Concept: ${term}`
      ].join(' '),
    excluded: { wrong: 'Already tried here.', whisper: 'Ruled out by the whisper.' },
    whisper: 'Ask for a whisper',
    whisperHelp: 'The whisper leaves only two possible tiles',
    hint: 'Hint',
    joined: (term: string) => `It fits! ${term} is linked to its definition.`,
    earned: 'You earned a whisper!',
    wrong: {
      title: 'It does not fit',
      text: 'That tile does not belong to this end. It goes back to your hand.',
      next: 'Continue'
    },
    done: {
      title: 'Domino!',
      links: 'Links in the chain',
      bonus: (points: number) => `No mistakes: +${points}`,
      next: 'Next table',
      finish: 'See results'
    },
    live: {
      end: (end: string, need: string, text: string) => `${end}. ${need}: ${text}`,
      whisper: 'The whisper left two possible tiles.',
      round: (title: string) => `New table: ${title}.`,
      restart: 'The tiles are dealt again.'
    },
    summary: {
      kicker: 'Game over',
      ranks: { 1: 'Domino master!', 2: 'Great game!', 3: 'Good hand!', 4: 'Chains complete!' },
      text: (total: number) => `You made all ${total} links.`,
      score: 'Score',
      links: 'Links',
      firstTry: 'First try',
      streak: 'Best streak',
      attempts: 'Attempts',
      whispers: 'Whispers used',
      review: 'Review the links',
      again: 'Play again'
    },
    init: {
      title: 'Concept dominoes',
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Each tile has a definition on the left and a concept on the right.',
        'The chain has two open ends: choose where you will play.',
        'Select the tile that fits: link every concept with its definition.',
        'If it does not fit, the tile returns to your hand. The whisper leaves only two possible tiles.',
        'Close both ends to call Domino!'
      ],
      back: 'Back',
      start: 'Deal the tiles'
    }
  }
};
