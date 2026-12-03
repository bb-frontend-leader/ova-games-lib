/*
 * El vuelo del parapente: se mira el valle de frente. El piloto baja siempre (el aire lo hunde poco a poco), el viento lo
 * empuja hacia un lado y él se mueve de lado con los mandos. Las térmicas son columnas de aire que suben: dentro de una el
 * piloto gana altura. Aterriza donde llegue al suelo. No sabe nada de React.
 */

export const W = 600;
export const H = 420;
/** La altura del piloto (el arnés) arriba del todo y al aterrizar, en el lienzo. */
export const TOP = 110;
export const GROUND = 372;
/** El centro de las zonas de aterrizaje. */
export const PAD_Y = 392;

/** Lo que se mueve de lado con los mandos a fondo (px/s). */
export const STEER = 100;
/** Lo que empuja el viento por cada punto de fuerza (px/s). */
export const WIND_PX = 22;
/** Lo que baja el piloto sin térmica: la altura va de 1 a 0 (1/s). */
export const SINK = 0.062;
/** Lo que sube el aire en el centro de una térmica (1/s); se resta lo que baja el piloto. */
export const LIFT = 0.17;
export const WIND_MAX = 3;
/** Cuánto se mueve de lado antes de despegar (px/s). */
export const READY_SPEED = 150;

export const X_MIN = 30;
export const X_MAX = 570;
export const HOME_X = 300;
/** Por dónde se puede salir: el piloto llega a cualquier zona desde ahí aunque el viento sople en contra. */
export const START_MIN = 70;
export const START_MAX = 530;
/** Segundos dentro de una térmica para que cuente como aprovechada. */
export const THERMAL_MIN_S = 0.8;
/** Cuánto aire sube una térmica en un vuelo (s dentro): luego se agota, y no se puede quedar dando vueltas para siempre. */
export const THERMAL_MAX_S = 6;

export interface Point {
  x: number;
  y: number;
}

export interface Thermal extends Point {
  rx: number;
  ry: number;
}

export interface Pilot {
  x: number;
  /** La altura: 1 arriba, 0 en el suelo. */
  h: number;
  /** Lo que se mueve de lado por los mandos, suavizado (px/s). */
  vx: number;
  t: number;
  /** Cuánto lo sube el aire ahora (0 a 1). */
  lift: number;
  /** Segundos dentro de cada térmica. */
  inside: number[];
}

export const newPilot = (x = HOME_X, thermals = 0): Pilot => ({
  x,
  h: 1,
  vx: 0,
  t: 0,
  lift: 0,
  inside: Array.from({ length: thermals }, () => 0)
});

export const yOf = (h: number) => GROUND - h * (GROUND - TOP);

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** El viento de ese instante: la fuerza de la pregunta con rachas suaves. */
export const gust = (wind: number, t: number) => wind * (1 + 0.15 * Math.sin(t * 0.9 + 1));

/** Cuánto sube el aire en un punto: 0 fuera de las térmicas y 1 en el centro de una. */
export const liftIn = (thermal: Thermal, x: number, y: number) => {
  const dx = (x - thermal.x) / thermal.rx;
  const dy = (y - thermal.y) / thermal.ry;
  const d = dx * dx + dy * dy;

  return d < 1 ? 1 - d : 0;
};

/** El piloto se queda arriba y se mueve de lado mientras elige por dónde salir. */
export const stepReady = (p: Pilot, dt: number, steer: number, fast: boolean) => {
  const speed = READY_SPEED * (fast ? 2 : 1);

  p.vx += (steer * STEER - p.vx) * (1 - Math.exp(-8 * dt));
  p.x = clamp(p.x + steer * speed * dt, START_MIN, START_MAX);
  p.h = 1;
  p.lift = 0;
  p.t += dt;
};

/** Un paso del vuelo: los mandos (de −1 a 1), el viento y las térmicas. */
export const stepFlight = (p: Pilot, dt: number, steer: number, wind: number, thermals: Thermal[]) => {
  p.vx += (clamp(steer, -1, 1) * STEER - p.vx) * (1 - Math.exp(-6 * dt));
  p.x = clamp(p.x + (p.vx + gust(wind, p.t) * WIND_PX) * dt, X_MIN, X_MAX);

  const y = yOf(p.h) - 22;
  let lift = 0;

  thermals.forEach((thermal, i) => {
    const l = liftIn(thermal, p.x, y);

    const budget = Math.max(0, 1 - (p.inside[i] ?? 0) / THERMAL_MAX_S);

    if (l > 0.3) p.inside[i] = (p.inside[i] ?? 0) + dt;

    lift = Math.max(lift, l * budget);
  });

  p.lift = lift;
  p.h = Math.min(1, Math.max(0, p.h + (LIFT * lift - SINK) * dt));
  p.t += dt;
};

/** Lo que le queda a una térmica (1 sin tocar, 0 agotada). */
export const budgetOf = (p: Pilot, i: number) => Math.max(0, 1 - (p.inside[i] ?? 0) / THERMAL_MAX_S);

/** Cuántas térmicas se aprovecharon. */
export const usedThermals = (p: Pilot) => p.inside.filter((seconds) => seconds >= THERMAL_MIN_S).length;

/**
 * El piloto automático: los mandos que llevan a `goal` justo cuando se llegue al suelo, restando el viento. No cuenta con
 * las térmicas (si las hay, tiene más tiempo).
 */
export const autopilot = (p: Pilot, goal: number, wind: number) => {
  const remain = Math.max(p.h / SINK, 0.15);
  const push = gust(wind, p.t) * WIND_PX;

  return clamp(((goal - p.x) / remain - push) / STEER, -1, 1);
};

/** Dónde aterrizaría si se soltaran los mandos ahora (sin contar térmicas ni rachas). */
export const driftLanding = (p: Pilot, wind: number) => clamp(p.x + wind * WIND_PX * (p.h / SINK), X_MIN, X_MAX);

/** Dónde puede ir cada zona de aterrizaje según cuántas respuestas haya. */
export const PAD_SPOTS: Record<number, number[]> = {
  1: [300],
  2: [170, 430],
  3: [105, 300, 495],
  4: [85, 225, 375, 515]
};

export type PadState = 'live' | 'out' | 'won';

export interface Pad {
  index: number;
  x: number;
  /** La mitad del ancho de la zona (px). */
  half: number;
  state: PadState;
}

export const makePads = (states: PadState[], spots: number[]): Pad[] => {
  const count = Math.min(Math.max(states.length, 1), 4);
  const base = PAD_SPOTS[count];

  return states.map((state, index) => ({
    index,
    x: base[spots[index] ?? index],
    half: count >= 4 ? 38 : 46,
    state
  }));
};

/** La zona viva en la que se aterrizó, si hay una; `ring` va de 0 (el centro) a 1 (el borde). */
export const padHit = (pads: Pad[], x: number): { index: number; ring: number } | null => {
  let hit: { index: number; ring: number } | null = null;

  for (const pad of pads) {
    if (pad.state !== 'live') continue;

    const ring = Math.abs(x - pad.x) / pad.half;

    if (ring <= 1 && (!hit || ring < hit.ring)) hit = { index: pad.index, ring };
  }

  return hit;
};
