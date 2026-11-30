/** Posiciones en la caja del dibujo: la calle se recorre de izquierda a derecha. */

/** Alto de la caja y la línea donde apoyan los zancos. */
export const HEIGHT = 290;
export const GROUND = 262;
/** Tamaño de quien camina dentro de la escena. */
export const WALKER_SCALE = 0.82;
/** Dónde arranca (igual en los dos anchos, para poder dibujarlo antes de medir). */
export const START_X = 56;
/** Altura de la cadera: sobre ella giran las piernas. */
export const HIP = -165;

/** Ancho de la caja. En pantallas angostas la calle es más corta y todo se ve más grande. */
export const WIDTHS = { wide: 620, narrow: 340 };

export const trackOf = (width: number, steps: number) => {
  const step = (width - 92 - START_X) / steps;

  return {
    /** Dónde queda tras `done` pasos. */
    stop: (done: number) => START_X + step * done,
    /** El obstáculo que se supera con el paso `i` (a mitad de camino). */
    obstacle: (i: number) => START_X + step * (i + 0.5),
    scale: Math.min(1.05, Math.max(0.65, step / 80)),
    /** El poste de la meta. */
    finish: width - 36
  };
};

export const at = (x: number) => ({ transform: `translate(${x} ${GROUND})` });
export const drop = (y: number) => ({ transform: `translate(0 ${y})` });
export const tilt = (degrees: number) => ({ transform: `rotate(${degrees})` });
/** Una pierna con su zanco: `angle` negativo la adelanta y `lift` la levanta. */
export const legPose = (angle: number, lift = 0) => ({ transform: `translate(0 ${-lift}) rotate(${angle} 0 ${HIP})` });
