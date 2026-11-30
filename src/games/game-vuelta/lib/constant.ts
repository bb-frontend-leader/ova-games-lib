import type { MoveId, Prize, RiderId, Terrain } from '../types/types';

/** Metros que vale cada unidad de distancia. */
export const METERS = 10;

export const FX_COLORS = ['#ffd400', '#e5392d', '#2f6fe0', '#ffffff', '#35b45a'];

export const JERSEY: Record<RiderId, string> = { me: '#ffd400', gacela: '#e5392d', puma: '#2f6fe0', flecha: '#9b4fd6' };

const join = (names: string[], and: string) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} ${and} ${names[names.length - 1]}`;

export const i18n = {
  es: {
    title: 'La vuelta en bicicleta',
    hud: { score: 'Puntos', place: 'Puesto', energy: 'Energía', stretch: 'Tramo' },
    ordinal: (n: number) => `${n}.º`,
    riders: { me: 'Usted', gacela: 'La Gacela', puma: 'El Puma', flecha: 'La Flecha' } satisfies Record<
      RiderId,
      string
    >,
    tags: { me: 'Yo', gacela: 'G', puma: 'P', flecha: 'F' } satisfies Record<RiderId, string>,
    standings: 'Clasificación',
    leader: 'líder',
    level: 'pegado',
    behind: (meters: number) => `a ${meters} m`,
    terrain: { flat: 'Plano', climb: 'Subida', descent: 'Bajada' } satisfies Record<Terrain, string>,
    prize: { mountain: 'premio de montaña', finish: 'meta' } satisfies Record<Exclude<Prize, null>, string>,
    stretch: (terrain: string, prize?: string) => (prize ? `${terrain} con ${prize}` : terrain),
    profile: (at: number, total: number, what: string) => `Tramo ${at} de ${total}: ${what}`,
    arch: 'META',
    stretchOf: (at: number, total: number) => `Tramo ${at} de ${total}`,
    answers: 'Respuestas',
    crossed: 'descartada',
    earn: 'Responda bien para ganar energía y pedalear este tramo.',
    correct: '¡Correcto!',
    wrong: {
      banner: '¡Pinchazo!',
      title: '¡Se pinchó!',
      chosen: 'Respondió',
      back: 'Esa respuesta queda descartada. Pierde la racha y esta pregunta dará menos energía.',
      next: 'Cambiar la llanta'
    },
    move: {
      title: '¿Cómo corre este tramo?',
      riding: '¡A pedalear!',
      moves: 'Jugadas',
      names: { follow: 'A rueda', push: 'Dar el relevo', attack: 'Atacar' } satisfies Record<MoveId, string>,
      gain: (meters: number) => `${meters} m`,
      cost: (cost: number) => (cost ? `Gasta ${cost}` : 'Gratis'),
      short: 'Falta energía',
      energy: (gained: number, now: number) => `+${gained} de energía: tiene ${now} de 6.`,
      full: 'Los bidones están llenos (6 de 6).',
      panela: '¡Tres seguidos! La aguapanela le da energía extra.',
      attacking: (names: string[]) =>
        names.length === 1 ? `¡${names[0]} va a atacar!` : `¡${join(names, 'y')} van a atacar!`,
      calm: 'Ningún rival prepara un ataque.',
      next: (what: string) => `Después viene: ${what.toLowerCase()}.`,
      hint: {
        mountain: 'Aquí se disputa el premio: pasan primero quienes vayan adelante al terminar el tramo.',
        finish: '¡Es el último tramo! El orden de llegada decide la vuelta.',
        none: 'Atacar gasta mucho: guarde fuerzas para los premios.'
      }
    },
    result: {
      won: { mountain: '¡Ganó el premio de montaña!', finish: '¡Ganó la etapa!' },
      passed: {
        mountain: (place: string) => `Pasó ${place} por el premio`,
        finish: (place: string) => `Cruzó la meta de ${place}`
      },
      up: '¡Ganó posiciones!',
      down: 'Le pasaron',
      lead: 'Sigue a la cabeza',
      same: 'Mantiene el puesto',
      place: (place: string) => `Va ${place} en la carrera.`,
      attacked: (names: string[]) => (names.length === 1 ? `${names[0]} atacó.` : `${join(names, 'y')} atacaron.`)
    },
    next: 'Siguiente tramo',
    finish: 'Ver el podio',
    done: '¡Meta!',
    live: {
      question: (at: number, what: string, text: string) => `Tramo ${at}, ${what.toLowerCase()}. ${text}`,
      restart: 'Empieza una nueva vuelta.'
    },
    summary: {
      kicker: '¡Terminó la vuelta!',
      ranks: { 1: '¡Ganó la vuelta!', 2: '¡Subcampeonato!', 3: '¡Subió al podio!', 4: '¡Llegó a la meta!' },
      text: (total: number) => `Respondió las ${total} preguntas.`,
      score: 'Puntos',
      firstTry: 'Al primer intento',
      place: 'Puesto final',
      mountains: 'Premios de montaña',
      run: 'Mejor racha',
      attempts: 'Respuestas dadas',
      review: 'Repasar las respuestas',
      again: 'Correr de nuevo'
    },
    init: {
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada tramo tiene una pregunta: si acierta, gana energía.',
        'Con esa energía elige: ir a rueda (gratis, 20 m), dar el relevo (30 m) o atacar (50 m).',
        'En las subidas pedalear cuesta más y en las bajadas menos.',
        'Antes de elegir se sabe quién va a atacar.',
        'Quien vaya adelante en los premios de montaña y en la meta suma más puntos.',
        'Si se equivoca, se pincha: esa respuesta queda descartada y gana menos energía.',
        'Tres aciertos seguidos dan energía extra.',
        'Teclas: 1 a 4 (o la letra) para responder y 1 a 3 para elegir la jugada.'
      ],
      back: 'Volver',
      start: '¡A la salida!'
    }
  },
  en: {
    title: 'The bike tour',
    hud: { score: 'Score', place: 'Place', energy: 'Energy', stretch: 'Stretch' },
    ordinal: (n: number) => `${n}${['st', 'nd', 'rd'][n - 1] ?? 'th'}`,
    riders: { me: 'You', gacela: 'The Gazelle', puma: 'The Puma', flecha: 'The Arrow' } satisfies Record<
      RiderId,
      string
    >,
    tags: { me: 'Me', gacela: 'G', puma: 'P', flecha: 'A' } satisfies Record<RiderId, string>,
    standings: 'Standings',
    leader: 'leader',
    level: 'level',
    behind: (meters: number) => `${meters} m back`,
    terrain: { flat: 'Flat', climb: 'Climb', descent: 'Descent' } satisfies Record<Terrain, string>,
    prize: { mountain: 'mountain prize', finish: 'finish line' } satisfies Record<Exclude<Prize, null>, string>,
    stretch: (terrain: string, prize?: string) => (prize ? `${terrain} with ${prize}` : terrain),
    profile: (at: number, total: number, what: string) => `Stretch ${at} of ${total}: ${what}`,
    arch: 'FINISH',
    stretchOf: (at: number, total: number) => `Stretch ${at} of ${total}`,
    answers: 'Answers',
    crossed: 'ruled out',
    earn: 'Answer right to gain energy and ride this stretch.',
    correct: 'Correct!',
    wrong: {
      banner: 'Flat tyre!',
      title: 'You got a flat!',
      chosen: 'You answered',
      back: 'That answer is ruled out. You lose your streak and this question will give less energy.',
      next: 'Change the tyre'
    },
    move: {
      title: 'How do you ride this stretch?',
      riding: 'Pedal!',
      moves: 'Moves',
      names: { follow: 'Sit in', push: 'Take a turn', attack: 'Attack' } satisfies Record<MoveId, string>,
      gain: (meters: number) => `${meters} m`,
      cost: (cost: number) => (cost ? `Costs ${cost}` : 'Free'),
      short: 'Not enough energy',
      energy: (gained: number, now: number) => `+${gained} energy: you have ${now} of 6.`,
      full: 'Your bottles are full (6 of 6).',
      panela: 'Three in a row! Sugar-cane water gives you extra energy.',
      attacking: (names: string[]) =>
        names.length === 1 ? `${names[0]} is going to attack!` : `${join(names, 'and')} are going to attack!`,
      calm: 'No rival is preparing an attack.',
      next: (what: string) => `Up next: ${what.toLowerCase()}.`,
      hint: {
        mountain: 'The prize is on this stretch: whoever is ahead when it ends crosses first.',
        finish: 'Last stretch! The finishing order decides the tour.',
        none: 'Attacking costs a lot: save your legs for the prizes.'
      }
    },
    result: {
      won: { mountain: 'You won the mountain prize!', finish: 'You won the stage!' },
      passed: {
        mountain: (place: string) => `You crossed the summit ${place}`,
        finish: (place: string) => `You finished ${place}`
      },
      up: 'You moved up!',
      down: 'You were passed',
      lead: 'Still in the lead',
      same: 'You hold your place',
      place: (place: string) => `You are ${place} in the race.`,
      attacked: (names: string[]) => `${join(names, 'and')} attacked.`
    },
    next: 'Next stretch',
    finish: 'See the podium',
    done: 'Finish!',
    live: {
      question: (at: number, what: string, text: string) => `Stretch ${at}, ${what.toLowerCase()}. ${text}`,
      restart: 'A new tour begins.'
    },
    summary: {
      kicker: 'The tour is over!',
      ranks: { 1: 'You won the tour!', 2: 'Runner-up!', 3: 'On the podium!', 4: 'You made it to the finish!' },
      text: (total: number) => `You answered all ${total} questions.`,
      score: 'Score',
      firstTry: 'First try',
      place: 'Final place',
      mountains: 'Mountain prizes',
      run: 'Best streak',
      attempts: 'Answers given',
      review: 'Review the answers',
      again: 'Ride again'
    },
    init: {
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Every stretch has a question: get it right and you gain energy.',
        'With that energy you choose: sit in (free, 20 m), take a turn (30 m) or attack (50 m).',
        'Pedalling costs more on climbs and less on descents.',
        'Before choosing you learn who is going to attack.',
        'Being ahead at the mountain prizes and the finish earns the most points.',
        'If you get it wrong you get a flat: that answer is ruled out and you gain less energy.',
        'Three right answers in a row give extra energy.',
        'Keys: 1 to 4 (or the letter) to answer and 1 to 3 to choose your move.'
      ],
      back: 'Back',
      start: 'To the start line!'
    }
  }
};
