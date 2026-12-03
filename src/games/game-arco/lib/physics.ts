/*
 * La puntería del tiro con arco: se mira al campo desde el puesto de tiro. La flecha sale hacia la mira, pero el viento
 * la empuja hacia un lado y la gravedad la baja; tensar más el arco reduce las dos cosas. No sabe nada de React.
 */

export const W = 600;
export const H = 420;
/** El suelo donde acaban las flechas que no dan en nada. */
export const GROUND = 392;
/** Desde dónde sale la flecha (abajo, en el centro). */
export const BOW = { x: 300, y: 380 };

/** Cuánto empuja el viento a la flecha por cada punto de fuerza, a tensión mínima (px). */
const DRIFT = 26;
/** Cuánto baja la flecha por la gravedad a tensión mínima (px). */
const DROP = 30;
export const DRAW_MIN = 0.3;
/** Lo que se tarda en tensar el arco del todo (s). */
export const DRAW_S = 1.1;
export const WIND_MAX = 4;
/** Lo que dura el vuelo de la flecha (s). */
export const FLIGHT_S = 0.95;

export interface Point {
  x: number;
  y: number;
}

export interface Spot extends Point {
  /** El tamaño del objetivo: los lejanos se ven más chicos. */
  scale: number;
}

/** Dónde pueden ir los objetivos según cuántas respuestas haya. */
export const SPOTS: Record<number, Spot[]> = {
  1: [{ x: 300, y: 205, scale: 1 }],
  2: [
    { x: 185, y: 215, scale: 1 },
    { x: 415, y: 195, scale: 0.9 }
  ],
  3: [
    { x: 105, y: 235, scale: 1.05 },
    { x: 300, y: 190, scale: 0.85 },
    { x: 495, y: 235, scale: 1.05 }
  ],
  4: [
    { x: 90, y: 240, scale: 1 },
    { x: 225, y: 185, scale: 0.82 },
    { x: 375, y: 205, scale: 0.92 },
    { x: 515, y: 170, scale: 0.78 }
  ]
};

export const TARGET_R = 38;

export type TargetState = 'live' | 'out' | 'won';

export interface Target extends Point {
  index: number;
  r: number;
  state: TargetState;
}

export const makeTargets = (states: TargetState[], spots: number[]): Target[] => {
  const base = SPOTS[Math.min(Math.max(states.length, 1), 4)];

  return states.map((state, index) => {
    const spot = base[spots[index] ?? index];

    return { index, x: spot.x, y: spot.y, r: TARGET_R * spot.scale, state };
  });
};

/** 1 con el arco sin tensar y 0,5 con el arco tenso del todo: lo que queda del viento y de la caída. */
const remaining = (draw: number) => 1 - 0.5 * draw;

/** Dónde da la flecha si se apunta a `aim` con ese viento y esa tensión. */
export const impactOf = (aim: Point, wind: number, draw: number): Point => {
  const f = remaining(draw);

  return { x: aim.x + wind * DRIFT * f, y: aim.y + DROP * f };
};

/** A dónde apuntar para dar en un punto con ese viento y esa tensión. */
export const aimFor = (goal: Point, wind: number, draw: number): Point => {
  const f = remaining(draw);

  return { x: goal.x - wind * DRIFT * f, y: goal.y - DROP * f };
};

export const clampAim = (aim: Point): Point => ({
  x: Math.max(8, Math.min(W - 8, aim.x)),
  y: Math.max(30, Math.min(GROUND - 6, aim.y))
});

export interface Shot {
  aim: Point;
  impact: Point;
  draw: number;
  /** El objetivo vivo más cercano al impacto, si cae dentro; `ring` va de 0 (centro) a 1 (borde). */
  hit: { index: number; ring: number } | null;
}

export const shoot = (aim: Point, wind: number, draw: number, targets: Target[]): Shot => {
  const impact = impactOf(aim, wind, draw);
  let hit: Shot['hit'] = null;

  for (const target of targets) {
    if (target.state !== 'live') continue;

    const ring = Math.hypot(impact.x - target.x, impact.y - target.y) / target.r;

    if (ring <= 1 && (!hit || ring < hit.ring)) hit = { index: target.index, ring };
  }

  return { aim, impact, draw, hit };
};

/** La posición de la flecha a mitad del vuelo (`t` de 0 a 1): sale hacia la mira y el viento la va curvando. */
export const flightAt = (shot: Shot, t: number): Point & { scale: number } => {
  const lift = t * (2 - t);
  const x = BOW.x + (shot.aim.x - BOW.x) * lift;
  const y = BOW.y + (shot.aim.y - BOW.y) * lift;
  const bend = t * t;

  return {
    x: x + (shot.impact.x - shot.aim.x) * bend,
    y: y + (shot.impact.y - shot.aim.y) * bend,
    scale: 1 - 0.65 * t
  };
};
