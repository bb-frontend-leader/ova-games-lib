/**
 * Posiciones en la caja del dibujo (560 de ancho): tres carriles vistos de lado, con la salida a la izquierda. Cada
 * carril de atrás se corre un poco a la derecha (y la salida y la meta van inclinadas igual), para que los
 * competidores no se tapen cuando van parejos.
 */

/** Dónde empieza el pasto. */
export const HORIZON = 124;
/** Cuánto se corre el carril de atrás respecto al de adelante. */
const SHIFT = 52;

/** Camiseta y pelo de cada competidor (`-1` es quien juega). */
export const LOOKS: Record<number, { shirt: string; hair: string }> = {
  [-1]: { shirt: '#ef233c', hair: '#14100d' },
  0: { shirt: '#06a77d', hair: '#4a2c12' },
  1: { shirt: '#8338ec', hair: '#2b1606' }
};

export interface Lane {
  who: number;
  /** Dónde pisan los pies. */
  y: number;
  /** Cuánto se corre a la derecha. */
  dx: number;
  scale: number;
}

export interface Track {
  height: number;
  /** De atrás hacia adelante. */
  lanes: Lane[];
  /** La posición en una raya inclinada que pasa por `x` en el carril de adelante. */
  slanted: (x: number, y: number) => number;
}

const track = (height: number, rows: [number, number, number][]): Track => {
  const [back, front] = [rows[0][1], rows[rows.length - 1][1]];
  const slanted = (x: number, y: number) => x + ((front - y) * SHIFT) / (front - back);

  return { height, slanted, lanes: rows.map(([who, y, scale]) => ({ who, y, scale, dx: Math.round(slanted(0, y)) })) };
};

export const TRACKS = {
  wide: track(320, [
    [1, 180, 0.66],
    [0, 240, 0.75],
    [-1, 308, 0.85]
  ]),
  /** En pantallas angostas la pista es más alta y los competidores más grandes. */
  tall: track(430, [
    [1, 208, 0.95],
    [0, 303, 1.08],
    [-1, 414, 1.22]
  ])
};

/** Las siguientes posiciones son las del carril de adelante. */
export const START_X = 54;
/** Donde queda quien hace todos los metros, justo antes de la meta. */
export const TOP_X = 402;
export const FINISH_X = 436;
/** Dónde termina cada puesto al cruzar la meta. */
export const ARRIVAL_X = [482, 464, 446];

export const xFor = (meters: number, max: number) => START_X + (Math.min(meters, max) / max) * (TOP_X - START_X);
