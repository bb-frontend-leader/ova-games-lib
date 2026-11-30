/** Posiciones en la caja del dibujo: las ollas cuelgan de una cuerda y quien las rompe camina por debajo. */

export const HEIGHT = 280;
export const GROUND = 258;
/** Altura del centro de las ollas. */
export const POT_Y = 92;
/** Ancho de la caja. En pantallas angostas es menor y todo se ve más grande. */
export const WIDTHS = { wide: 560, narrow: 400 };
/** Hombro sobre el que gira el brazo con el palo. */
export const SHOULDER = { x: 8, y: -74 };
/** Inclinaciones del brazo (0 es hacia arriba): en reposo, tomando impulso y al golpear. */
export const ARM = { rest: 118, back: 158, hit: 28 };
/** Distancia horizontal a la olla para que el palo la alcance. */
const REACH = 51;

export const trackOf = (width: number, pots: number) => {
  const spacing = (width - 16) / pots;

  return {
    x: (slot: number) => 8 + spacing * (slot + 0.5),
    scale: Math.min(1, spacing / 74),
    /** Dónde pararse y hacia dónde mirar para golpear la olla `slot`: las de la izquierda, desde su derecha. */
    stance: (slot: number) => {
      const x = 8 + spacing * (slot + 0.5);
      const facing = x < width / 2 ? -1 : 1;

      return { x: x - facing * REACH, facing };
    }
  };
};

export const at = (x: number) => ({ transform: `translate(${x} ${GROUND})` });
export const face = (facing: number) => ({ transform: `scale(${facing} 1)` });
export const hop = (y: number) => ({ transform: `translate(0 ${y})` });
export const swing = (degrees: number) => ({ transform: `rotate(${degrees} ${SHOULDER.x} ${SHOULDER.y})` });
export const move = (x: number, y: number, degrees = 0) => ({ transform: `translate(${x} ${y}) rotate(${degrees})` });
export const grow = (x: number, y: number, scale: number) => ({ transform: `translate(${x} ${y}) scale(${scale})` });
