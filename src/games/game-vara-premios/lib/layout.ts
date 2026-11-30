/** Posiciones en la caja del dibujo (560 x 330). */
import type { PrizeStatus, VaraPrize } from '../types/types';

/** Eje de la vara. */
export const POLE_X = 280;
/** Altura de la cadera de quien trepa: en el suelo y en la cima. */
export const HIP_GROUND = 266;
export const HIP_TOP = 106;
/** Cuántos tramos baja al resbalar. */
export const SLIP = 0.75;
/** La canasta que recibe los premios. */
export const BASKET = { x: 178, y: 292 };

export const hipAt = (level: number, steps: number) => HIP_GROUND - (level / steps) * (HIP_GROUND - HIP_TOP);

/** Dónde cuelga un premio: alternando lados; el de la cima, junto a la rueda. */
export const homeOf = (index: number, prize: VaraPrize, steps: number) => ({
  x: POLE_X + (index % 2 === 0 ? 1 : -1) * 66,
  y: prize.level === steps ? 66 : hipAt(prize.level, steps) - 24
});

/** El atributo `transform` de un premio según lo que le pasó (siempre con la misma forma, para poder animarlo). */
export const prizeTransform = (
  index: number,
  prize: VaraPrize,
  steps: number,
  status: PrizeStatus | undefined,
  height: number
) => {
  let { x, y } = homeOf(index, prize, steps);
  let rotate = 0;
  let scale = 1;

  if (status === 'carried') {
    // Va a parar al morral
    x = POLE_X - 34;
    y = hipAt(height, steps) - 18;
    scale = 0.3;
  } else if (status === 'lost') {
    x = POLE_X + 52 + index * 34;
    y = 300;
    rotate = index % 2 ? -50 : 55;
    scale = 0.85;
  } else if (status) {
    x = BASKET.x - 26 + (index % 3) * 26;
    y = BASKET.y - 22 - Math.floor(index / 3) * 18;
    scale = 0.7;
  }

  return `translate(${x} ${y}) rotate(${rotate}) scale(${scale})`;
};
