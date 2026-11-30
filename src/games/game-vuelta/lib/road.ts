import type { Terrain } from '../types/types';

/** Altura de la carretera (mitad de la calzada) en los dos bordes de la escena. */
export const SLOPE: Record<Terrain, [number, number]> = { flat: [232, 232], climb: [262, 190], descent: [196, 262] };

/** Altura de la carretera en un punto de la escena (de 0 a 600). */
export const roadAt = (terrain: Terrain, x: number) => {
  const [left, right] = SLOPE[terrain];

  return left + ((right - left) * x) / 600;
};
