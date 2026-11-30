export const SCORE = {
  /** Por cada paso que queda en su puesto en la primera salida. */
  seat: 10,
  /** Por cada paso que queda en su puesto en salidas posteriores. */
  retry: 6,
  /** Tramo completo a la primera y sin ayudas. */
  bonus: 20
};

export const START_HELPS = 2;
export const MAX_HELPS = 3;

/** Duración (ms) del recorrido al salir: al llegar y al frenar por un error. */
export const DRIVE_MS = { ok: 2600, wrong: 1500 };

export const FX_COLORS = ['#ffd23f', '#e63946', '#1d9bf0', '#2a9d4a', '#ffffff'];

/**
 * Aspecto de los pasajeros. Se asigna por la posición en el paradero (desordenada), nunca por el orden correcto:
 * así los colores no delatan la respuesta.
 */
export const LOOKS = [
  { shirt: '#e63946', skin: '#e0a878', head: 'hat' },
  { shirt: '#1d4ed8', skin: '#8d5a3b', head: 'cap' },
  { shirt: '#2a9d4a', skin: '#f1c7a3', head: 'braid' },
  { shirt: '#f4a300', skin: '#c98e63', head: 'hat' },
  { shirt: '#7b2cbf', skin: '#e0a878', head: 'hair' },
  { shirt: '#0e7c86', skin: '#c98e63', head: 'cap' },
  { shirt: '#c2185b', skin: '#f1c7a3', head: 'braid' },
  { shirt: '#5d4037', skin: '#8d5a3b', head: 'hat' }
] as const;

/** Nivel final según los tramos ordenados a la primera. */
export const rankOf = (firstTry: number, total: number): 1 | 2 | 3 | 4 => {
  const ratio = total ? firstTry / total : 0;

  if (ratio === 1) return 1;
  if (ratio >= 0.6) return 2;

  return ratio >= 0.3 ? 3 : 4;
};

export const i18n = {
  es: {
    hud: { score: 'Puntos', streak: 'Racha', helps: 'Ayudas' },
    route: 'Ruta del viaje',
    stop: { done: 'visitado', current: 'destino actual', next: 'pendiente' },
    horn: '¡Piii, piii!',
    banner: (town: string) => `A ${town}`,
    arrived: 'Bienvenidos a',
    trip: (at: number, total: number) => `Tramo ${at} de ${total}`,
    seats: 'Puestos de la chiva, en orden',
    queue: 'En el paradero',
    seat: (n: number) => `Puesto ${n}`,
    free: 'libre',
    board: (text: string, seat: number) => `Subir al puesto ${seat}: ${text}`,
    leave: (text: string, seat: number) => `Bajar del puesto ${seat}: ${text}`,
    full: 'Ya van todos a bordo.',
    onBoard: 'Ya subió',
    locked: 'en su puesto',
    wrongSeat: 'no va aquí',
    help: 'Ayudante',
    helpHint: 'El ayudante sienta un pasajero en su puesto',
    clear: 'Bajar todos',
    depart: '¡Arrancar!',
    missing: (n: number) => (n === 1 ? 'Falta 1 pasajero por subir.' : `Faltan ${n} pasajeros por subir.`),
    ready: 'Todos a bordo. Revise el orden y arranque.',
    instruction: 'Toque los pasos en orden. Para corregir, toque un puesto.',
    driving: 'La chiva va en camino…',
    verdict: {
      ok: (town: string) => `¡Llegó a ${town}!`,
      ko: '¡Frenó la chiva!',
      koText: (right: number, total: number) =>
        right === 0
          ? 'Ningún pasajero va en su puesto. Todos vuelven al paradero.'
          : `${right} de ${total} van en su puesto y se quedan. Los demás vuelven al paradero.`,
      bonus: (points: number) => `A la primera y sin ayudas: +${points}`,
      earned: 'Ganó una ayuda',
      retry: 'Volver a subir',
      next: 'Siguiente pueblo',
      finish: 'Ver resultados'
    },
    live: {
      boarded: (text: string, seat: number) => `${text}, al puesto ${seat}.`,
      left: (text: string) => `${text}, de vuelta al paradero.`,
      cleared: 'Los pasajeros sin confirmar volvieron al paradero.',
      helped: (text: string, seat: number) => `El ayudante sentó ${text} en el puesto ${seat}.`,
      retry: 'Vuelva a subir a los pasajeros que faltan.',
      next: (town: string) => `Nuevo destino: ${town}.`,
      restart: 'El viaje empieza de nuevo.'
    },
    summary: {
      kicker: 'Fin del recorrido',
      ranks: { 1: '¡Viaje perfecto!', 2: '¡Gran viaje!', 3: '¡Buen viaje!', 4: '¡Viaje completado!' },
      text: (towns: number) => (towns === 1 ? 'Llevó la chiva hasta su destino.' : `Recorrió los ${towns} pueblos.`),
      score: 'Puntos',
      towns: 'Pueblos',
      firstTry: 'A la primera',
      departures: 'Salidas',
      streak: 'Mejor racha',
      helps: 'Ayudas usadas',
      review: 'Repasar las secuencias',
      again: 'Viajar de nuevo'
    },
    init: {
      title: 'La chiva',
      play: 'Jugar',
      rulesTitle: '¿Cómo se juega?',
      rules: [
        'En cada pueblo hay una secuencia desordenada: sus pasos esperan en el paradero.',
        'Toque los pasos en el orden correcto: cada uno se sienta en el siguiente puesto libre.',
        'Para corregir, toque un puesto y su pasajero vuelve al paradero.',
        'Cuando todos estén a bordo, pulse «¡Arrancar!». Los pasos bien puestos quedan confirmados.',
        'El ayudante sienta un paso en su lugar. Gana una ayuda al ordenar un tramo a la primera.'
      ],
      back: 'Volver',
      start: 'Subir a la chiva'
    }
  },
  en: {
    hud: { score: 'Score', streak: 'Streak', helps: 'Helps' },
    route: 'Trip route',
    stop: { done: 'visited', current: 'current destination', next: 'pending' },
    horn: 'Beep, beep!',
    banner: (town: string) => `To ${town}`,
    arrived: 'Welcome to',
    trip: (at: number, total: number) => `Leg ${at} of ${total}`,
    seats: 'Bus seats, in order',
    queue: 'At the stop',
    seat: (n: number) => `Seat ${n}`,
    free: 'empty',
    board: (text: string, seat: number) => `Board seat ${seat}: ${text}`,
    leave: (text: string, seat: number) => `Leave seat ${seat}: ${text}`,
    full: 'Everyone is on board.',
    onBoard: 'On board',
    locked: 'in place',
    wrongSeat: 'does not go here',
    help: 'Helper',
    helpHint: 'The helper seats one passenger in the right place',
    clear: 'Everyone off',
    depart: 'Drive!',
    missing: (n: number) => (n === 1 ? '1 passenger still has to board.' : `${n} passengers still have to board.`),
    ready: 'Everyone is on board. Check the order and drive.',
    instruction: 'Select the steps in order. To fix one, select its seat.',
    driving: 'The bus is on its way…',
    verdict: {
      ok: (town: string) => `You reached ${town}!`,
      ko: 'The bus stopped!',
      koText: (right: number, total: number) =>
        right === 0
          ? 'No passenger is in the right seat. They all go back to the stop.'
          : `${right} of ${total} are in the right seat and stay. The rest go back to the stop.`,
      bonus: (points: number) => `First try without help: +${points}`,
      earned: 'You earned a help',
      retry: 'Board again',
      next: 'Next town',
      finish: 'See results'
    },
    live: {
      boarded: (text: string, seat: number) => `${text}, seat ${seat}.`,
      left: (text: string) => `${text}, back to the stop.`,
      cleared: 'Unconfirmed passengers went back to the stop.',
      helped: (text: string, seat: number) => `The helper put ${text} in seat ${seat}.`,
      retry: 'Board the missing passengers again.',
      next: (town: string) => `New destination: ${town}.`,
      restart: 'The trip starts again.'
    },
    summary: {
      kicker: 'End of the trip',
      ranks: { 1: 'Perfect trip!', 2: 'Great trip!', 3: 'Good trip!', 4: 'Trip completed!' },
      text: (towns: number) =>
        towns === 1 ? 'You drove the bus to its destination.' : `You visited all ${towns} towns.`,
      score: 'Score',
      towns: 'Towns',
      firstTry: 'First try',
      departures: 'Departures',
      streak: 'Best streak',
      helps: 'Helps used',
      review: 'Review the sequences',
      again: 'Travel again'
    },
    init: {
      title: 'The chiva bus',
      play: 'Play',
      rulesTitle: 'How to play',
      rules: [
        'Each town has a shuffled sequence: its steps wait at the stop.',
        'Select the steps in the correct order: each one takes the next empty seat.',
        'To fix a mistake, select a seat and its passenger goes back to the stop.',
        'When everyone is on board, press “Drive!”. Steps in the right place stay confirmed.',
        'The helper seats one step in its place. Order a leg on the first try to earn a help.'
      ],
      back: 'Back',
      start: 'Get on the bus'
    }
  }
};
