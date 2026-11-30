export const SCORE = {
  /** Al primer intento. */
  first: 10,
  /** En un intento posterior. */
  retry: 5,
  /** Extra por cada acierto seguido (a partir del segundo). */
  streakStep: 2,
  streakCap: 5,
  /** Ronda surtida sin errores. */
  bonus: 20
};

export const START_NAPAS = 1;
export const MAX_NAPAS = 3;
/** Aciertos seguidos que dan una ñapa. */
export const STREAK_NAPA = 3;
/** La ñapa solo descarta un puesto si quedan al menos estos para elegir. */
export const NAPA_MIN_STALLS = 3;

/** Duración (ms) del vuelo del producto hasta el puesto. */
export const FLIGHT_MS = 560;

export const STALL_COLORS = ['#d62828', '#1d6fd1', '#17803d', '#7b2cbf'];

export const FX_COLORS = ['#ffbe0b', '#e63946', '#1d9bf0', '#2a9d4a', '#ffffff'];

/** Nivel final según los productos ubicados al primer intento. */
export const rankOf = (firstTry: number, total: number): 1 | 2 | 3 | 4 => {
  const ratio = total ? firstTry / total : 0;

  if (ratio === 1) return 1;
  if (ratio >= 0.7) return 2;

  return ratio >= 0.4 ? 3 : 4;
};

export const i18n = {
  es: {
    hud: { score: 'Puntos', streak: 'Racha', napas: 'Ñapas', left: 'Por ubicar' },
    stalls: 'Puestos de la plaza',
    round: (at: number, total: number) => `Mercado ${at} de ${total}`,
    inHand: 'Producto en la mano',
    how: 'Toque un puesto o arrastre el producto hasta él.',
    basket: (left: number) => (left === 1 ? 'Es el último del canasto.' : `Quedan ${left - 1} en el canasto.`),
    send: (item: string, stall: string, count: number) =>
      `Llevar ${item} a ${stall}. ${count === 1 ? 'Tiene 1 producto.' : `Tiene ${count} productos.`}`,
    excluded: {
      wrong: (stall: string) => `${stall}: ya probó aquí`,
      napa: (stall: string) => `${stall}: descartado por la ñapa`
    },
    holds: (stall: string, count: number) => `${stall}: ${count === 1 ? '1 producto' : `${count} productos`}`,
    napa: 'Pedir la ñapa',
    napaHelp: 'La ñapa descarta un puesto que no es',
    hint: 'Pista',
    placed: (item: string, stall: string) => `${item} quedó en ${stall}.`,
    earned: '¡Ganó una ñapa!',
    wrong: {
      title: 'Ahí no va',
      text: (item: string, stall: string) => `${item} no va en ${stall}. Volverá al canasto.`,
      next: 'Seguir'
    },
    done: {
      title: '¡Puestos surtidos!',
      bonus: (points: number) => `Sin errores: +${points}`,
      next: 'Siguiente mercado',
      finish: 'Ver resultados'
    },
    live: {
      next: (item: string) => `En la mano: ${item}.`,
      napa: (stall: string) => `La ñapa descartó el puesto ${stall}.`,
      round: (title: string) => `Nuevo mercado: ${title}.`,
      restart: 'La plaza vuelve a abrir.'
    },
    summary: {
      kicker: 'Cierre de la plaza',
      ranks: { 1: '¡Marchante estrella!', 2: '¡Gran jornada!', 3: '¡Buena venta!', 4: '¡Plaza surtida!' },
      text: (total: number) => `Ubicó los ${total} productos en sus puestos.`,
      score: 'Puntos',
      items: 'Productos',
      firstTry: 'A la primera',
      streak: 'Mejor racha',
      attempts: 'Intentos',
      napas: 'Ñapas usadas',
      review: 'Repasar la clasificación',
      again: 'Abrir de nuevo'
    },
    init: {
      title: 'Plaza de mercado',
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada puesto de la plaza es una categoría.',
        'Lleve el producto que tiene en la mano a su puesto: tóquelo o arrastre el producto.',
        'Si se equivoca, el producto vuelve al canasto y ese puesto queda descartado para él.',
        'La ñapa descarta un puesto que no es. Gana otra cada 3 aciertos seguidos.',
        'Surta un mercado sin errores para ganar puntos extra.'
      ],
      back: 'Volver',
      start: 'Abrir la plaza'
    }
  },
  en: {
    hud: { score: 'Score', streak: 'Streak', napas: 'Bonuses', left: 'To place' },
    stalls: 'Market stalls',
    round: (at: number, total: number) => `Market ${at} of ${total}`,
    inHand: 'Product in hand',
    how: 'Select a stall or drag the product onto it.',
    basket: (left: number) => (left === 1 ? 'Last one in the basket.' : `${left - 1} left in the basket.`),
    send: (item: string, stall: string, count: number) =>
      `Take ${item} to ${stall}. ${count === 1 ? 'It holds 1 product.' : `It holds ${count} products.`}`,
    excluded: {
      wrong: (stall: string) => `${stall}: already tried`,
      napa: (stall: string) => `${stall}: ruled out by the bonus`
    },
    holds: (stall: string, count: number) => `${stall}: ${count === 1 ? '1 product' : `${count} products`}`,
    napa: 'Ask for the bonus',
    napaHelp: 'The bonus rules out a wrong stall',
    hint: 'Hint',
    placed: (item: string, stall: string) => `${item} went to ${stall}.`,
    earned: 'You earned a bonus!',
    wrong: {
      title: 'Not there',
      text: (item: string, stall: string) => `${item} does not go in ${stall}. It goes back to the basket.`,
      next: 'Continue'
    },
    done: {
      title: 'Stalls stocked!',
      bonus: (points: number) => `No mistakes: +${points}`,
      next: 'Next market',
      finish: 'See results'
    },
    live: {
      next: (item: string) => `In hand: ${item}.`,
      napa: (stall: string) => `The bonus ruled out the ${stall} stall.`,
      round: (title: string) => `New market: ${title}.`,
      restart: 'The market opens again.'
    },
    summary: {
      kicker: 'Market closing',
      ranks: { 1: 'Star vendor!', 2: 'Great day!', 3: 'Good sales!', 4: 'Market stocked!' },
      text: (total: number) => `You placed all ${total} products.`,
      score: 'Score',
      items: 'Products',
      firstTry: 'First try',
      streak: 'Best streak',
      attempts: 'Attempts',
      napas: 'Bonuses used',
      review: 'Review the sorting',
      again: 'Open again'
    },
    init: {
      title: 'Market square',
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Each market stall is a category.',
        'Take the product in your hand to its stall: select the stall or drag the product.',
        'If you miss, the product goes back to the basket and that stall is ruled out for it.',
        'The bonus rules out a wrong stall. Earn another every 3 correct answers in a row.',
        'Stock a market without mistakes to earn extra points.'
      ],
      back: 'Back',
      start: 'Open the market'
    }
  }
};
