import type { BirdId, DecoyId, Quality, Rank, Side } from '../types/types';

export const FX_COLORS = ['#ffcf4d', '#e8622c', '#17a398', '#ffffff', '#7fd36b'];

type Bird = {
  name: string;
  short: string;
  /** Cómo se reconoce cuando se asoma por cada lado. */
  look: Record<Side, string>;
  fact: string;
};

type Decoy = { name: string; look: string };

export const i18n = {
  es: {
    title: 'Avistamiento de aves',
    hud: { score: 'Puntos', question: 'Pregunta', birds: 'Aves', sharp: 'Nítidas' },
    points: 'puntos',
    birds: {
      condor: {
        name: 'Cóndor de los Andes',
        short: 'Cóndor',
        look: {
          head: 'cabeza sin plumas y cuello con collar blanco',
          tail: 'plumas negras muy anchas con el borde blanco'
        },
        fact: 'Es una de las aves voladoras más grandes del mundo y está en el escudo de Colombia.'
      },
      tucan: {
        name: 'Tucán',
        short: 'Tucán',
        look: {
          head: 'pico enorme de varios colores y pecho amarillo',
          tail: 'cola negra con una mancha roja debajo'
        },
        fact: 'Su pico es grande pero liviano, y le sirve para alcanzar los frutos.'
      },
      colibri: {
        name: 'Colibrí',
        short: 'Coli­brí',
        look: {
          head: 'pico largo y delgado como una aguja',
          tail: 'cola pequeña en forma de tijera, azul brillante'
        },
        fact: 'Puede quedarse suspendido en el aire y hasta volar hacia atrás.'
      },
      gallito: {
        name: 'Gallito de roca',
        short: 'Gallito',
        look: {
          head: 'cresta redonda de color naranja encendido',
          tail: 'cuerpo naranja con la cola negra y las alas grises'
        },
        fact: 'Los machos se reúnen a cantar y a danzar para atraer a las hembras.'
      },
      guacamaya: {
        name: 'Guacamaya roja',
        short: 'Guaca­maya',
        look: {
          head: 'cabeza roja, cara blanca y pico curvo muy fuerte',
          tail: 'cola larguísima roja, con alas amarillas y azules'
        },
        fact: 'Suele vivir en pareja y permanecer con ella por muchos años.'
      },
      barranquero: {
        name: 'Barranquero',
        short: 'Barran­quero',
        look: {
          head: 'antifaz negro y corona azul turquesa',
          tail: 'dos plumas largas terminadas como raquetas'
        },
        fact: 'Hace su nido en túneles que excava en los barrancos.'
      },
      garza: {
        name: 'Garza blanca',
        short: 'Garza',
        look: {
          head: 'cuello blanco muy largo y pico amarillo',
          tail: 'plumas blancas y patas negras muy largas'
        },
        fact: 'Pesca caminando despacio por aguas poco profundas.'
      },
      carpintero: {
        name: 'Carpintero real',
        short: 'Carpin­tero',
        look: {
          head: 'copete rojo y una raya blanca en la cara',
          tail: 'cola negra y puntiaguda, con el vientre a rayas'
        },
        fact: 'Golpea los troncos para buscar insectos y para hacer su nido.'
      }
    } satisfies Record<BirdId, Bird>,
    decoys: {
      heliconia: { name: 'una heliconia', look: 'puntas rojas y amarillas que no se mueven' },
      mariposa: { name: 'una mariposa', look: 'algo plano de un azul muy brillante' },
      frutas: { name: 'unas frutas', look: 'bolas naranjas apretadas en una rama' }
    } satisfies Record<DecoyId, Decoy>,
    qualities: { sharp: 'Nítida', fair: 'Regular', blurry: 'Borrosa' } satisfies Record<Quality, string>,
    questionOf: (at: number, total: number) => `Pregunta ${at} de ${total}`,
    prize: '1 foto',
    answers: 'Respuestas',
    crossed: 'descartada',
    earn: 'Responda bien para ganar una foto.',
    correct: '¡Correcto!',
    wrong: {
      banner: '¡Se espantaron!',
      title: '¡Se espantaron las aves!',
      chosen: 'Respondió',
      back: 'Esa respuesta queda descartada. Pierde la racha de respuestas y esta pregunta dará menos puntos.',
      next: 'Hacer silencio y volver a intentar'
    },
    search: {
      title: '¿A cuál le toma la foto?',
      help: 'Se asoman entre las hojas. Compare con el álbum: no todo es un ave.',
      group: 'Escondites',
      spot: (n: number, look: string) => `Escondite ${n}: ${look}`,
      guide: (n: number) => `La guía señala el escondite ${n}: le falta en el álbum.`,
      pointed: 'señalado por la guía',
      announce: 'Se asoman cosas en cuatro escondites. Elija uno con las teclas 1 a 4.'
    },
    focus: {
      title: 'Enfoque la cámara',
      help: 'Mueva el anillo hasta que se vea clara y tome la foto.',
      ring: 'Anillo de enfoque',
      less: 'Girar el anillo a la izquierda',
      more: 'Girar el anillo a la derecha',
      levels: ['Muy borrosa', 'Borrosa', 'Casi nítida', 'Nítida'],
      shoot: '¡Tomar la foto!',
      announce: 'Cámara lista. Ajuste el anillo de enfoque con las flechas y presione Enter.'
    },
    result: {
      fresh: '¡Nueva en el álbum!',
      again: 'Ya la tenía',
      blurry: 'Salió borrosa',
      decoy: 'No era un ave',
      was: (name: string) => `En la foto: ${name}.`,
      lost: 'Una foto borrosa no entra al álbum.',
      fair: 'Salió regular: vale la mitad.',
      sharp: 'Foto nítida.',
      bonus: (n: number) => `Incluye ${n} por ave nueva.`,
      album: (n: number) => `¡Álbum completo! Suma ${n}.`,
      stamps: { fresh: '¡Nueva!', again: 'Repetida', blurry: 'Borrosa', decoy: 'No es ave' }
    },
    next: 'Siguiente pregunta',
    finish: 'Ver el resultado',
    album: {
      title: (n: number, total: number) => `Álbum: ${n} de ${total} aves`,
      saved: 'en el álbum',
      missing: 'falta'
    },
    live: {
      question: (at: number, text: string) => `Pregunta ${at}. ${text}`,
      restart: 'Empieza una caminata nueva.'
    },
    summary: {
      kicker: 'Terminó la caminata',
      ranks: {
        1: '¡Ojo de águila!',
        2: '¡Gran observador de aves!',
        3: '¡Ya las va reconociendo!',
        4: '¡A seguir mirando!'
      } satisfies Record<Rank, string>,
      text: (total: number) => `Respondió las ${total} preguntas.`,
      score: 'Puntos',
      firstTry: 'Al primer intento',
      birds: 'Aves en el álbum',
      sharp: 'Fotos nítidas',
      photos: 'Fotos tomadas',
      attempts: 'Respuestas dadas',
      gallery: 'Su álbum',
      empty: 'El álbum quedó vacío.',
      review: 'Repasar las respuestas',
      again: 'Salir a caminar otra vez'
    },
    init: {
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada respuesta correcta le da una foto.',
        'En la selva se asoman cuatro cosas entre las hojas: elija a cuál le apunta.',
        'Compare con el álbum para reconocer cada ave por su cabeza o por su cola. No todo es un ave.',
        'Mueva el anillo de enfoque hasta que se vea clara y tome la foto. No hay límite de tiempo.',
        'Las aves nuevas dan puntos extra, y completar el álbum, todavía más.',
        'Con tres respuestas correctas seguidas, la guía le señala un ave que le falta.',
        'Si se equivoca, las aves se espantan: esa respuesta queda descartada.',
        'Teclas: 1 a 4 para responder y para elegir escondite; flechas y Enter para la cámara.'
      ],
      back: 'Volver',
      start: '¡A jugar!'
    }
  },
  en: {
    title: 'Birdwatching',
    hud: { score: 'Score', question: 'Question', birds: 'Birds', sharp: 'Sharp' },
    points: 'points',
    birds: {
      condor: {
        name: 'Andean condor',
        short: 'Condor',
        look: { head: 'bare head and a white collar', tail: 'very wide black feathers with white edges' },
        fact: 'It is one of the largest flying birds in the world and appears on Colombia’s coat of arms.'
      },
      tucan: {
        name: 'Toucan',
        short: 'Toucan',
        look: { head: 'huge multicolored bill and a yellow chest', tail: 'black tail with a red patch below' },
        fact: 'Its bill is large but light, and helps it reach fruit.'
      },
      colibri: {
        name: 'Hummingbird',
        short: 'Hummer',
        look: { head: 'long bill as thin as a needle', tail: 'small forked tail, bright blue' },
        fact: 'It can hover in the air and even fly backwards.'
      },
      gallito: {
        name: 'Cock-of-the-rock',
        short: 'Rock cock',
        look: { head: 'round bright orange crest', tail: 'orange body with black tail and grey wings' },
        fact: 'Males gather to call and dance to attract females.'
      },
      guacamaya: {
        name: 'Scarlet macaw',
        short: 'Macaw',
        look: {
          head: 'red head, white face and a strong curved bill',
          tail: 'very long red tail, with yellow and blue wings'
        },
        fact: 'It usually lives in pairs that stay together for many years.'
      },
      barranquero: {
        name: 'Motmot',
        short: 'Motmot',
        look: { head: 'black mask and turquoise crown', tail: 'two long feathers ending like rackets' },
        fact: 'It nests in tunnels it digs into earth banks.'
      },
      garza: {
        name: 'Great egret',
        short: 'Egret',
        look: { head: 'very long white neck and a yellow bill', tail: 'white plumes and very long black legs' },
        fact: 'It fishes walking slowly through shallow water.'
      },
      carpintero: {
        name: 'Woodpecker',
        short: 'Pecker',
        look: { head: 'red crest and a white stripe on the face', tail: 'pointed black tail and a barred belly' },
        fact: 'It hammers trunks to look for insects and to make its nest.'
      }
    } satisfies Record<BirdId, Bird>,
    decoys: {
      heliconia: { name: 'a heliconia', look: 'red and yellow tips that do not move' },
      mariposa: { name: 'a butterfly', look: 'something flat and very bright blue' },
      frutas: { name: 'some fruit', look: 'orange balls packed on a branch' }
    } satisfies Record<DecoyId, Decoy>,
    qualities: { sharp: 'Sharp', fair: 'Fair', blurry: 'Blurry' } satisfies Record<Quality, string>,
    questionOf: (at: number, total: number) => `Question ${at} of ${total}`,
    prize: '1 photo',
    answers: 'Answers',
    crossed: 'ruled out',
    earn: 'Answer correctly to earn a photo.',
    correct: 'Correct!',
    wrong: {
      banner: 'They flew off!',
      title: 'The birds flew off!',
      chosen: 'You answered',
      back: 'That answer is ruled out. You lose your answer streak and this question will give fewer points.',
      next: 'Keep quiet and retry'
    },
    search: {
      title: 'Which one do you photograph?',
      help: 'They peek through the leaves. Compare with the album: not everything is a bird.',
      group: 'Hiding places',
      spot: (n: number, look: string) => `Hiding place ${n}: ${look}`,
      guide: (n: number) => `The guide points at hiding place ${n}: it is missing from your album.`,
      pointed: 'pointed by the guide',
      announce: 'Something peeks from four hiding places. Pick one with keys 1 to 4.'
    },
    focus: {
      title: 'Focus the camera',
      help: 'Move the ring until it looks clear and take the photo.',
      ring: 'Focus ring',
      less: 'Turn the ring left',
      more: 'Turn the ring right',
      levels: ['Very blurry', 'Blurry', 'Almost sharp', 'Sharp'],
      shoot: 'Take the photo!',
      announce: 'Camera ready. Move the focus ring with the arrows and press Enter.'
    },
    result: {
      fresh: 'New in the album!',
      again: 'You had it already',
      blurry: 'It came out blurry',
      decoy: 'Not a bird',
      was: (name: string) => `In the photo: ${name}.`,
      lost: 'A blurry photo does not go into the album.',
      fair: 'Fair photo: worth half.',
      sharp: 'Sharp photo.',
      bonus: (n: number) => `Includes ${n} for a new bird.`,
      album: (n: number) => `Album complete! Adds ${n}.`,
      stamps: { fresh: 'New!', again: 'Repeated', blurry: 'Blurry', decoy: 'No bird' }
    },
    next: 'Next question',
    finish: 'See the result',
    album: {
      title: (n: number, total: number) => `Album: ${n} of ${total} birds`,
      saved: 'in the album',
      missing: 'missing'
    },
    live: {
      question: (at: number, text: string) => `Question ${at}. ${text}`,
      restart: 'A new walk begins.'
    },
    summary: {
      kicker: 'The walk is over',
      ranks: {
        1: 'Eagle eye!',
        2: 'Great birdwatcher!',
        3: 'You are getting to know them!',
        4: 'Keep looking!'
      } satisfies Record<Rank, string>,
      text: (total: number) => `You answered all ${total} questions.`,
      score: 'Score',
      firstTry: 'First try',
      birds: 'Birds in the album',
      sharp: 'Sharp photos',
      photos: 'Photos taken',
      attempts: 'Answers given',
      gallery: 'Your album',
      empty: 'The album is empty.',
      review: 'Review the answers',
      again: 'Walk again'
    },
    init: {
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Every right answer earns you a photo.',
        'Four things peek through the leaves: choose which one to aim at.',
        'Compare with the album to know each bird by its head or tail. Not everything is a bird.',
        'Move the focus ring until it looks clear and take the photo. There is no time limit.',
        'New birds give extra points, and completing the album even more.',
        'With three right answers in a row, the guide points out a bird you are missing.',
        'If you get it wrong the birds fly off: that answer is ruled out.',
        'Keys: 1 to 4 to answer and to pick a hiding place; arrows and Enter for the camera.'
      ],
      back: 'Back',
      start: 'Let’s play!'
    }
  }
};
