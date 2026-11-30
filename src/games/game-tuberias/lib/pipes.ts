/** Las piezas y el recorrido: qué lados une cada una y por dónde baja el agua. */
import { COLS, ROWS, SCORE } from './constant';

import type { Cell, Shape, Side, TuberiaQuestion, TuberiaRound } from '../types/types';

const randomInt = (max: number) => Math.floor(Math.random() * max);

const shuffled = <T>(list: T[]) => {
  const copy = [...list];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);

    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

export const opposite = (side: Side) => ((side + 2) % 4) as Side;

export const shapeOf = (cell: Cell): Shape => (opposite(cell.from) === cell.to ? 'straight' : 'elbow');

/** Lados que une una pieza girada `turns` cuartos de vuelta. */
export const portsOf = (shape: Shape, turns: number): Side[] => {
  const base: Side[] = shape === 'straight' ? [0, 2] : [0, 1];

  return base.map((side) => ((side + turns) % 4) as Side);
};

export const fits = (shape: Shape, turns: number, cell: Cell) =>
  shape === shapeOf(cell) && portsOf(shape, turns).every((side) => side === cell.from || side === cell.to);

/** Un giro inicial con el que la pieza todavía no encaja en su casilla: siempre hay que girarla. */
export const startTurns = (cell: Cell) => {
  const shape = shapeOf(cell);
  const wrong = [0, 1, 2, 3].filter((turns) => !fits(shape, turns, cell));

  return wrong[randomInt(wrong.length)];
};

/** Baja fila por fila: en cada una se desplaza hasta una columna al azar y de ahí cae a la siguiente. */
const walk = (start: number, exits: number[]) => {
  const route: Cell[] = [];
  let col = start;

  exits.forEach((exit, row) => {
    const step = Math.sign(exit - col);
    let from: Side = 0;

    for (let c = col; ; c += step) {
      const to: Side = c === exit ? 2 : step > 0 ? 1 : 3;

      route.push({ col: c, row, from, to });

      if (c === exit) break;

      from = opposite(to);
    }

    col = exit;
  });

  return route;
};

/** Un recorrido con suficientes casillas para los huecos y algunos tubos ya puestos. */
export const buildRoute = (gaps: number): Cell[] => {
  const min = Math.max(gaps + 3, 8);

  for (let attempt = 0; attempt < 300; attempt++) {
    const route = walk(
      randomInt(COLS),
      Array.from({ length: ROWS }, () => randomInt(COLS))
    );

    if (route.length >= min && route.length <= min + 4) return route;
  }

  return walk(0, [2, 0, 3, 3]);
};

/** Qué casillas quedan sin tubo. La primera siempre está puesta, para que se vea salir el agua. */
export const pickGaps = (route: Cell[], count: number) =>
  shuffled(route.map((_, i) => i).slice(1))
    .slice(0, count)
    .sort((a, b) => a - b);

/** El primer hueco sin instalar, en el orden en que baja el agua. */
export const frontier = (gaps: number[], placed: number[]) => gaps.find((index) => !placed.includes(index));

/** Cuántas casillas del recorrido, desde el nacimiento, llevan agua. */
export const wetOf = (route: Cell[], gaps: number[], placed: number[]) => frontier(gaps, placed) ?? route.length;

export const questionOf = (round: TuberiaRound, id?: string): TuberiaQuestion | undefined =>
  round.questions.find((question) => question.id === id);

export const totalQuestions = (rounds: TuberiaRound[]) =>
  rounds.reduce((sum, round) => sum + round.questions.length, 0);

export const orderOf = (question?: TuberiaQuestion) => shuffled((question?.options ?? []).map((_, i) => i));

/** Lo que se reinicia al empezar una ronda. */
export const startRound = (round: TuberiaRound) => {
  const queue = round.questions.map((question) => question.id);
  const route = buildRoute(queue.length);

  return {
    queue,
    order: orderOf(questionOf(round, queue[0])),
    ruled: [] as number[],
    route,
    gaps: pickGaps(route, queue.length),
    placed: [] as number[],
    turns: 0,
    leak: null,
    missedFit: false,
    helpUsed: false,
    tries: {},
    misses: 0,
    last: null,
    bonus: 0
  };
};

export const pointsFor = (first: boolean) => (first ? SCORE.first : SCORE.retry);

/** Una opción incorrecta para descartar; ninguna si ya solo queda una junto a la correcta. */
export const adviceFor = (question: TuberiaQuestion, ruled: number[]) => {
  const wrong = question.options.map((_, i) => i).filter((i) => question.options[i].state === 'wrong');
  const left = wrong.filter((i) => !ruled.includes(i));

  return left.length > 1 ? left[randomInt(left.length)] : undefined;
};

export const plain = (html: string) => html.replace(/<[^>]*>/g, '');
