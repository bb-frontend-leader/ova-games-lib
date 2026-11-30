import type { ColorId, PartId, Rank } from '../types/types';

export const COLORS: Record<ColorId, string> = {
  red: '#e53935',
  orange: '#fb8c00',
  yellow: '#fdd835',
  green: '#2eab4f',
  teal: '#14b8c4',
  blue: '#2f62d9',
  purple: '#8e44c4',
  pink: '#f15bb5'
};

/** Una pieza sin pintar: papel maché. */
export const PAPER = '#efe7d8';

export const FX_COLORS = Object.values(COLORS);

const join = (list: string[], and: string) =>
  list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} ${and} ${list[list.length - 1]}`;

export const i18n = {
  es: {
    title: 'El carnaval',
    hud: { score: 'Puntos', question: 'Pregunta', pieces: 'Piezas', run: 'Racha' },
    parts: {
      sun: 'Sol',
      crest: 'Penacho',
      beak: 'Pico',
      body: 'Cuerpo',
      chest: 'Pecho',
      wingL: 'Ala izquierda',
      wingR: 'Ala derecha',
      tail: 'Cola',
      flags: 'Banderas',
      flowers: 'Flores',
      skirt: 'Faldón',
      wheels: 'Ruedas'
    } satisfies Record<PartId, string>,
    colors: {
      red: 'rojo',
      orange: 'naranja',
      yellow: 'amarillo',
      green: 'verde',
      teal: 'turquesa',
      blue: 'azul',
      purple: 'morado',
      pink: 'rosado'
    } satisfies Record<ColorId, string>,
    stretchOf: (at: number, total: number) => `Pregunta ${at} de ${total}`,
    prize: (count: number) => (count === 1 ? '1 brochazo' : `${count} brochazos`),
    answers: 'Respuestas',
    crossed: 'descartada',
    earn: 'Responda bien para pintar la carroza.',
    correct: '¡Correcto!',
    wrong: {
      banner: '¡Se regó la pintura!',
      title: '¡Se regó la pintura!',
      chosen: 'Respondió',
      back: 'Esa respuesta queda descartada. Pierde la racha y esta pregunta dará menos puntos.',
      next: 'Limpiar y volver a intentar'
    },
    paint: {
      title: 'Pinte su carroza',
      painting: '¡Pintando!',
      how: 'Elija un color y toque una pieza de la carroza o su botón.',
      retouch: 'La carroza está completa: la pieza que retoque quedará con escarcha.',
      left: (count: number) => (count === 1 ? 'Queda 1 brochazo' : `Quedan ${count} brochazos`),
      wish: 'El público pide',
      golden: 'Brocha con escarcha: +20',
      palette: 'Colores',
      pieces: 'Piezas de la carroza',
      wished: 'lo pide el público',
      bare: 'sin pintar',
      glitter: 'con escarcha',
      done: 'ya pintada'
    },
    progress: (count: number, total: number) => `Su carroza: ${count} de ${total} piezas pintadas`,
    result: {
      applause: '¡El público aplaude!',
      golden: '¡Qué brillo!',
      plain: '¡Quedó pintado!',
      parade: '¡A desfilar!',
      wished: 'gusto del público',
      glitter: 'escarcha',
      stroke: (part: string, color: string) => `${part}: ${color}`,
      list: 'Lo que pintó'
    },
    next: 'Siguiente pregunta',
    finish: 'Salir al desfile',
    done: '¡Al desfile!',
    parade: {
      text: 'Su carroza está desfilando entre las comparsas.',
      next: 'Ver el premio'
    },
    live: {
      question: (at: number, text: string) => `Pregunta ${at}. ${text}`,
      restart: 'Empieza una carroza nueva.',
      join: (list: string[]) => join(list, 'y')
    },
    summary: {
      kicker: 'Su carroza ya desfiló',
      ranks: {
        1: '¡Ganó el Congo de Oro!',
        2: '¡Gran ovación!',
        3: '¡Buen desfile!',
        4: '¡Desfile cumplido!'
      } satisfies Record<Rank, string>,
      text: (total: number) => `Respondió las ${total} preguntas.`,
      score: 'Puntos',
      firstTry: 'Al primer intento',
      wishes: 'Gustos del público',
      glitter: 'Piezas con escarcha',
      colors: 'Colores usados',
      attempts: 'Respuestas dadas',
      float: 'Así quedó su carroza',
      review: 'Repasar las respuestas',
      again: 'Pintar otra carroza'
    },
    init: {
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada respuesta correcta le da brochazos para pintar la carroza.',
        'Elija un color y toque una pieza de la carroza (o su botón).',
        'El público pide un color: si lo usa, suma 10 puntos más.',
        'Tres aciertos seguidos cargan la brocha de escarcha: 20 puntos más.',
        'Primero se pintan las piezas que faltan; con la carroza completa puede retocarlas.',
        'Si se equivoca, se riega la pintura: esa respuesta queda descartada.',
        'Al final, su carroza sale al desfile.',
        'Teclas: 1 a 4 (o la letra) para responder.'
      ],
      back: 'Volver',
      start: '¡A pintar!'
    }
  },
  en: {
    title: 'The carnival',
    hud: { score: 'Score', question: 'Question', pieces: 'Pieces', run: 'Streak' },
    parts: {
      sun: 'Sun',
      crest: 'Crest',
      beak: 'Beak',
      body: 'Body',
      chest: 'Chest',
      wingL: 'Left wing',
      wingR: 'Right wing',
      tail: 'Tail',
      flags: 'Flags',
      flowers: 'Flowers',
      skirt: 'Skirt',
      wheels: 'Wheels'
    } satisfies Record<PartId, string>,
    colors: {
      red: 'red',
      orange: 'orange',
      yellow: 'yellow',
      green: 'green',
      teal: 'teal',
      blue: 'blue',
      purple: 'purple',
      pink: 'pink'
    } satisfies Record<ColorId, string>,
    stretchOf: (at: number, total: number) => `Question ${at} of ${total}`,
    prize: (count: number) => (count === 1 ? '1 brush stroke' : `${count} brush strokes`),
    answers: 'Answers',
    crossed: 'ruled out',
    earn: 'Answer right to paint the float.',
    correct: 'Correct!',
    wrong: {
      banner: 'Paint spill!',
      title: 'You spilled the paint!',
      chosen: 'You answered',
      back: 'That answer is ruled out. You lose your streak and this question will give fewer points.',
      next: 'Clean up and try again'
    },
    paint: {
      title: 'Paint your float',
      painting: 'Painting!',
      how: 'Pick a colour and tap a piece of the float or its button.',
      retouch: 'The float is complete: the piece you touch up will get glitter.',
      left: (count: number) => (count === 1 ? '1 stroke left' : `${count} strokes left`),
      wish: 'The crowd wants',
      golden: 'Glitter brush: +20',
      palette: 'Colours',
      pieces: 'Pieces of the float',
      wished: 'the crowd wants it',
      bare: 'not painted',
      glitter: 'with glitter',
      done: 'already painted'
    },
    progress: (count: number, total: number) => `Your float: ${count} of ${total} pieces painted`,
    result: {
      applause: 'The crowd cheers!',
      golden: 'So shiny!',
      plain: 'All painted!',
      parade: 'Off to the parade!',
      wished: 'crowd favourite',
      glitter: 'glitter',
      stroke: (part: string, color: string) => `${part}: ${color}`,
      list: 'What you painted'
    },
    next: 'Next question',
    finish: 'Join the parade',
    done: 'Parade time!',
    parade: {
      text: 'Your float is parading among the dancers.',
      next: 'See your prize'
    },
    live: {
      question: (at: number, text: string) => `Question ${at}. ${text}`,
      restart: 'A new float begins.',
      join: (list: string[]) => join(list, 'and')
    },
    summary: {
      kicker: 'Your float has paraded',
      ranks: {
        1: 'You won the Golden Drum!',
        2: 'Standing ovation!',
        3: 'A fine parade!',
        4: 'Parade completed!'
      } satisfies Record<Rank, string>,
      text: (total: number) => `You answered all ${total} questions.`,
      score: 'Score',
      firstTry: 'First try',
      wishes: 'Crowd favourites',
      glitter: 'Glitter pieces',
      colors: 'Colours used',
      attempts: 'Answers given',
      float: 'This is your float',
      review: 'Review the answers',
      again: 'Paint another float'
    },
    init: {
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Every right answer gives you brush strokes to paint the float.',
        'Pick a colour and tap a piece of the float (or its button).',
        'The crowd asks for a colour: use it for 10 extra points.',
        'Three right answers in a row load the glitter brush: 20 extra points.',
        'Bare pieces are painted first; once the float is complete you can touch it up.',
        'If you get it wrong you spill the paint: that answer is ruled out.',
        'At the end your float joins the parade.',
        'Keys: 1 to 4 (or the letter) to answer.'
      ],
      back: 'Back',
      start: 'Let’s paint!'
    }
  }
};
