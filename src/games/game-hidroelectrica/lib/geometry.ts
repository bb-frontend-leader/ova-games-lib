// Las medidas del dibujo

import { SCALE } from './dam';

/** La represa se dibuja en una caja de 440 por 320. */
export const PLANT = {
  width: 440,
  height: 320,
  /** Donde termina el embalse y empieza el muro. */
  face: 196,
  /** Alto del muro. */
  crest: 76,
  /** Fondo del embalse. */
  floor: 292,
  /** Cuánto sube el agua por cada marca. */
  unit: 21,
  gauge: 158
};

/** La altura en el dibujo de un nivel del embalse. Por encima del tope solo asoma un poco. */
export const yOf = (level: number) => PLANT.floor - Math.max(0, Math.min(SCALE + 0.45, level)) * PLANT.unit;

/** El borde derecho del muro a una altura: es más ancho abajo. */
export const crestOf = (y: number) => 236 + ((y - PLANT.crest) * 56) / (PLANT.floor - PLANT.crest);

/** Las compuertas, de la más pequeña (arriba) a la más grande. */
export const GATE_BOXES = [
  { x: 202, y: 102, width: 36, height: 30 },
  { x: 202, y: 148, width: 44, height: 38 },
  { x: 202, y: 202, width: 56, height: 48 }
];

/** La escena ancha: represa a la izquierda y pueblo a la derecha. */
export const WIDE = {
  width: 880,
  height: 384,
  plant: { x: 0, y: 0, scale: 1.2 },
  town: { x: 536, y: 2, cols: 2, cell: { width: 170, height: 124 } },
  wire: 'M480 209C505 235 512 150 548 122'
};

/** La escena angosta: represa arriba y pueblo abajo. */
export const NARROW = {
  width: 440,
  height: 520,
  plant: { x: 0, y: 0, scale: 1 },
  town: { x: 0, y: 322, cols: 3, cell: { width: 146.6, height: 99 } },
  wire: 'M401 175C438 180 436 260 430 326'
};

/** Dónde va cada barrio dentro del pueblo: la última fila queda centrada. */
export const plotAt = (town: typeof WIDE.town, count: number, index: number) => {
  const { cols, cell } = town;
  const row = Math.floor(index / cols);
  const rows = Math.ceil(count / cols);
  const inRow = row === rows - 1 ? count - row * cols : cols;
  const top = ((Math.ceil(6 / cols) - rows) * cell.height) / 2;

  return {
    x: town.x + ((cols - inRow) * cell.width) / 2 + (index % cols) * cell.width + (cell.width - 138) / 2,
    y: town.y + top + row * cell.height + (cell.height - 94) / 2
  };
};
