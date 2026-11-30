import type { Height, Move, Rank } from '../types/types';

export const FX_COLORS = ['#ffcf33', '#ff6b35', '#2ec4b6', '#7c5cff', '#ffffff'];

export const i18n = {
  es: {
    title: 'Yermis',
    hud: { score: 'Puntos', question: 'Pregunta', tower: 'Torre', streak: 'Seguidas' },
    /** Hacia dónde apunta el brazo. */
    arm: { high: 'arriba', chest: 'al medio', low: 'abajo' } satisfies Record<Height, string>,
    /** Hacia dónde mira (por ahí va la pelota). */
    look: { high: 'a la cabeza', chest: 'al pecho', low: 'a los pies' } satisfies Record<Height, string>,
    moves: { duck: 'Agacharse', catch: 'Atajar', jump: 'Saltar' } satisfies Record<Move, string>,
    moveFor: {
      duck: 'Si va a la cabeza',
      catch: 'Si va al pecho',
      jump: 'Si va a los pies'
    } satisfies Record<Move, string>,
    /** Lo que grita un compañero cuando avisa. */
    shouts: { duck: '¡Agáchese!', catch: '¡Atájela!', jump: '¡Salte!' } satisfies Record<Move, string>,
    questionOf: (at: number, total: number) => `Pregunta ${at} de ${total}`,
    prize: '1 tapa',
    answers: 'Respuestas',
    crossed: 'descartada',
    earn: 'Responda bien para ganar la tapa.',
    correct: '¡Correcto!',
    wrong: {
      banner: '¡Se le cayó la tapa!',
      title: '¡Se le cayó la tapa!',
      chosen: 'Respondió',
      back: 'Esa respuesta queda descartada. Pierde la racha de respuestas y esta pregunta dará menos puntos.',
      next: 'Recogerla y volver a intentar'
    },
    dodge: {
      title: '¡Va el pelotazo!',
      how: 'La pelota va hacia donde el ponchador mira, aunque el brazo diga otra cosa.',
      reading: (arm: string, look: string) => `El brazo apunta ${arm}; la mirada va ${look}.`,
      arm: 'Brazo',
      look: 'Mirada',
      moves: 'Movidas',
      tip: (shout: string) => `Un compañero le grita: «${shout}»`,
      tipped: 'recomendada',
      pending: (count: number) =>
        count === 1
          ? 'Tiene 1 tapa en el suelo: si se libra, sube con esta.'
          : `Tiene ${count} tapas en el suelo: si se libra, suben con esta.`,
      streak: (bonus: number) => `Va en seguidilla: si se libra, suma ${bonus} más.`
    },
    flight: '¡Ahí va!',
    result: {
      safe: '¡Esquivado!',
      caught: '¡Atajada!',
      hit: '¡Lo poncharon!',
      stacked: (count: number) => (count === 1 ? 'Puso 1 tapa en la torre.' : `Puso ${count} tapas en la torre.`),
      was: (look: string, move: string) => `La pelota iba ${look}: había que ${move}.`,
      verbs: { duck: 'agacharse', catch: 'atajar', jump: 'saltar' } satisfies Record<Move, string>,
      left: 'La tapa quedó en el suelo: súbala librándose del próximo pelotazo.',
      lastLeft: 'Su equipo subirá las tapas que quedaron en el suelo.',
      bonus: (bonus: number) => `Incluye ${bonus} por la seguidilla.`
    },
    next: 'Siguiente pregunta',
    finish: '¡Cantar «Yermis»!',
    yermis: {
      banner: '¡YERMIS!',
      title: '¡Yermis! La torre está completa',
      text: (count: number) => `Las ${count} tapas están arriba y su equipo gana el partido.`,
      one: 'La tapa está arriba y su equipo gana el partido.',
      next: 'Ver el resultado'
    },
    progress: (stacked: number, total: number, pending: number) =>
      `Torre: ${stacked} de ${total} tapas${pending ? `. En el suelo: ${pending}` : ''}`,
    live: {
      question: (at: number, text: string) => `Pregunta ${at}. ${text}`,
      restart: 'Empieza un partido nuevo.'
    },
    summary: {
      kicker: 'Se acabó el partido',
      ranks: {
        1: '¡Rey del yermis!',
        2: '¡Qué reflejos!',
        3: '¡Buen partido!',
        4: '¡Partido cumplido!'
      } satisfies Record<Rank, string>,
      text: (total: number) => `Respondió las ${total} preguntas.`,
      score: 'Puntos',
      firstTry: 'Al primer intento',
      dodges: 'Pelotazos evitados',
      catches: 'Atajadas',
      streak: 'Mejor seguidilla',
      attempts: 'Respuestas dadas',
      review: 'Repasar las respuestas',
      again: 'Jugar otro partido'
    },
    init: {
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada respuesta correcta le da una tapa para la torre.',
        'Antes de ponerla, líbrese del pelotazo: si va a la cabeza, agáchese; al pecho, ataje; a los pies, salte.',
        'La pelota va hacia donde el ponchador mira. A veces amaga: el brazo apunta a otro lado.',
        'Si lo ponchan, la tapa queda en el suelo y sube cuando se libre de otro pelotazo.',
        'Librarse varias veces seguidas suma puntos extra.',
        'Con tres respuestas correctas seguidas, un compañero le avisa qué hacer.',
        'Si se equivoca, se le cae la tapa: esa respuesta queda descartada.',
        'Teclas: 1 a 4 (o la letra) para responder; 1 a 3 para elegir la movida.'
      ],
      back: 'Volver',
      start: '¡A jugar!'
    }
  },
  en: {
    title: 'Yermis',
    hud: { score: 'Score', question: 'Question', tower: 'Tower', streak: 'In a row' },
    arm: { high: 'high', chest: 'straight', low: 'low' } satisfies Record<Height, string>,
    look: { high: 'at your head', chest: 'at your chest', low: 'at your feet' } satisfies Record<Height, string>,
    moves: { duck: 'Duck', catch: 'Catch', jump: 'Jump' } satisfies Record<Move, string>,
    moveFor: {
      duck: 'If it goes to the head',
      catch: 'If it goes to the chest',
      jump: 'If it goes to the feet'
    } satisfies Record<Move, string>,
    shouts: { duck: 'Duck!', catch: 'Catch it!', jump: 'Jump!' } satisfies Record<Move, string>,
    questionOf: (at: number, total: number) => `Question ${at} of ${total}`,
    prize: '1 cap',
    answers: 'Answers',
    crossed: 'ruled out',
    earn: 'Answer right to win the cap.',
    correct: 'Correct!',
    wrong: {
      banner: 'You dropped the cap!',
      title: 'You dropped the cap!',
      chosen: 'You answered',
      back: 'That answer is ruled out. You lose your answer streak and this question will give fewer points.',
      next: 'Pick it up and try again'
    },
    dodge: {
      title: 'Here comes the ball!',
      how: 'The ball goes where the thrower looks, even if the arm says otherwise.',
      reading: (arm: string, look: string) => `The arm points ${arm} and the eyes look ${look}.`,
      arm: 'Arm',
      look: 'Eyes',
      moves: 'Moves',
      tip: (shout: string) => `A teammate shouts: “${shout}”`,
      tipped: 'recommended',
      pending: (count: number) =>
        count === 1
          ? 'You have 1 cap on the ground: get clear and it goes up too.'
          : `You have ${count} caps on the ground: get clear and they go up too.`,
      streak: (bonus: number) => `You are on a roll: get clear for ${bonus} extra.`
    },
    flight: 'There it goes!',
    result: {
      safe: 'Dodged!',
      caught: 'Caught!',
      hit: 'You were hit!',
      stacked: (count: number) => (count === 1 ? 'You put 1 cap on the tower.' : `You put ${count} caps on the tower.`),
      was: (look: string, move: string) => `The ball went ${look}: you had to ${move}.`,
      verbs: { duck: 'duck', catch: 'catch it', jump: 'jump' } satisfies Record<Move, string>,
      left: 'The cap stayed on the ground: get clear of the next ball to put it up.',
      lastLeft: 'Your team will put up the caps left on the ground.',
      bonus: (bonus: number) => `Includes ${bonus} for your run.`
    },
    next: 'Next question',
    finish: 'Shout “Yermis”!',
    yermis: {
      banner: 'YERMIS!',
      title: 'Yermis! The tower is complete',
      text: (count: number) => `All ${count} caps are up and your team wins the match.`,
      one: 'The cap is up and your team wins the match.',
      next: 'See the result'
    },
    progress: (stacked: number, total: number, pending: number) =>
      `Tower: ${stacked} of ${total} caps${pending ? `. On the ground: ${pending}` : ''}`,
    live: {
      question: (at: number, text: string) => `Question ${at}. ${text}`,
      restart: 'A new match begins.'
    },
    summary: {
      kicker: 'The match is over',
      ranks: {
        1: 'Yermis champion!',
        2: 'What reflexes!',
        3: 'A fine match!',
        4: 'Match completed!'
      } satisfies Record<Rank, string>,
      text: (total: number) => `You answered all ${total} questions.`,
      score: 'Score',
      firstTry: 'First try',
      dodges: 'Balls avoided',
      catches: 'Catches',
      streak: 'Best run',
      attempts: 'Answers given',
      review: 'Review the answers',
      again: 'Play another match'
    },
    init: {
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Every right answer gives you a cap for the tower.',
        'Before placing it, get clear of the ball: to the head, duck; to the chest, catch; to the feet, jump.',
        'The ball goes where the thrower looks. Sometimes they fake: the arm points somewhere else.',
        'If you are hit, the cap stays on the ground and goes up when you get clear of another ball.',
        'Getting clear several times in a row adds extra points.',
        'Three right answers in a row and a teammate tells you what to do.',
        'If you get it wrong you drop the cap: that answer is ruled out.',
        'Keys: 1 to 4 (or the letter) to answer; 1 to 3 to pick the move.'
      ],
      back: 'Back',
      start: 'Let’s play!'
    }
  }
};
