/** Medidas de la cancha, en las unidades del dibujo. */
import { columnOf, isHigh } from './shootout';

import type { Column, Shot, Zone } from '../types/types';

export const HEIGHT = 340;

/** En pantallas angostas se recortan los lados para que el arco se vea grande. */
export const VIEW = { wide: { x: 0, width: 600 }, narrow: { x: 100, width: 400 } };

export const GOAL = { left: 120, right: 480, top: 62, ground: 208 };

/** Los botones sobre el arco, en el orden de las teclas 1 a 5. */
export const ZONES: Zone[] = ['hl', 'c', 'hr', 'll', 'lr'];

export const ZONE_RECTS: Record<Zone, { x: number; y: number; width: number; height: number }> = {
  hl: { x: 120, y: 62, width: 120, height: 73 },
  c: { x: 240, y: 62, width: 120, height: 146 },
  hr: { x: 360, y: 62, width: 120, height: 73 },
  ll: { x: 120, y: 135, width: 120, height: 73 },
  lr: { x: 360, y: 135, width: 120, height: 73 }
};

/** A dónde va el balón en cada zona. */
const TARGETS: Record<Zone, { x: number; y: number }> = {
  hl: { x: 162, y: 88 },
  c: { x: 300, y: 112 },
  hr: { x: 438, y: 88 },
  ll: { x: 161, y: 186 },
  lr: { x: 439, y: 186 }
};

/** Tamaño del balón cuando llega al arco. */
const FAR = 0.72;

const keeperAt = (x: number, y: number, turn: number) => `translate(${x} ${y}) rotate(${turn})`;

export const ballAt = (x: number, y: number, size = FAR) => `translate(${x} ${y}) scale(${size})`;

export const BALL_SPOT = ballAt(300, 296, 1);

export const KEEPER_IDLE = keeperAt(300, 208, 0);

/** Cómo espera el arquero cuando avisa para dónde se va a lanzar. */
export const KEEPER_LEAN: Record<Column, string> = {
  left: keeperAt(272, 209, -14),
  center: keeperAt(300, 214, 0),
  right: keeperAt(328, 209, 14)
};

export const KICKER = {
  idle: 'translate(226 330) rotate(0)',
  contact: 'translate(276 316) rotate(0)'
};

/** La estirada: cómo queda el arquero y qué hace con los brazos. */
export const diveOf = ({ zone, dive, outcome }: Shot) => {
  if (dive === 'center') return { transform: keeperAt(300, 212, 0), arms: 'catch' };

  const side = dive === 'left' ? -1 : 1;
  // Solo vuela al ángulo cuando lo ataja: si no, el balón le pasa por encima
  const high = outcome === 'saved' && isHigh(zone);

  return {
    transform: high ? keeperAt(300 + side * 32, 163, side * 55) : keeperAt(300 + side * 10, 199, side * 85),
    arms: 'up'
  };
};

/** El recorrido del balón: hasta donde pega y donde termina. */
export const ballPath = ({ zone, outcome }: Shot) => {
  const side = columnOf(zone) === 'left' ? -1 : 1;

  if (outcome === 'post') {
    const x = side < 0 ? GOAL.left : GOAL.right;

    return { hit: { x, y: 78 }, end: { x: x + side * 44, y: 238 } };
  }

  if (outcome === 'saved') {
    const hands = zone === 'c' ? { x: 300, y: 144 } : TARGETS[zone];

    return { hit: hands, end: hands };
  }

  const hit = TARGETS[zone];

  return { hit, end: { x: hit.x, y: Math.min(hit.y + 44, GOAL.ground - 10) } };
};
