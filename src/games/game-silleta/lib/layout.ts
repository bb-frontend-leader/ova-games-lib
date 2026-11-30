/** Lado de cada casilla de la silleta que carga el silletero. */
export const SIDE = 44;

/** Las medidas de la silleta cargada, para encuadrarla. */
export const carrierSize = (count: number, cols: number) => ({
  width: cols * SIDE + 28,
  height: Math.ceil(count / cols) * SIDE + 28
});
