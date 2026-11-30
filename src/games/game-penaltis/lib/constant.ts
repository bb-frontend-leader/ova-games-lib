import type { Column, Outcome, Zone } from '../types/types';

export const SCORE = {
  /** Por acertar la pregunta al primer intento. */
  first: 20,
  /** Por acertarla en un intento posterior. */
  retry: 10,
  /** Por un gol raso o al centro. */
  goal: 10,
  /** Por un gol al ángulo. */
  angle: 20,
  /** Premio por ganarle la tanda al arquero. */
  win: 30
};

export const FX_COLORS = ['#ffd23e', '#ffffff', '#2f66c9', '#e0393e', '#7ee08a'];

/** Nivel final según las preguntas acertadas al primer intento. */
export const rankOf = (firstTry: number, total: number): 1 | 2 | 3 | 4 => {
  const ratio = total ? firstTry / total : 0;

  if (ratio === 1) return 1;
  if (ratio >= 0.7) return 2;

  return ratio >= 0.4 ? 3 : 4;
};

export const i18n = {
  es: {
    title: 'Tanda de penaltis',
    hud: { score: 'Puntos', kick: 'Cobro', board: 'Marcador', run: 'Racha' },
    board: (goals: number, stops: number) => `${goals} ${goals === 1 ? 'gol' : 'goles'}, ${stops} para el arquero`,
    marks: 'Cobros de la tanda',
    mark: (at: number, text: string) => `Cobro ${at}: ${text}`,
    outcomes: { goal: 'gol', saved: 'atajado', post: 'al palo', pending: 'pendiente' },
    round: (at: number, total: number) => `Tanda ${at} de ${total}`,
    kickOf: (at: number, total: number) => `Cobro ${at} de ${total}`,
    answers: 'Respuestas',
    crossed: 'descartada',
    earn: 'Responda bien para ganarse el cobro.',
    correct: '¡Correcto!',
    wrong: {
      title: '¡Atajó el arquero!',
      chosen: 'Respondió',
      back: 'Esa respuesta queda descartada.',
      next: 'Volver a cobrar'
    },
    aim: {
      kicker: '¡Se ganó el cobro!',
      question: '¿Dónde va a cobrar?',
      hint: 'Toque una zona del arco. Al ángulo el gol vale el doble, pero puede pegar en el palo.',
      golden: 'Cobro de oro: es gol seguro, cobre donde quiera.'
    },
    lean: {
      left: 'El arquero se inclina hacia la izquierda.',
      center: 'El arquero se planta en el centro.',
      right: 'El arquero se inclina hacia la derecha.'
    } satisfies Record<Column, string>,
    zones: 'Zonas del arco',
    zone: {
      hl: 'Ángulo izquierdo',
      c: 'Al centro',
      hr: 'Ángulo derecho',
      ll: 'Raso a la izquierda',
      lr: 'Raso a la derecha'
    } satisfies Record<Zone, string>,
    zoneShort: { hl: 'Ángulo', c: 'Centro', hr: 'Ángulo', ll: 'Raso', lr: 'Raso' } satisfies Record<Zone, string>,
    kicking: 'Va el cobro…',
    banner: { goal: '¡Gooool!', saved: '¡Atajada!', post: '¡Al palo!' } satisfies Record<Outcome, string>,
    result: {
      goal: { title: '¡Gol!', text: 'El balón terminó en la red.' },
      saved: { title: 'La atajó el arquero', text: 'Adivinó para dónde iba. La respuesta sigue contando.' },
      post: { title: 'Pegó en el palo', text: 'Por poquito. La respuesta sigue contando.' }
    } satisfies Record<Outcome, { title: string; text: string }>,
    tanda: {
      title: (goals: number, stops: number) => `Fin de la tanda: usted ${goals}, arquero ${stops}.`,
      win: (points: number) => `¡Ganó la tanda! +${points}`,
      tie: 'Quedaron empatados.',
      lose: 'Esta vez ganó el arquero.'
    },
    next: 'Siguiente cobro',
    nextTanda: 'Siguiente tanda',
    finish: 'Ver resultados',
    live: {
      question: (at: number, text: string) => `Cobro ${at}. ${text}`,
      next: (at: number, total: number) => `Nueva tanda: ${at} de ${total}.`,
      restart: 'Empieza un nuevo juego.'
    },
    summary: {
      kicker: 'Pitazo final',
      ranks: { 1: '¡Goleador del partido!', 2: '¡Gran tanda!', 3: '¡Buen partido!', 4: '¡Partido terminado!' },
      text: (total: number) => `Respondió las ${total} preguntas.`,
      score: 'Puntos',
      firstTry: 'Al primer intento',
      goals: 'Goles',
      won: 'Tandas ganadas',
      run: 'Mejor racha',
      attempts: 'Respuestas dadas',
      review: 'Repasar las respuestas',
      again: 'Jugar de nuevo'
    },
    init: {
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Responda la pregunta: si acierta, se gana un cobro.',
        'Mire hacia dónde se inclina el arquero, porque casi siempre se lanza para allá, y elija una zona del arco.',
        'Al ángulo el gol vale el doble, pero el balón puede pegar en el palo.',
        'Si se equivoca, el arquero ataja y esa respuesta queda descartada.',
        'Tres aciertos seguidos dan un cobro de oro: es gol seguro.',
        'Teclas: 1 a 4 (o la letra) para responder y 1 a 5 para cobrar.'
      ],
      back: 'Volver',
      start: '¡A cobrar!'
    }
  },
  en: {
    title: 'Penalty shootout',
    hud: { score: 'Score', kick: 'Kick', board: 'Scoreboard', run: 'Streak' },
    board: (goals: number, stops: number) => `${goals} ${goals === 1 ? 'goal' : 'goals'}, ${stops} for the keeper`,
    marks: 'Kicks in this shootout',
    mark: (at: number, text: string) => `Kick ${at}: ${text}`,
    outcomes: { goal: 'goal', saved: 'saved', post: 'off the post', pending: 'pending' },
    round: (at: number, total: number) => `Shootout ${at} of ${total}`,
    kickOf: (at: number, total: number) => `Kick ${at} of ${total}`,
    answers: 'Answers',
    crossed: 'ruled out',
    earn: 'Answer right to earn the kick.',
    correct: 'Correct!',
    wrong: {
      title: 'The keeper saves!',
      chosen: 'You answered',
      back: 'That answer is ruled out.',
      next: 'Try the kick again'
    },
    aim: {
      kicker: 'You earned the kick!',
      question: 'Where will you shoot?',
      hint: 'Tap a part of the goal. A top-corner goal is worth double, but the ball may hit the post.',
      golden: 'Golden kick: a sure goal, shoot wherever you like.'
    },
    lean: {
      left: 'The keeper leans to the left.',
      center: 'The keeper stands tall in the middle.',
      right: 'The keeper leans to the right.'
    } satisfies Record<Column, string>,
    zones: 'Parts of the goal',
    zone: {
      hl: 'Top corner, left',
      c: 'Centre',
      hr: 'Top corner, right',
      ll: 'Low to the left',
      lr: 'Low to the right'
    } satisfies Record<Zone, string>,
    zoneShort: { hl: 'Top corner', c: 'Centre', hr: 'Top corner', ll: 'Low', lr: 'Low' } satisfies Record<Zone, string>,
    kicking: 'Here comes the kick…',
    banner: { goal: 'Goal!', saved: 'Saved!', post: 'Off the post!' } satisfies Record<Outcome, string>,
    result: {
      goal: { title: 'Goal!', text: 'The ball is in the net.' },
      saved: { title: 'The keeper saved it', text: 'The keeper guessed right. Your answer still counts.' },
      post: { title: 'It hit the post', text: 'So close. Your answer still counts.' }
    } satisfies Record<Outcome, { title: string; text: string }>,
    tanda: {
      title: (goals: number, stops: number) => `Shootout over: you ${goals}, keeper ${stops}.`,
      win: (points: number) => `You won the shootout! +${points}`,
      tie: 'It is a draw.',
      lose: 'The keeper won this one.'
    },
    next: 'Next kick',
    nextTanda: 'Next shootout',
    finish: 'See results',
    live: {
      question: (at: number, text: string) => `Kick ${at}. ${text}`,
      next: (at: number, total: number) => `New shootout: ${at} of ${total}.`,
      restart: 'A new game begins.'
    },
    summary: {
      kicker: 'Full time',
      ranks: { 1: 'Top scorer!', 2: 'Great shootout!', 3: 'Well played!', 4: 'Match over!' },
      text: (total: number) => `You answered all ${total} questions.`,
      score: 'Score',
      firstTry: 'First try',
      goals: 'Goals',
      won: 'Shootouts won',
      run: 'Best streak',
      attempts: 'Answers given',
      review: 'Review the answers',
      again: 'Play again'
    },
    init: {
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Answer the question: get it right and you earn a kick.',
        'Watch which way the keeper leans, since that is usually where the dive goes, and pick a part of the goal.',
        'A top-corner goal is worth double, but the ball may hit the post.',
        'If you get it wrong the keeper saves and that answer is ruled out.',
        'Three right answers in a row earn a golden kick: a sure goal.',
        'Keys: 1 to 4 (or the letter) to answer and 1 to 5 to shoot.'
      ],
      back: 'Back',
      start: 'Start shooting!'
    }
  }
};
