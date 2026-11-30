import type { Throw, TrickId } from '../types/types';

/** Donde la pita se amarra al palo (unidades de la escena, 600 x 400). */
export const PIVOT = { x: 340, y: 188 };
/** Del amarre al centro de la bola. */
export const LENGTH = 122;
export const RADIUS = 30;
/** Dónde queda la bola cuando encaja. */
export const SEAT = { x: 340, y: 132 };
/** El arco que muestra por dónde va la bola. */
export const GAUGE = 164;

/** Cómo se dibuja la bola en un instante: centro, giro (grados) y cuánto cuelga la pita. */
export interface Pose {
  x: number;
  y: number;
  turn: number;
  slack: number;
}

const rad = (deg: number) => (deg * Math.PI) / 180;

export const round = (value: number) => Math.round(value * 10) / 10;

/** Un punto del vaivén: `angle` en grados desde la vertical (positivo hacia la derecha). */
export const polar = (angle: number, radius: number) => ({
  x: PIVOT.x + radius * Math.sin(rad(angle)),
  y: PIVOT.y + radius * Math.cos(rad(angle))
});

/** La bola colgando con la pita tensa. */
export const hanging = (angle: number): Pose => ({ ...polar(angle, LENGTH), turn: -angle, slack: 0 });

export const REST = hanging(0);

export const SEATED: Pose = { ...SEAT, turn: 180, slack: 1 };

/** El arco entre dos ángulos del vaivén. */
export const arc = (from: number, to: number, radius = GAUGE) => {
  const a = polar(from, radius);
  const b = polar(to, radius);

  return `M${round(a.x)} ${round(a.y)}A${radius} ${radius} 0 0 ${to > from ? 0 : 1} ${round(b.x)} ${round(b.y)}`;
};

/** La pita: del amarre al hoyo de la bola, colgando más cuanto más floja está. */
export const cord = ({ x, y, turn, slack }: Pose) => {
  const end = { x: x + RADIUS * Math.sin(rad(turn)), y: y - RADIUS * Math.cos(rad(turn)) };
  const middle = {
    x: (PIVOT.x + end.x) / 2 + 80 * slack,
    y: (PIVOT.y + end.y) / 2 + 70 * slack
  };

  return `M${PIVOT.x} ${PIVOT.y}Q${round(middle.x)} ${round(middle.y)} ${round(end.x)} ${round(end.y)}`;
};

/** Lo que dura la bola en el aire, en milisegundos. */
export const flightMs = (shot: Pick<Throw, 'trick' | 'caught'>) => {
  if (!shot.caught) return 1500;

  return ({ single: 1100, double: 1400, world: 2000 } satisfies Record<TrickId, number>)[shot.trick];
};

/** Giro final de la bola al encajar: siempre queda con el hoyo hacia abajo, tras las vueltas de la jugada. */
const SPIN: Record<TrickId, number> = { single: 180, double: 540, world: -180 };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Frena al llegar. */
const out = (k: number) => 1 - (1 - k) * (1 - k);
/** Arranca despacio. */
const into = (k: number) => k * k;

export const blend = (a: Pose, b: Pose, k: number): Pose => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
  turn: mix(a.turn, b.turn, k),
  slack: mix(a.slack, b.slack, k)
});

/** La pose de partida con el giro más corto hacia la de llegada. */
export const nearest = (from: Pose, to: Pose): Pose => ({
  ...from,
  turn: to.turn + ((((from.turn - to.turn) % 360) + 540) % 360) - 180
});

/** Sube hasta lo alto y baja sobre el palo. `k` va de 0 a 1. */
const drop = (from: Pose, top: number, turn: number, k: number): Pose => {
  const rising = clamp(k / 0.62);
  const falling = clamp((k - 0.62) / 0.38);

  return {
    x: mix(from.x, SEAT.x, out(rising)),
    y: falling > 0 ? mix(top, SEAT.y, into(falling)) : mix(from.y, top, out(rising)),
    turn: mix(from.turn, turn, clamp(k / 0.9)),
    slack: mix(from.slack, 1, clamp(k / 0.35))
  };
};

/** Dónde va la bola a lo largo del lanzamiento (`k` de 0 a 1). */
export const flightPose = (shot: Pick<Throw, 'trick' | 'caught' | 'angle'>, k: number): Pose => {
  const { angle } = shot;
  const start = hanging(angle);

  if (shot.caught) {
    if (shot.trick !== 'world') return drop(start, shot.trick === 'double' ? 48 : 64, SPIN[shot.trick], k);

    // Primero la vuelta entera alrededor del palo
    if (k < 0.55) return hanging(angle + 360 * into(k / 0.55) ** 0.65);

    return drop(hanging(angle + 360), 58, SPIN.world, (k - 0.55) / 0.45);
  }

  // Pasa de largo, rebota y vuelve a colgar meciéndose
  const side = angle < 0 ? -1 : 1;
  const miss: Pose = { x: SEAT.x + side * 58, y: 108, turn: side * 150, slack: 0.7 };

  if (k < 0.4) return blend(start, miss, out(k / 0.4));

  const back = clamp((k - 0.4) / 0.6);
  const swinging = hanging(side * 48 * (1 - back) * Math.cos(back * Math.PI * 3));

  return blend(nearest(miss, swinging), swinging, into(clamp(back * 3)));
};
