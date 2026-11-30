/** Posiciones en la caja del dibujo (560 x 300). Quien corre se queda en su sitio y el paisaje pasa por detrás. */

/** Dónde corre y a qué altura pisa. */
export const RUNNER_X = 214;
export const GROUND = 262;
/** Lo que avanza el paisaje con cada paso. */
export const STEP = 170;
/** Distancia a la que queda el obstáculo por delante. */
export const AHEAD = 128;
/** Cuánto se adelanta para cruzar la meta. */
export const DASH = 96;
/** Punta de la boca, donde se sostiene la cuchara (respecto a los pies). */
export const MOUTH = { x: 22, y: -120 };
/** Centro del huevo (respecto a los pies). */
export const EGG = { x: 76, y: -131 };

export const obstacleAt = (index: number) => RUNNER_X + AHEAD + index * STEP;

export const finishAt = (steps: number) => obstacleAt(steps - 1) + 100;
