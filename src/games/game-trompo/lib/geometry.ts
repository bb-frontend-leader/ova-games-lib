import type { KidPose } from '../trompo-pieces';

import type { Phase, TrickId } from '../types/types';

/** Dónde se para quien juega. */
export const KID = { x: 140, y: 348 };

/** Dónde queda el trompo (la punta), de qué tamaño y qué tan inclinado. */
export interface Spot {
  x: number;
  y: number;
  scale: number;
  tilt: number;
}

export type Place = 'hand' | 'troya' | 'palm' | 'cord' | 'lying' | 'tangled';

export const SPOTS: Record<Place, Spot> = {
  hand: { x: 205, y: 262, scale: 0.6, tilt: 0 },
  troya: { x: 385, y: 350, scale: 1.15, tilt: 0 },
  palm: { x: 233, y: 237, scale: 0.8, tilt: 0 },
  cord: { x: 219, y: 255, scale: 0.75, tilt: 0 },
  lying: { x: 360, y: 326, scale: 1.05, tilt: 78 },
  tangled: { x: 246, y: 346, scale: 0.8, tilt: -74 }
};

interface Stage {
  place: Place;
  pose: KidPose;
}

/** Qué se ve en cada momento. */
export const stageFor = (phase: Phase, last: TrickId | undefined, full: boolean): Stage => {
  if (phase === 'wrong') return { place: 'tangled', pose: 'oops' };
  if (phase === 'ask' || phase === 'ready') return { place: 'hand', pose: 'hold' };
  if (phase === 'aim') return { place: 'hand', pose: 'wind' };
  if (phase === 'throw') return { place: 'troya', pose: 'throw' };
  if (phase === 'result') return { place: 'lying', pose: full ? 'cheer' : 'watch' };
  if (phase === 'done') return { place: 'palm', pose: 'palm' };
  if (last === 'palm') return { place: 'palm', pose: 'palm' };
  if (last === 'swing') return { place: 'cord', pose: 'swing' };

  return { place: 'troya', pose: 'watch' };
};

/** La pita: colgando de la mano, tensa entre las dos o enredada. */
export const cordFor = (phase: Phase, pose: KidPose) => {
  if (phase === 'wrong') {
    return 'M164 242c26-30 44 22 8 14s20-40 28-6-52 26-34-2 46 34 14 36-34 22-4 30 54 6 62 26';
  }

  // De la mano izquierda a la derecha, pasando por la punta enrollada
  if (pose === 'wind') return 'M180 244Q196 258 202 252';
  if (pose === 'swing') return 'M186 248Q219 264 252 248';
  if (pose === 'throw') return 'M230 260Q290 236 318 300T372 340';
  if (pose === 'cheer') return 'M84 172q-18 40 6 62t-6 44';

  const hand = pose === 'palm' || pose === 'watch' ? 'M106 286' : 'M108 286';

  return `${hand}q-22 24 2 38t-12 26`;
};
