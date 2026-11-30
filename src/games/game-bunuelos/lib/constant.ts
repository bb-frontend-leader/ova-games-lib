import type { Heat, Mode, Outcome, Rank, Stage } from '../types/types';

export const FX_COLORS = ['#f2b83b', '#b3261e', '#2f9e6a', '#ffffff', '#ff8f5a'];

/** «1», «1 y 3», «1, 2 y 4». */
const list = (items: number[], and: string) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1]}`;

export const i18n = {
  es: {
    title: 'Los buñuelos',
    hud: { score: 'Puntos', question: 'Pregunta', buns: 'Buñuelos', perfect: 'Perfectas' },
    modes: { fire: 'Fogón vivo', calm: 'Sin afán' } satisfies Record<Mode, string>,
    heats: { warm: 'Aceite tibio', hot: 'Aceite caliente', boil: 'Aceite hirviendo' } satisfies Record<Heat, string>,
    stages: {
      raw: 'Crudo',
      almost: 'Casi',
      golden: '¡Listo!',
      last: '¡Ya!',
      burnt: 'Quemado'
    } satisfies Record<Stage, string>,
    /** Cómo quedó el que ya salió. */
    out: { golden: 'Afuera', raw: 'Salió crudo', burnt: 'Quemado' } satisfies Record<Outcome, string>,
    calls: { golden: '¡En su punto!', raw: '¡Le faltaba!', burnt: '¡Se quemó!' } satisfies Record<Outcome, string>,
    bun: (n: number, state: string) => `Buñuelo ${n}: ${state}`,
    pan: 'La paila',
    questionOf: (at: number, total: number) => `Pregunta ${at} de ${total}`,
    prize: '1 tanda',
    answers: 'Respuestas',
    crossed: 'descartada',
    earn: 'Responda bien para echar una tanda a la paila.',
    correct: '¡Correcto!',
    wrong: {
      banner: '¡Se regó la masa!',
      title: '¡Se regó la masa!',
      chosen: 'Respondió',
      back: 'Esa respuesta queda descartada. Pierde la racha de respuestas y esta pregunta dará menos puntos.',
      next: 'Amasar y volver a intentar'
    },
    ready: {
      title: '¡A la paila!',
      how: {
        fire: 'Saque cada buñuelo cuando esté dorado.',
        calm: 'Nada cambia hasta que usted saca uno o espera.'
      } satisfies Record<Mode, string>,
      mode: 'Cómo fritar',
      start: 'Echar la tanda',
      oil: 'Aceite justo: aguantan más',
      announce: {
        fire: 'Los buñuelos están en la paila. Sáquelos cuando estén listos, con las teclas 1 a 4.',
        calm: 'Los buñuelos están en la paila. Todavía están crudos.'
      } satisfies Record<Mode, string>
    },
    fry: {
      title: '¡Sáquelos en su punto!',
      help: 'Toque un buñuelo dorado para sacarlo. Si se adelanta sale crudo, y si se demora se quema.',
      none: 'Todavía no hay ninguno listo.',
      ready: (items: number[]) => (items.length === 1 ? `Listo: el ${items[0]}.` : `Listos: ${list(items, 'y')}.`),
      pause: 'Pausar',
      resume: 'Seguir',
      paused: 'Fogón en pausa.',
      resumed: 'Sigue el fogón.',
      calmed: 'Ahora sigue sin afán: nada cambia hasta que usted actúe.',
      wait: 'Esperar un momento',
      moment: (n: number) => `Momento ${n}`
    },
    result: {
      perfect: '¡Tanda perfecta!',
      end: 'Salió la tanda',
      golden: (n: number, total: number) => `${n} de ${total} en su punto.`,
      raw: (n: number) => (n === 1 ? '1 salió crudo.' : `${n} salieron crudos.`),
      burnt: (n: number) => (n === 1 ? '1 se quemó.' : `${n} se quemaron.`),
      bonus: (n: number) => `Incluye ${n} por la tanda perfecta.`
    },
    next: 'Siguiente pregunta',
    finish: 'Ver el resultado',
    progress: (buns: number, perfect: number) =>
      `${buns === 1 ? '1 buñuelo' : `${buns} buñuelos`} en la bandeja. ${perfect === 1 ? '1 tanda perfecta' : `${perfect} tandas perfectas`}`,
    live: {
      question: (at: number, text: string) => `Pregunta ${at}. ${text}`,
      restart: 'Empieza una fritanga nueva.'
    },
    summary: {
      kicker: 'Se apagó el fogón',
      ranks: {
        1: '¡Mejor que los de la abuela!',
        2: '¡Qué buena sazón!',
        3: '¡Ya le coge el punto!',
        4: '¡A seguir amasando!'
      } satisfies Record<Rank, string>,
      text: (total: number) => `Respondió las ${total} preguntas.`,
      score: 'Puntos',
      firstTry: 'Al primer intento',
      buns: 'En su punto',
      perfect: 'Tandas perfectas',
      lost: 'Crudos o quemados',
      attempts: 'Respuestas dadas',
      review: 'Repasar las respuestas',
      again: 'Fritar otra vez'
    },
    init: {
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada respuesta correcta echa una tanda de cuatro buñuelos a la paila.',
        'Saque cada uno cuando esté dorado: tóquelo o use las teclas 1 a 4.',
        'Si se adelanta sale crudo, y si se demora se quema.',
        'Sacar los cuatro en su punto da un premio.',
        'En cada pregunta el aceite está más caliente.',
        'Con tres respuestas correctas seguidas, el aceite queda justo y aguantan más.',
        'Si prefiere no jugar contra el tiempo, elija «Sin afán»: cada saque o espera es un momento.',
        'Si se equivoca, se riega la masa: esa respuesta queda descartada.',
        'Teclas: 1 a 4 para responder y para sacar los buñuelos.'
      ],
      back: 'Volver',
      start: '¡A jugar!'
    }
  },
  en: {
    title: 'The fritters',
    hud: { score: 'Score', question: 'Question', buns: 'Fritters', perfect: 'Perfect' },
    modes: { fire: 'Live stove', calm: 'No rush' } satisfies Record<Mode, string>,
    heats: { warm: 'Warm oil', hot: 'Hot oil', boil: 'Boiling oil' } satisfies Record<Heat, string>,
    stages: {
      raw: 'Raw',
      almost: 'Almost',
      golden: 'Ready!',
      last: 'Now!',
      burnt: 'Burnt'
    } satisfies Record<Stage, string>,
    out: { golden: 'Out', raw: 'Came out raw', burnt: 'Burnt' } satisfies Record<Outcome, string>,
    calls: { golden: 'Just right!', raw: 'Too soon!', burnt: 'It burnt!' } satisfies Record<Outcome, string>,
    bun: (n: number, state: string) => `Fritter ${n}: ${state}`,
    pan: 'The pan',
    questionOf: (at: number, total: number) => `Question ${at} of ${total}`,
    prize: '1 batch',
    answers: 'Answers',
    crossed: 'ruled out',
    earn: 'Answer correctly to fry a batch.',
    correct: 'Correct!',
    wrong: {
      banner: 'The dough spilled!',
      title: 'The dough spilled!',
      chosen: 'You answered',
      back: 'That answer is ruled out. You lose your answer streak and this question will give fewer points.',
      next: 'Knead again and retry'
    },
    ready: {
      title: 'Into the pan!',
      how: {
        fire: 'Take each fritter out when it is golden.',
        calm: 'Nothing changes until you take one out or wait.'
      } satisfies Record<Mode, string>,
      mode: 'How to fry',
      start: 'Drop the batch',
      oil: 'Perfect oil: they last longer',
      announce: {
        fire: 'The fritters are in the pan. Take them out when ready, with keys 1 to 4.',
        calm: 'The fritters are in the pan. They are still raw.'
      } satisfies Record<Mode, string>
    },
    fry: {
      title: 'Take them out just right!',
      help: 'Tap a golden fritter to take it out. Too soon it is raw, too late it burns.',
      none: 'None is ready yet.',
      ready: (items: number[]) => (items.length === 1 ? `Ready: number ${items[0]}.` : `Ready: ${list(items, 'and')}.`),
      pause: 'Pause',
      resume: 'Resume',
      paused: 'Stove paused.',
      resumed: 'The stove is on again.',
      calmed: 'It continues with no rush: nothing changes until you act.',
      wait: 'Wait a moment',
      moment: (n: number) => `Moment ${n}`
    },
    result: {
      perfect: 'Perfect batch!',
      end: 'The batch is out',
      golden: (n: number, total: number) => `${n} of ${total} just right.`,
      raw: (n: number) => (n === 1 ? '1 came out raw.' : `${n} came out raw.`),
      burnt: (n: number) => (n === 1 ? '1 burnt.' : `${n} burnt.`),
      bonus: (n: number) => `Includes ${n} for the perfect batch.`
    },
    next: 'Next question',
    finish: 'See the result',
    progress: (buns: number, perfect: number) =>
      `${buns === 1 ? '1 fritter' : `${buns} fritters`} on the tray. ${perfect === 1 ? '1 perfect batch' : `${perfect} perfect batches`}`,
    live: {
      question: (at: number, text: string) => `Question ${at}. ${text}`,
      restart: 'A new fry-up begins.'
    },
    summary: {
      kicker: 'The stove is off',
      ranks: {
        1: 'Better than grandma’s!',
        2: 'Great touch!',
        3: 'You are getting the hang of it!',
        4: 'Keep kneading!'
      } satisfies Record<Rank, string>,
      text: (total: number) => `You answered all ${total} questions.`,
      score: 'Score',
      firstTry: 'First try',
      buns: 'Just right',
      perfect: 'Perfect batches',
      lost: 'Raw or burnt',
      attempts: 'Answers given',
      review: 'Review the answers',
      again: 'Fry again'
    },
    init: {
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Every right answer drops a batch of four fritters into the pan.',
        'Take each one out when it is golden: tap it or use keys 1 to 4.',
        'Too soon it comes out raw, too late it burns.',
        'Getting all four just right gives a prize.',
        'The oil gets hotter with every question.',
        'Three right answers in a row leave the oil just right and they last longer.',
        'If you would rather not play against time, choose “No rush”: each take or wait is one moment.',
        'If you get it wrong the dough spills: that answer is ruled out.',
        'Keys: 1 to 4 to answer and to take the fritters out.'
      ],
      back: 'Back',
      start: 'Let’s play!'
    }
  }
};
