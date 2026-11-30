/** Posiciones en la caja del dibujo: arriba el nacimiento, en el medio el plano y abajo la finca. */
import { COLS, ROWS } from './constant';

import type { Cell, Side } from '../types/types';

export const CELL = 80;
/** Alto de la franja del nacimiento. */
export const TOP = 64;
/** Alto de la franja de la finca. */
export const BOTTOM = 96;
export const GRID_BOTTOM = TOP + ROWS * CELL;
export const HEIGHT = GRID_BOTTOM + BOTTOM;
/** Ancho de la caja. En pantallas angostas es menor y todo se ve más grande. */
export const WIDTHS = { wide: 880, narrow: 420 };

export const gridLeft = (width: number) => (width - COLS * CELL) / 2;

export const centerOf = (width: number, { col, row }: Pick<Cell, 'col' | 'row'>) => ({
  x: gridLeft(width) + col * CELL + CELL / 2,
  y: TOP + row * CELL + CELL / 2
});

/** Punto medio de cada lado, respecto al centro de la casilla. */
const PORT: Record<Side, string> = {
  0: `0 ${-CELL / 2}`,
  1: `${CELL / 2} 0`,
  2: `0 ${CELL / 2}`,
  3: `${-CELL / 2} 0`
};

/** El trazo de un tubo de un lado a otro, en el sentido en que corre el agua. */
export const pipePath = (from: Side, to: Side) =>
  Math.abs(from - to) === 2 ? `M${PORT[from]}L${PORT[to]}` : `M${PORT[from]}Q0 0 ${PORT[to]}`;

/** Dónde van el tanque, la casa y el fontanero según por dónde salga la tubería. */
export const farmOf = (width: number, exitCol: number) => {
  const tank = centerOf(width, { col: exitCol, row: 0 }).x;
  const side = tank < width / 2 ? 1 : -1;

  return { tank, house: tank + side * 146, home: { x: tank + side * 56, y: HEIGHT - 12 } };
};

export const at = (x: number, y: number) => ({ transform: `translate(${x} ${y})` });
export const scale = (value: number) => ({ transform: `scale(${value})` });
export const hop = (y: number) => ({ transform: `translate(0 ${y})` });
/** Giro de la llave sobre la mano que la sostiene. */
export const wrench = (degrees: number) => ({ transform: `rotate(${degrees} 17 -34)` });
