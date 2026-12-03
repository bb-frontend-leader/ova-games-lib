import { BOOST, HEALTH, REPAIR, SAFE, STREAK } from './net';

import type { Enemy, Kind, Rank } from '../types/types';

export const FX = {
  build: ['#7cf5c8', '#ffd84d', '#ffffff', '#4cc3ff'],
  party: ['#7cf5c8', '#ffd84d', '#ff4f9a', '#4cc3ff', '#ff8a3d', '#ffffff']
};

/** El color con el que se reconoce cada defensa. */
export const KIND_COLORS: Record<Kind, string> = { firewall: '#ff9a52', antivirus: '#5cc8ff', filter: '#ffd84d' };

interface Texts {
  title: string;
  hud: { score: string; question: string; server: string; stopped: string };
  questionOf: (at: number, total: number) => string;
  reward: { first: string; retry: string };
  earn: { first: string; retry: string };
  answers: string;
  crossed: string;
  correct: string;
  streak: (bonus: number) => string;
  repaired: (value: number) => string;
  wrong: { title: string; chosen: string; text: string; next: string };
  right: { title: { strong: string; plain: string }; got: { strong: string; plain: string }; next: string };
  kinds: Record<Kind, { name: string; vs: string }>;
  enemies: Record<Enemy, { name: string; count: (n: number) => string; about: string }>;
  place: { title: string; help: string; keys: string; boost: string };
  desk: {
    network: (at: number, total: number) => string;
    wave: (at: number, total: number) => string;
    coming: string;
    safe: string;
    choose: string;
    strong: string;
    pick: string;
    here: (row: number, col: number) => string;
    covers: (n: number) => string;
    install: string;
    onPath: string;
    server: string;
    entry: string;
    taken: (kind: string) => string;
    running: string;
    skip: string;
  };
  cell: {
    position: (row: number, col: number) => string;
    path: (step: number) => string;
    entry: string;
    server: string;
    free: (n: number) => string;
    defense: (kind: string, strong: boolean, n: number) => string;
  };
  wave: { title: string; text: string };
  report: {
    clean: string;
    passed: (n: number) => string;
    stopped: (done: number, total: number) => string;
    lost: (value: number) => string;
    intact: string;
    down: string;
    bonus: string;
    safe: string;
    open: string;
    network: (health: number) => string;
    goTo: (at: number) => string;
    next: string;
    summary: string;
  };
  facts: string[];
  scene: {
    board: (at: number) => string;
    internet: string;
    server: string;
    wrong: string;
    ready: { strong: string; plain: string };
    running: string;
    clean: string;
    passed: string;
    safe: string;
  };
  summary: {
    kicker: string;
    ranks: Record<Rank, string>;
    text: (done: number, total: number) => string;
    maps: string;
    map: (at: number, health: number) => string;
    safe: string;
    open: string;
    score: string;
    firstTry: string;
    stopped: string;
    networks: string;
    clean: string;
    strong: string;
    review: string;
    again: string;
  };
  live: { question: (at: number, question: string) => string; restart: string };
  init: { play: string; back: string; start: string; rulesTitle: string; rules: string[] };
}

/** Cómo quedó el servidor tras una oleada. `health` es la protección que le queda. */
export const damageText = (t: Texts, { clean, damage }: { clean: boolean; damage: number }, health: number) =>
  clean ? t.report.intact : health === 0 ? t.report.down : t.report.lost(damage);

/** Por qué no se puede instalar sobre una casilla del camino. */
export const blockedText = (t: Texts, path: number[], cell: number) =>
  cell === path[0] ? t.desk.entry : cell === path[path.length - 1] ? t.desk.server : t.desk.onPath;

export const i18n: Record<'es' | 'en', Texts> = {
  es: {
    title: 'Guardianes de la red',
    hud: { score: 'Puntos', question: 'Pregunta', server: 'Servidor', stopped: 'Bloqueados' },
    questionOf: (at, total) => `Pregunta ${at} de ${total}`,
    reward: { first: 'Vale 20 puntos', retry: 'Vale 10 puntos' },
    earn: {
      first: 'Acierte a la primera y gane una defensa reforzada.',
      retry: 'Si acierta ahora, gana una defensa.'
    },
    answers: 'Respuestas',
    crossed: 'descartada',
    correct: '¡Correcto!',
    streak: (bonus) => `¡Racha de ${STREAK}! +${bonus}`,
    repaired: (value) => `La racha reparó el servidor: +${value}.`,
    wrong: {
      title: '¡Acceso denegado!',
      chosen: 'Respondió',
      text: 'El sistema rechazó esa respuesta: queda descartada y pierde la racha.',
      next: 'Intentar de nuevo'
    },
    right: {
      title: { strong: '¡Defensa reforzada!', plain: 'Defensa lista' },
      got: {
        strong: 'Golpea más fuerte que una normal. Ahora escoja cuál es y dónde ponerla.',
        plain: 'Ahora escoja cuál es y dónde ponerla.'
      },
      next: 'Ir a la red'
    },
    kinds: {
      firewall: { name: 'Cortafuegos', vs: 'Fuerte contra gusanos' },
      antivirus: { name: 'Antivirus', vs: 'Fuerte contra troyanos' },
      filter: { name: 'Filtro de correo', vs: 'Fuerte contra virus' }
    },
    enemies: {
      bug: {
        name: 'Virus',
        count: (n) => `${n} virus`,
        about: 'Llega pegado a archivos y correos.'
      },
      worm: {
        name: 'Gusano',
        count: (n) => (n === 1 ? '1 gusano' : `${n} gusanos`),
        about: 'Débil, pero llega en grupo.'
      },
      trojan: {
        name: 'Troyano',
        count: (n) => (n === 1 ? '1 troyano' : `${n} troyanos`),
        about: 'Se disfraza y resiste mucho.'
      }
    },
    place: {
      title: 'Prepare la defensa',
      help: 'Escoja la defensa y toque una casilla libre para ver qué alcanza. Tóquela otra vez, o pulse «Instalar», para recibir la oleada.',
      keys: 'Con teclado: 1, 2 y 3 escogen la defensa, las flechas recorren la red y Enter escoge la casilla.',
      boost: `Cada defensa alcanza las casillas que la rodean y pega ${BOOST} veces más fuerte contra su especialidad.`
    },
    desk: {
      network: (at, total) => `Red ${at} de ${total}`,
      wave: (at, total) => `Oleada ${at} de ${total}`,
      coming: 'Viene',
      safe: `Protegida con ${SAFE} o más`,
      choose: 'Defensa',
      strong: 'reforzada',
      pick: 'Toque una casilla libre de la red.',
      here: (row, col) => `Fila ${row}, columna ${col}`,
      covers: (n) =>
        n === 0
          ? 'No alcanza el camino'
          : n === 1
            ? 'Alcanza 1 casilla del camino'
            : `Alcanza ${n} casillas del camino`,
      install: 'Instalar',
      onPath: 'Ese es el camino de los intrusos: no se instala nada encima.',
      server: 'Ahí está el servidor que hay que proteger.',
      entry: 'Por ahí entran los intrusos.',
      taken: (kind) => `Ahí ya está: ${kind}.`,
      running: 'La oleada está pasando…',
      skip: 'Saltar la oleada'
    },
    cell: {
      position: (row, col) => `Fila ${row}, columna ${col}`,
      path: (step) => `camino, paso ${step}`,
      entry: 'entrada desde internet',
      server: 'servidor',
      free: (n) => `libre, alcanzaría ${n} del camino`,
      defense: (kind, strong, n) => `${kind}${strong ? ' reforzado' : ''}, alcanza ${n} del camino`
    },
    wave: { title: '¡Oleada en camino!', text: 'Las defensas disparan solas contra lo que alcanzan.' },
    report: {
      clean: '¡Oleada bloqueada!',
      passed: (n) => (n === 1 ? 'Pasó 1 intruso' : `Pasaron ${n} intrusos`),
      stopped: (done, total) => `Bloqueó ${done} de ${total}.`,
      lost: (value) => `El servidor perdió ${value} de protección.`,
      intact: 'El servidor no sufrió daños.',
      down: 'El servidor quedó sin protección.',
      bonus: 'Oleada perfecta',
      safe: '¡Red protegida!',
      open: 'La red quedó vulnerable',
      network: (health) => `Terminó con ${health} de ${HEALTH} de protección.`,
      goTo: (at) => `Ir a la red ${at}`,
      next: 'Siguiente pregunta',
      summary: 'Ver el informe'
    },
    facts: [
      'Un cortafuegos revisa qué conexiones entran y salen, y bloquea las que incumplen sus reglas.',
      'Un gusano informático se copia solo de un equipo a otro a través de la red.',
      'Un troyano se disfraza de programa útil para que la misma persona lo instale.',
      'Un virus informático se pega a un archivo y se propaga cuando ese archivo se abre.',
      'Una contraseña larga y distinta para cada servicio es mucho más segura.',
      'La verificación en dos pasos protege la cuenta aunque alguien conozca la contraseña.',
      'Actualizar los programas corrige fallas de seguridad ya conocidas.',
      'Un mensaje que pide datos con urgencia puede ser una suplantación: conviene verificarlo por otro medio.',
      'Las copias de seguridad permiten recuperar la información después de un ataque.',
      'Un soporte técnico serio no necesita que usted le diga su contraseña.'
    ],
    scene: {
      board: (at) => `Mapa de la red ${at}: el camino va de internet al servidor.`,
      internet: 'Internet',
      server: 'Servidor',
      wrong: '¡Acceso denegado!',
      ready: { strong: '¡Defensa reforzada!', plain: '¡Defensa lista!' },
      running: '¡Oleada en camino!',
      clean: '¡Bloqueada!',
      passed: '¡Se coló un intruso!',
      safe: '¡Red protegida!'
    },
    summary: {
      kicker: 'Informe de seguridad',
      ranks: { 1: '¡Red blindada!', 2: 'Red segura', 3: 'Red en alerta', 4: 'A seguir practicando' },
      text: (done, total) => `Bloqueó ${done} de ${total} intrusos.`,
      maps: 'Sus redes',
      map: (at, health) => `Red ${at}: ${health} de ${HEALTH}`,
      safe: 'protegida',
      open: 'vulnerable',
      score: 'Puntos',
      firstTry: 'A la primera',
      stopped: 'Bloqueados',
      networks: 'Redes protegidas',
      clean: 'Oleadas perfectas',
      strong: 'Reforzadas',
      review: 'Repasar las preguntas',
      again: 'Defender otra red'
    },
    live: { question: (at, question) => `Pregunta ${at}: ${question}`, restart: 'Nueva defensa.' },
    init: {
      play: 'Jugar',
      back: 'Volver',
      start: '¡A defender!',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'Cada respuesta correcta entrega una defensa. A la primera, sale reforzada.',
        'Mire qué oleada viene, escoja la defensa y póngala junto al camino. Se queda para las oleadas siguientes.',
        `Alcanza las casillas que la rodean y pega ${BOOST} veces más fuerte contra su especialidad: cortafuegos contra gusanos, antivirus contra troyanos y filtro de correo contra virus.`,
        `Cada intruso que llega al servidor le quita protección. La red queda protegida si termina con ${SAFE} de ${HEALTH} o más.`,
        `Cada ${STREAK} aciertos seguidos a la primera reparan ${REPAIR} puntos del servidor.`
      ]
    }
  },
  en: {
    title: 'Guardians of the network',
    hud: { score: 'Score', question: 'Question', server: 'Server', stopped: 'Blocked' },
    questionOf: (at, total) => `Question ${at} of ${total}`,
    reward: { first: 'Worth 20 points', retry: 'Worth 10 points' },
    earn: {
      first: 'Get it right first time to win a reinforced defence.',
      retry: 'Get it right now to win a defence.'
    },
    answers: 'Answers',
    crossed: 'ruled out',
    correct: 'Correct!',
    streak: (bonus) => `${STREAK} in a row! +${bonus}`,
    repaired: (value) => `Your streak repaired the server: +${value}.`,
    wrong: {
      title: 'Access denied!',
      chosen: 'You answered',
      text: 'The system rejected that answer: it is ruled out and your streak is over.',
      next: 'Try again'
    },
    right: {
      title: { strong: 'Reinforced defence!', plain: 'Defence ready' },
      got: {
        strong: 'It hits harder than a regular one. Now choose which one and where to put it.',
        plain: 'Now choose which one and where to put it.'
      },
      next: 'Go to the network'
    },
    kinds: {
      firewall: { name: 'Firewall', vs: 'Strong against worms' },
      antivirus: { name: 'Antivirus', vs: 'Strong against trojans' },
      filter: { name: 'Mail filter', vs: 'Strong against viruses' }
    },
    enemies: {
      bug: {
        name: 'Virus',
        count: (n) => (n === 1 ? '1 virus' : `${n} viruses`),
        about: 'It travels with files and emails.'
      },
      worm: {
        name: 'Worm',
        count: (n) => (n === 1 ? '1 worm' : `${n} worms`),
        about: 'Weak, but it comes in swarms.'
      },
      trojan: {
        name: 'Trojan',
        count: (n) => (n === 1 ? '1 trojan' : `${n} trojans`),
        about: 'It wears a disguise and is very tough.'
      }
    },
    place: {
      title: 'Set up the defence',
      help: 'Choose a defence and tap a free square to see what it reaches. Tap it again, or press “Install”, to face the wave.',
      keys: 'With a keyboard: 1, 2 and 3 choose the defence, arrows move around the network and Enter picks the square.',
      boost: `Each defence reaches the squares around it and hits ${BOOST} times harder against its speciality.`
    },
    desk: {
      network: (at, total) => `Network ${at} of ${total}`,
      wave: (at, total) => `Wave ${at} of ${total}`,
      coming: 'Incoming',
      safe: `Protected with ${SAFE} or more`,
      choose: 'Defence',
      strong: 'reinforced',
      pick: 'Tap a free square of the network.',
      here: (row, col) => `Row ${row}, column ${col}`,
      covers: (n) =>
        n === 0 ? 'It does not reach the path' : n === 1 ? 'Reaches 1 path square' : `Reaches ${n} path squares`,
      install: 'Install',
      onPath: 'That is the intruders’ path: nothing can be installed on it.',
      server: 'That is the server you must protect.',
      entry: 'Intruders come in there.',
      taken: (kind) => `Already taken: ${kind}.`,
      running: 'The wave is coming through…',
      skip: 'Skip the wave'
    },
    cell: {
      position: (row, col) => `Row ${row}, column ${col}`,
      path: (step) => `path, step ${step}`,
      entry: 'entry from the internet',
      server: 'server',
      free: (n) => `free, would reach ${n} of the path`,
      defense: (kind, strong, n) => `${strong ? 'reinforced ' : ''}${kind}, reaches ${n} of the path`
    },
    wave: { title: 'Wave incoming!', text: 'Defences fire on their own at whatever they reach.' },
    report: {
      clean: 'Wave blocked!',
      passed: (n) => (n === 1 ? '1 intruder got through' : `${n} intruders got through`),
      stopped: (done, total) => `You blocked ${done} of ${total}.`,
      lost: (value) => `The server lost ${value} protection.`,
      intact: 'The server took no damage.',
      down: 'The server has no protection left.',
      bonus: 'Perfect wave',
      safe: 'Network protected!',
      open: 'The network is exposed',
      network: (health) => `It ended with ${health} of ${HEALTH} protection.`,
      goTo: (at) => `Go to network ${at}`,
      next: 'Next question',
      summary: 'See the report'
    },
    facts: [
      'A firewall checks which connections come in and out, and blocks those that break its rules.',
      'A computer worm copies itself from one device to another across the network.',
      'A trojan poses as a useful program so that people install it themselves.',
      'A computer virus attaches to a file and spreads when that file is opened.',
      'A long password, different for each service, is far safer.',
      'Two-step verification protects an account even if someone knows the password.',
      'Updating programs fixes known security flaws.',
      'A message asking for data urgently may be impersonation: check it another way.',
      'Backups let you recover information after an attack.',
      'Genuine technical support does not need you to tell them your password.'
    ],
    scene: {
      board: (at) => `Map of network ${at}: the path goes from the internet to the server.`,
      internet: 'Internet',
      server: 'Server',
      wrong: 'Access denied!',
      ready: { strong: 'Reinforced defence!', plain: 'Defence ready!' },
      running: 'Wave incoming!',
      clean: 'Blocked!',
      passed: 'An intruder got in!',
      safe: 'Network protected!'
    },
    summary: {
      kicker: 'Security report',
      ranks: { 1: 'Armoured network!', 2: 'Secure network', 3: 'Network on alert', 4: 'Keep practising' },
      text: (done, total) => `You blocked ${done} of ${total} intruders.`,
      maps: 'Your networks',
      map: (at, health) => `Network ${at}: ${health} of ${HEALTH}`,
      safe: 'protected',
      open: 'exposed',
      score: 'Score',
      firstTry: 'First try',
      stopped: 'Blocked',
      networks: 'Protected networks',
      clean: 'Perfect waves',
      strong: 'Reinforced',
      review: 'Review the questions',
      again: 'Defend another network'
    },
    live: { question: (at, question) => `Question ${at}: ${question}`, restart: 'New defence.' },
    init: {
      play: 'Play',
      back: 'Back',
      start: 'Defend!',
      rulesTitle: 'How to play',
      rules: [
        'Each correct answer gives you a defence. First time right, it is reinforced.',
        'See which wave is coming, choose the defence and put it next to the path. It stays for the next waves.',
        `It reaches the squares around it and hits ${BOOST} times harder against its speciality: firewall against worms, antivirus against trojans and mail filter against viruses.`,
        `Each intruder that reaches the server takes protection away. The network is protected if it ends with ${SAFE} of ${HEALTH} or more.`,
        `Every ${STREAK} first-try answers in a row repair ${REPAIR} server points.`
      ]
    }
  }
};
