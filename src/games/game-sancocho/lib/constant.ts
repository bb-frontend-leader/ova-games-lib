import type { IngredientId, Timing } from '../types/types';

export const SCORE = {
  /** Por acertar la pregunta al primer intento. */
  first: 20,
  /** Por acertarla en un intento posterior. */
  retry: 10,
  /** Por cada nivel del fuego al echar un ingrediente. */
  fire: 5,
  /** Por echarlo en su momento. */
  point: 10
};

/** Dónde está la boca de la olla dentro de la escena. */
export const POT = { x: 345, y: 222 };

export const FX_COLORS = ['#ffd36b', '#f2701d', '#7bc043', '#ffffff', '#e0393e'];

/** `name` va en botones y listas; `the` empieza una frase. */
type Names = Record<IngredientId, { name: string; the: string }>;

export const i18n = {
  es: {
    title: 'El sancocho de río',
    hud: { score: 'Puntos', question: 'Pregunta', fire: 'Fuego', run: 'Racha' },
    fire: ['Apagado', 'Brasas', 'Medio', 'Vivo'],
    pot: 'En la olla',
    potEmpty: 'La olla espera el primer ingrediente',
    potList: (names: string) => `En la olla: ${names}`,
    mat: 'Ingredientes para elegir',
    questionOf: (at: number, total: number) => `Pregunta ${at} de ${total}`,
    answers: 'Respuestas',
    crossed: 'descartada',
    earn: 'Responda bien para echar un ingrediente.',
    correct: '¡Correcto!',
    ingredients: {
      yuca: { name: 'Yuca', the: 'La yuca' },
      mazorca: { name: 'Mazorca', the: 'La mazorca' },
      gallina: { name: 'Gallina', the: 'La gallina' },
      platano: { name: 'Plátano', the: 'El plátano' },
      papa: { name: 'Papa', the: 'La papa' },
      ahuyama: { name: 'Ahuyama', the: 'La ahuyama' },
      cebolla: { name: 'Cebolla', the: 'La cebolla' },
      tomate: { name: 'Tomate', the: 'El tomate' },
      cilantro: { name: 'Cilantro', the: 'El cilantro' }
    } satisfies Names,
    times: ['Demora mucho', 'Demora un rato', 'Se cocina rápido'],
    wrong: {
      banner: '¡Se baja el fuego!',
      title: '¡Se bajó el fuego!',
      low: 'El fuego sigue en brasas',
      chosen: 'Respondió',
      back: 'Esa respuesta queda descartada. Dos aciertos seguidos avivan el fuego.',
      next: 'Volver a intentar'
    },
    pick: {
      title: '¿Qué le echa a la olla?',
      tossing: '¡Va para la olla!',
      stage: [
        'Ahora va lo que demora mucho en cocinarse.',
        'Ahora va lo que demora un rato.',
        'Ya casi: ahora va lo que se cocina rápido.'
      ],
      hint: 'Elija en la hoja de plátano.',
      fanned: 'Dos aciertos seguidos: ¡el fuego se aviva!'
    },
    result: {
      banner: { point: '¡En su punto!', early: '¡Muy pronto!', late: '¡Muy tarde!' } satisfies Record<Timing, string>,
      text: {
        point: (the: string) => `${the} entró justo cuando era.`,
        early: (the: string) => `${the} entró antes de tiempo y se va a deshacer.`,
        late: (the: string) => `${the} entró tarde y le va a faltar cocción.`
      } satisfies Record<Timing, (the: string) => string>,
      fire: (level: string, points: number) => `Fuego ${level.toLowerCase()}: +${points}.`,
      bonus: (points: number) => `En su momento: +${points}.`
    },
    next: 'Siguiente pregunta',
    finish: 'Servir el sancocho',
    served: '¡A la mesa!',
    live: {
      question: (at: number, text: string) => `Pregunta ${at}. ${text}`,
      restart: 'Empieza un nuevo sancocho.'
    },
    summary: {
      kicker: '¡Sancocho servido!',
      ranks: { 1: '¡Sazón de campeonato!', 2: '¡Quedó delicioso!', 3: '¡Buen sancocho!', 4: '¡Sancocho listo!' },
      text: (total: number) => `Respondió las ${total} preguntas.`,
      score: 'Puntos',
      firstTry: 'Al primer intento',
      onPoint: 'En su momento',
      run: 'Mejor racha',
      attempts: 'Respuestas dadas',
      review: 'Repasar las respuestas',
      again: 'Cocinar de nuevo'
    },
    init: {
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Responda la pregunta: si acierta, echa un ingrediente a la olla.',
        'Primero va lo que más demora y al final lo que se cocina rápido: en su momento vale más.',
        'Con el fuego vivo cada ingrediente da más puntos.',
        'Si se equivoca, el fuego baja y esa respuesta queda descartada.',
        'Dos aciertos seguidos avivan el fuego.',
        'Teclas: 1 a 4 (o la letra) para responder y 1 a 3 para elegir el ingrediente.'
      ],
      back: 'Volver',
      start: '¡A cocinar!'
    }
  },
  en: {
    title: 'The riverside stew',
    hud: { score: 'Score', question: 'Question', fire: 'Fire', run: 'Streak' },
    fire: ['Out', 'Embers', 'Medium', 'Roaring'],
    pot: 'In the pot',
    potEmpty: 'The pot is waiting for the first ingredient',
    potList: (names: string) => `In the pot: ${names}`,
    mat: 'Ingredients to choose from',
    questionOf: (at: number, total: number) => `Question ${at} of ${total}`,
    answers: 'Answers',
    crossed: 'ruled out',
    earn: 'Answer right to add an ingredient.',
    correct: 'Correct!',
    ingredients: {
      yuca: { name: 'Cassava', the: 'The cassava' },
      mazorca: { name: 'Corn', the: 'The corn' },
      gallina: { name: 'Chicken', the: 'The chicken' },
      platano: { name: 'Plantain', the: 'The plantain' },
      papa: { name: 'Potato', the: 'The potato' },
      ahuyama: { name: 'Squash', the: 'The squash' },
      cebolla: { name: 'Onion', the: 'The onion' },
      tomate: { name: 'Tomato', the: 'The tomato' },
      cilantro: { name: 'Coriander', the: 'The coriander' }
    } satisfies Names,
    times: ['Takes long', 'Takes a while', 'Cooks fast'],
    wrong: {
      banner: 'The fire drops!',
      title: 'The fire went down!',
      low: 'The fire is still down to embers',
      chosen: 'You answered',
      back: 'That answer is ruled out. Two right answers in a row stir up the fire.',
      next: 'Try again'
    },
    pick: {
      title: 'What goes into the pot?',
      tossing: 'Into the pot!',
      stage: [
        'Now add something that takes long to cook.',
        'Now add something that takes a while.',
        'Almost there: now add something that cooks fast.'
      ],
      hint: 'Choose on the banana leaf.',
      fanned: 'Two right answers in a row: the fire flares up!'
    },
    result: {
      banner: { point: 'Just right!', early: 'Too soon!', late: 'Too late!' } satisfies Record<Timing, string>,
      text: {
        point: (the: string) => `${the} went in right on time.`,
        early: (the: string) => `${the} went in too soon and will fall apart.`,
        late: (the: string) => `${the} went in late and will be undercooked.`
      } satisfies Record<Timing, (the: string) => string>,
      fire: (level: string, points: number) => `${level} fire: +${points}.`,
      bonus: (points: number) => `Right on time: +${points}.`
    },
    next: 'Next question',
    finish: 'Serve the stew',
    served: 'Dinner is served!',
    live: {
      question: (at: number, text: string) => `Question ${at}. ${text}`,
      restart: 'A new stew begins.'
    },
    summary: {
      kicker: 'The stew is served!',
      ranks: { 1: 'Champion flavour!', 2: 'It turned out delicious!', 3: 'A good stew!', 4: 'The stew is ready!' },
      text: (total: number) => `You answered all ${total} questions.`,
      score: 'Score',
      firstTry: 'First try',
      onPoint: 'Right on time',
      run: 'Best streak',
      attempts: 'Answers given',
      review: 'Review the answers',
      again: 'Cook again'
    },
    init: {
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Answer the question: get it right and you add an ingredient to the pot.',
        'What takes longest goes first and what cooks fast goes last: right on time is worth more.',
        'With a roaring fire each ingredient earns more points.',
        'If you get it wrong the fire drops and that answer is ruled out.',
        'Two right answers in a row stir up the fire.',
        'Keys: 1 to 4 (or the letter) to answer and 1 to 3 to choose the ingredient.'
      ],
      back: 'Back',
      start: 'Start cooking!'
    }
  }
};
