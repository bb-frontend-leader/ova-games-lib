export const SCORE = {
  /** Pareja unida al primer intento. */
  first: 20,
  /** Pareja unida después de un error con ese concepto. */
  retry: 10,
  /** Pareja unida con la ayuda. */
  hint: 5,
  /** Premio al terminar la cuadra, por cada punto de equilibrio que quede (si no hubo caídas). */
  balance: 10
};

/** Puntos de equilibrio: con cero, se cae. */
export const BALANCE = 3;
/** Cada tantos aciertos seguidos se recupera un punto de equilibrio. */
export const RECOVER_EVERY = 2;

/** Teclas de cada columna: números para el pie izquierdo y letras para el derecho. */
export const KEYS = { left: ['1', '2', '3', '4', '5', '6'], right: ['a', 'b', 'c', 'd', 'e', 'f'] };

export const FX_COLORS = ['#ffcb47', '#ff6b6b', '#ffffff', '#2ec4b6', '#b388ff'];
export const DUST_COLORS = ['#e0c9a6', '#b89b72', '#ffffff'];

/** Nivel final según las parejas unidas al primer intento. */
export const rankOf = (firstTry: number, total: number): 1 | 2 | 3 | 4 => {
  const ratio = total ? firstTry / total : 0;

  if (ratio === 1) return 1;
  if (ratio >= 0.7) return 2;

  return ratio >= 0.4 ? 3 : 4;
};

export const i18n = {
  es: {
    hud: { score: 'Puntos', balance: 'Equilibrio', steps: 'Pasos', run: 'Racha' },
    balanceText: (left: number, max: number) => `${left} de ${max}`,
    sign: 'META',
    round: (at: number, total: number) => `Cuadra ${at} de ${total}`,
    sides: { left: 'Pie izquierdo', right: 'Pie derecho' },
    start: 'Elija una tarjeta de cualquiera de los dos pies.',
    picked: (side: 'left' | 'right') =>
      side === 'left' ? 'Pie izquierdo en el aire: elija su pareja.' : 'Pie derecho en el aire: elija su pareja.',
    chosen: (text: string) => `Eligió: ${text}.`,
    released: 'Soltó la tarjeta.',
    solved: (step: number) => `Unida en el paso ${step}`,
    hinted: 'La mano señala',
    hand: 'Pedir una mano',
    handHelp: 'Señala la pareja de un concepto. Una vez por cuadra y vale menos puntos.',
    handed: (text: string) => `Le dan una mano: busque la tarjeta señalada para «${text}».`,
    ok: '¡Buen paso!',
    recovered: '¡Recuperó equilibrio!',
    standing: (done: number, total: number, balance: number) =>
      `Lleva ${done} de ${total} pasos y ${balance} de equilibrio.`,
    wrong: {
      title: '¡Se tambaleó!',
      fallenTitle: '¡Se cayó!',
      tried: 'Intentó unir',
      and: 'con',
      noMatch: 'No son pareja.',
      left: (balance: number) =>
        balance === 1 ? 'Le queda 1 punto de equilibrio.' : `Le quedan ${balance} puntos de equilibrio.`,
      fallen: 'Se quedó sin equilibrio: pierde el premio de esta cuadra. Los pasos que ya dio se conservan.',
      next: 'Seguir',
      mount: 'Volver a montarse'
    },
    won: {
      title: '¡Terminó la cuadra!',
      bonus: (points: number) => `Premio por equilibrio: +${points}`,
      noBonus: 'Sin premio por equilibrio: hubo una caída en esta cuadra.',
      review: 'Parejas de la cuadra',
      next: 'Siguiente cuadra',
      finish: 'Ver resultados'
    },
    live: {
      round: (title: string) => `Nueva cuadra: ${title}.`,
      restart: 'Empieza un nuevo recorrido.'
    },
    summary: {
      kicker: 'Fin del recorrido',
      ranks: { 1: '¡Equilibrio perfecto!', 2: '¡Gran recorrido!', 3: '¡Buen paso!', 4: '¡Recorrido completo!' },
      text: (total: number) => `Unió las ${total} parejas y llegó al final de todas las cuadras.`,
      score: 'Puntos',
      pairs: 'Parejas',
      firstTry: 'A la primera',
      run: 'Mejor racha',
      falls: 'Caídas',
      steady: 'Cuadras sin caer',
      review: 'Repasar las parejas',
      again: 'Recorrer otra vez'
    },
    init: {
      title: 'Carrera de zancos',
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Una cada concepto (pie izquierdo) con su pareja (pie derecho): cada pareja correcta es un paso.',
        'Puede empezar por cualquiera de los dos pies.',
        'Una pareja equivocada quita un punto de equilibrio. Con cero se cae: conserva sus pasos, pero pierde el premio de la cuadra.',
        'Dos aciertos seguidos recuperan un punto de equilibrio. Al final de la cuadra, cada punto vale 10.',
        'Una vez por cuadra puede pedir una mano. Teclas: 1 a 6 para el pie izquierdo, A a F para el derecho y Escape para soltar.'
      ],
      back: 'Volver',
      start: '¡A caminar!'
    }
  },
  en: {
    hud: { score: 'Score', balance: 'Balance', steps: 'Steps', run: 'Streak' },
    balanceText: (left: number, max: number) => `${left} of ${max}`,
    sign: 'FINISH',
    round: (at: number, total: number) => `Block ${at} of ${total}`,
    sides: { left: 'Left foot', right: 'Right foot' },
    start: 'Pick a card for either foot.',
    picked: (side: 'left' | 'right') =>
      side === 'left' ? 'Left foot in the air: pick its match.' : 'Right foot in the air: pick its match.',
    chosen: (text: string) => `You picked: ${text}.`,
    released: 'Card released.',
    solved: (step: number) => `Matched on step ${step}`,
    hinted: 'The hand points here',
    hand: 'Ask for a hand',
    handHelp: 'Points out the match for one concept. Once per block and worth fewer points.',
    handed: (text: string) => `Here is a hand: look for the highlighted card for “${text}”.`,
    ok: 'Nice step!',
    recovered: 'Balance regained!',
    standing: (done: number, total: number, balance: number) => `${done} of ${total} steps taken, balance ${balance}.`,
    wrong: {
      title: 'You wobbled!',
      fallenTitle: 'You fell!',
      tried: 'You tried to match',
      and: 'with',
      noMatch: 'They do not match.',
      left: (balance: number) => (balance === 1 ? '1 balance point left.' : `${balance} balance points left.`),
      fallen: 'Out of balance: you lose this block’s award. The steps you already took are kept.',
      next: 'Continue',
      mount: 'Get back on'
    },
    won: {
      title: 'Block finished!',
      bonus: (points: number) => `Balance award: +${points}`,
      noBonus: 'No balance award: there was a fall in this block.',
      review: 'Pairs in this block',
      next: 'Next block',
      finish: 'See results'
    },
    live: {
      round: (title: string) => `New block: ${title}.`,
      restart: 'A new walk begins.'
    },
    summary: {
      kicker: 'Walk over',
      ranks: { 1: 'Perfect balance!', 2: 'Great walk!', 3: 'Nice stride!', 4: 'Walk completed!' },
      text: (total: number) => `You matched all ${total} pairs and reached the end of every block.`,
      score: 'Score',
      pairs: 'Pairs',
      firstTry: 'First try',
      run: 'Best streak',
      falls: 'Falls',
      steady: 'Blocks without falls',
      review: 'Review the pairs',
      again: 'Walk again'
    },
    init: {
      title: 'Stilt race',
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Match each concept (left foot) with its pair (right foot): every correct pair is a step.',
        'You can start with either foot.',
        'A wrong pair takes one balance point. At zero you fall: you keep your steps but lose the block award.',
        'Two correct pairs in a row restore one balance point. At the end of the block each point is worth 10.',
        'Once per block you can ask for a hand. Keys: 1 to 6 for the left foot, A to F for the right one, Escape to release.'
      ],
      back: 'Back',
      start: 'Start walking!'
    }
  }
};
