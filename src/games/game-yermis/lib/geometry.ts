import type { Height, Throw } from '../types/types';

/** Unidades de la escena: 600 x 380. */
export const FLOOR = 345;
export const TOWER = { x: 104, width: 60, max: 108, cap: 13 };
export const RUNNER_X = 215;
export const THROWER_X = 485;
/** Lo que se eleva al saltar. */
export const LIFT = 78;
export const BALL = 17;

export interface Point {
  x: number;
  y: number;
}

/** Dónde está la pelota en la mano según hacia dónde apunta el brazo (y quieta, sin apuntar). */
export const HAND: Record<Height | 'idle', Point> = {
  high: { x: 428, y: 132 },
  chest: { x: 415, y: 240 },
  low: { x: 430, y: 305 },
  idle: { x: 455, y: 285 }
};

/** A dónde llega la pelota en quien juega. */
export const TARGET: Record<Height, Point> = {
  high: { x: 228, y: 194 },
  chest: { x: 254, y: 252 },
  low: { x: 226, y: 326 }
};

/** Donde queda la pelota cuando poncha. */
export const BOUNCED: Point = { x: 300, y: FLOOR - BALL };

/** Alto de cada tapa: entre más preguntas, más delgadas. */
export const capHeight = (total: number) => Math.min(TOWER.cap, TOWER.max / total);

/** Lo que dura un pelotazo, en milisegundos. */
export const THROW_MS = 1300;

/** Momentos del pelotazo, como parte de su duración: sale, quien juega se mueve, la pelota llega y termina de pasar. */
export const MOMENT = { release: 0.14, move: 0.2, reach: 0.5, clear: 0.8 };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Un punto de la curva que va de `a` a `c` doblando hacia `b`. */
const curve = (a: Point, b: Point, c: Point, k: number): Point => ({
  x: mix(mix(a.x, b.x, k), mix(b.x, c.x, k), k),
  y: mix(mix(a.y, b.y, k), mix(b.y, c.y, k), k)
});

/** Dónde va la pelota a lo largo del pelotazo (`k` de 0 a 1). */
export const ballAt = ({ arm, look, safe, move }: Pick<Throw, 'arm' | 'look' | 'safe' | 'move'>, k: number): Point => {
  const hand = HAND[arm];
  const target = TARGET[look];

  if (k < MOMENT.release) return hand;

  if (k < MOMENT.reach) {
    // Sale de la mano del brazo y se va hacia donde se mira
    const t = (k - MOMENT.release) / (MOMENT.reach - MOMENT.release);

    return curve(hand, { x: (hand.x + target.x) / 2, y: target.y }, target, t);
  }

  const t = clamp((k - MOMENT.reach) / 0.28);

  if (!safe) return curve(target, { x: 285, y: target.y - 50 }, BOUNCED, t);
  // Atajada: se queda en las manos
  if (move === 'catch') return target;

  // Pasa de largo y sube, por encima de la torre
  return curve(target, { x: 150, y: target.y - 70 }, { x: -60, y: 70 }, t);
};

/** Cuánto se ha elevado quien salta (`k` de 0 a 1). */
export const liftAt = (k: number) => {
  if (k < MOMENT.move || k > 0.82) return 0;

  return LIFT * Math.sin(clamp((k - MOMENT.move) / (0.82 - MOMENT.move)) * Math.PI) ** 0.6;
};
