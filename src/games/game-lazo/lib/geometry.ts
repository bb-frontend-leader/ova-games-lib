/** Unidades de la escena: 600 x 400. */
export const FLOOR = 345;
export const CENTER = 300;
/** Lo que sube quien salta. */
export const LIFT = 72;

/** Donde tienen el lazo quienes dan cuerda: la mano y el hombro de cada lado. */
export const SIDES = {
  left: { hand: 152, shoulder: 116 },
  right: { hand: 448, shoulder: 484 }
};

const HAND_Y = 224;
const SHOULDER_Y = 236;
/** El centro del lazo va de aquí hacia arriba y hacia abajo. */
const ROPE = { middle: 205, reach: 149 };

export interface Frame {
  rope: string;
  left: string;
  right: string;
  /** El lazo baja por delante de quien salta; si no, sube por detrás. */
  front: boolean;
}

const round = (value: number) => Math.round(value * 10) / 10;

/** Cómo se ven el lazo y los brazos en un ángulo (0 en los pies, π sobre la cabeza). */
export const frameAt = (angle: number): Frame => {
  const y = HAND_Y + 13 * Math.cos(angle);
  const sway = 6 * Math.sin(angle);
  const left = SIDES.left.hand + sway;
  const right = SIDES.right.hand - sway;
  const middle = ROPE.middle + ROPE.reach * Math.cos(angle);
  // En una curva con los dos controles a la misma altura, el centro queda en un cuarto de las manos y tres de ellos
  const control = (middle - y / 4) / 0.75;
  const arm = (shoulder: number, hand: number) =>
    `M${shoulder} ${SHOULDER_Y}Q${round((shoulder + hand) / 2)} ${round((SHOULDER_Y + y) / 2 + 16)} ${round(hand)} ${round(y)}`;

  return {
    rope: `M${round(left)} ${round(y)}C${round(left + 36)} ${round(control)} ${round(right - 36)} ${round(control)} ${round(right)} ${round(y)}`,
    left: arm(SIDES.left.shoulder, left),
    right: arm(SIDES.right.shoulder, right),
    front: Math.sin(angle) < -0.001
  };
};

/** El lazo suelto, tirado en el pasto. */
export const DROPPED: Frame = {
  rope: 'M448 237C420 330 392 366 345 356S275 340 235 356 170 366 142 348',
  left: frameAt(0).left,
  right: frameAt(0).right,
  front: true
};
