export const SCORE = {
  /** Por clasificar bien un concepto en el primer intento. */
  first: 20,
  /** Por acertarlo en un intento posterior. */
  retry: 10,
  /** Por cada grupo que desfila reunido en una sola mancha. */
  patch: 10,
  /** Premio por terminar una silleta sin respuestas equivocadas. */
  clean: 30
};

/** Una flor por grupo: cambian el color y también la forma. */
export const FLOWERS = [
  { id: 'rose', color: '#d3243a', tint: '#ffd3d8' },
  { id: 'sunflower', color: '#f2a900', tint: '#ffefc2' },
  { id: 'hydrangea', color: '#2f66c9', tint: '#d3e3ff' },
  { id: 'orchid', color: '#9136ac', tint: '#f0d5f7' }
] as const;

export const FX_COLORS = ['#d3243a', '#f2a900', '#2f66c9', '#9136ac', '#ffffff'];

/** Nivel final según los conceptos clasificados bien al primer intento. */
export const rankOf = (firstTry: number, total: number): 1 | 2 | 3 | 4 => {
  const ratio = total ? firstTry / total : 0;

  if (ratio === 1) return 1;
  if (ratio >= 0.7) return 2;

  return ratio >= 0.4 ? 3 : 4;
};

export const i18n = {
  es: {
    hud: { score: 'Puntos', flowers: 'Flores', patches: 'Manchas', run: 'Racha' },
    round: (at: number, total: number) => `Silleta ${at} de ${total}`,
    flowers: ['Rosa', 'Girasol', 'Hortensia', 'Orquídea'],
    board: 'La silleta',
    spot: (row: number, col: number) => `Fila ${row}, columna ${col}`,
    free: 'libre',
    freeBeside: 'libre, junto a su grupo',
    prompt: '¿A qué grupo pertenece?',
    groups: 'Grupos',
    choose: 'Clasifique bien el concepto para recibir su flor.',
    planted: (done: number, total: number) => `${done}/${total}`,
    advice: 'Pista del silletero',
    adviceHelp: 'Descarta un grupo equivocado. Una vez por silleta.',
    advised: (group: string) => `El silletero descarta el grupo ${group}.`,
    ruledOut: 'Descartado',
    correct: { title: '¡Correcto! Tiene una flor', hand: 'Flor en la mano' },
    plant: 'Siémbrela en un lugar libre de la silleta. Los marcados quedan junto a su grupo.',
    sown: (spot: string) => `Flor sembrada en ${spot.toLowerCase()}.`,
    wrong: {
      title: 'Esa flor no va ahí',
      chosen: 'Su respuesta',
      back: 'El concepto volverá más adelante.',
      next: 'Seguir'
    },
    arrange: {
      title: 'Retoque su silleta',
      hint: 'Toque dos flores para cambiarlas de sitio. Cada grupo reunido en una sola mancha suma puntos.',
      picked: (spot: string) => `Elegida la flor de ${spot.toLowerCase()}. Toque otra para cambiarlas.`,
      dropped: 'Selección cancelada.',
      swapped: 'Flores cambiadas.',
      joined: 'Reunido',
      split: 'Separado',
      all: '¡Quedó perfecta! Todos los grupos están reunidos.',
      parade: '¡A desfilar!'
    },
    parade: {
      title: '¡Su silleta está en el desfile!',
      patches: (done: number, total: number, points: number) =>
        done ? `Grupos reunidos: ${done} de ${total}. +${points}` : `Grupos reunidos: ${done} de ${total}.`,
      clean: (points: number) => `Premio por no equivocarse en esta silleta: +${points}`,
      review: 'Flores de la silleta',
      next: 'Armar otra silleta',
      finish: 'Ver resultados'
    },
    live: {
      question: (text: string, prompt: string) => `${text}. ${prompt}`,
      round: (title: string) => `Nueva silleta: ${title}.`,
      restart: 'Empieza una nueva feria.'
    },
    summary: {
      kicker: 'Fin del desfile',
      ranks: { 1: '¡Silleta campeona!', 2: '¡Gran silletero!', 3: '¡Bonita silleta!', 4: '¡Desfile terminado!' },
      text: (total: number) => `Clasificó los ${total} conceptos y llevó sus silletas al desfile.`,
      score: 'Puntos',
      firstTry: 'A la primera',
      patches: 'Grupos reunidos',
      run: 'Mejor racha',
      attempts: 'Respuestas dadas',
      clean: 'Silletas sin errores',
      review: 'Repasar los conceptos',
      again: 'Armar de nuevo'
    },
    init: {
      title: 'La silleta',
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Diga a qué grupo pertenece cada concepto. Si acierta, recibe la flor de ese grupo.',
        'Siembre la flor en cualquier lugar libre de la silleta.',
        'Cuando esté llena, toque dos flores para cambiarlas de sitio: cada grupo reunido en una sola mancha suma puntos.',
        'Si se equivoca, el concepto volverá más adelante y valdrá la mitad.',
        'Teclas: 1 a 4 para elegir el grupo y las flechas para moverse por la silleta.'
      ],
      back: 'Volver',
      start: '¡A armar la silleta!'
    }
  },
  en: {
    hud: { score: 'Score', flowers: 'Flowers', patches: 'Patches', run: 'Streak' },
    round: (at: number, total: number) => `Silleta ${at} of ${total}`,
    flowers: ['Rose', 'Sunflower', 'Hydrangea', 'Orchid'],
    board: 'The flower frame',
    spot: (row: number, col: number) => `Row ${row}, column ${col}`,
    free: 'empty',
    freeBeside: 'empty, next to its group',
    prompt: 'Which group does it belong to?',
    groups: 'Groups',
    choose: 'Classify the concept correctly to get its flower.',
    planted: (done: number, total: number) => `${done}/${total}`,
    advice: "Silletero's hint",
    adviceHelp: 'Rules out one wrong group. Once per frame.',
    advised: (group: string) => `The silletero rules out the group ${group}.`,
    ruledOut: 'Ruled out',
    correct: { title: 'Correct! You got a flower', hand: 'Flower in hand' },
    plant: 'Plant it in any empty spot. Marked spots are next to its group.',
    sown: (spot: string) => `Flower planted in ${spot.toLowerCase()}.`,
    wrong: {
      title: 'That flower does not go there',
      chosen: 'Your answer',
      back: 'The concept comes back later.',
      next: 'Continue'
    },
    arrange: {
      title: 'Touch up your frame',
      hint: 'Tap two flowers to swap them. Each group gathered in one patch adds points.',
      picked: (spot: string) => `Picked the flower in ${spot.toLowerCase()}. Tap another one to swap.`,
      dropped: 'Selection cancelled.',
      swapped: 'Flowers swapped.',
      joined: 'Gathered',
      split: 'Split',
      all: 'It looks perfect! Every group is gathered.',
      parade: 'Join the parade!'
    },
    parade: {
      title: 'Your frame is in the parade!',
      patches: (done: number, total: number, points: number) =>
        done ? `Gathered groups: ${done} of ${total}. +${points}` : `Gathered groups: ${done} of ${total}.`,
      clean: (points: number) => `No wrong answers on this frame: +${points}`,
      review: 'Flowers in the frame',
      next: 'Build another frame',
      finish: 'See results'
    },
    live: {
      question: (text: string, prompt: string) => `${text}. ${prompt}`,
      round: (title: string) => `New frame: ${title}.`,
      restart: 'A new fair begins.'
    },
    summary: {
      kicker: 'The parade is over',
      ranks: { 1: 'Champion frame!', 2: 'Great silletero!', 3: 'Lovely frame!', 4: 'Parade finished!' },
      text: (total: number) => `You classified all ${total} concepts and took your frames to the parade.`,
      score: 'Score',
      firstTry: 'First try',
      patches: 'Gathered groups',
      run: 'Best streak',
      attempts: 'Answers given',
      clean: 'Flawless frames',
      review: 'Review the concepts',
      again: 'Build again'
    },
    init: {
      title: 'The Flower Frame',
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Say which group each concept belongs to. If you are right, you get that group’s flower.',
        'Plant the flower in any empty spot of the frame.',
        'Once it is full, tap two flowers to swap them: each group gathered in one patch adds points.',
        'If you miss, the concept comes back later and is worth half.',
        'Keys: 1 to 4 to choose the group and arrows to move around the frame.'
      ],
      back: 'Back',
      start: 'Build the frame!'
    }
  }
};
