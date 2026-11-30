import type { Marble, Shot } from '../types/types';

/** El ruedo y el borde del patio, en las unidades del dibujo (600 x 400). */
export const FIELD = { cx: 300, cy: 172, r: 118, left: 108, right: 492, top: 10, bottom: 390 };

/** Desde donde se tira. */
export const START = { x: 300, y: 352 };

export const RADIUS = { marble: 12, shooter: 14, big: 21 };

export const MAX_ANGLE = 50;

const MASS = { marble: 1, shooter: 1.8, big: 3 };
/** Lo que frena la tierra (unidades por segundo, cada segundo). */
const FRICTION = 270;
const BOUNCE = 0.95;
const WALL_BOUNCE = 0.35;
const STEPS_PER_SECOND = 240;
const MAX_SECONDS = 6;

export const SHOOTER_ID = 'shooter';

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  m: number;
}

/** Cuánto rodaría la tiradora sin chocar, según la fuerza. */
const reachOf = (power: number) => 120 + power * 7;

const directionOf = (angle: number) => {
  const rad = (angle * Math.PI) / 180;

  return { x: Math.sin(rad), y: -Math.cos(rad) };
};

export const clampAngle = (angle: number) => Math.round(Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, angle)));

/** El ángulo para apuntar desde la salida hacia un punto del patio. */
export const angleTo = (x: number, y: number) =>
  clampAngle((Math.atan2(x - START.x, Math.max(1, START.y - y)) * 180) / Math.PI);

export const isOut = ({ x, y }: { x: number; y: number }) => Math.hypot(x - FIELD.cx, y - FIELD.cy) > FIELD.r;

/** La primera canica que está en la línea de tiro. */
export const aimedAt = (marbles: Marble[], angle: number, big: boolean) => {
  const dir = directionOf(angle);
  const radius = (big ? RADIUS.big : RADIUS.shooter) + RADIUS.marble;
  let found: Marble | null = null;
  let closest = Infinity;

  marbles.forEach((marble) => {
    const dx = marble.x - START.x;
    const dy = marble.y - START.y;
    const along = dx * dir.x + dy * dir.y;
    const aside = Math.abs(dx * dir.y - dy * dir.x);

    if (along <= 0 || aside >= radius) return;

    const contact = along - Math.sqrt(radius * radius - aside * aside);

    if (contact < closest) {
      closest = contact;
      found = marble;
    }
  });

  return found as Marble | null;
};

const collide = (a: Ball, b: Ball) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy);
  const overlap = a.r + b.r - distance;

  if (overlap <= 0 || distance === 0) return;

  const nx = dx / distance;
  const ny = dy / distance;
  const shareA = b.m / (a.m + b.m);

  a.x -= nx * overlap * shareA;
  a.y -= ny * overlap * shareA;
  b.x += nx * overlap * (1 - shareA);
  b.y += ny * overlap * (1 - shareA);

  const approach = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;

  if (approach >= 0) return;

  const impulse = (-(1 + BOUNCE) * approach) / (1 / a.m + 1 / b.m);

  a.vx -= (impulse / a.m) * nx;
  a.vy -= (impulse / a.m) * ny;
  b.vx += (impulse / b.m) * nx;
  b.vy += (impulse / b.m) * ny;
};

const move = (ball: Ball, dt: number) => {
  const speed = Math.hypot(ball.vx, ball.vy);

  if (speed === 0) return;

  const slowed = Math.max(0, speed - FRICTION * dt) / speed;

  ball.vx *= slowed;
  ball.vy *= slowed;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  if (ball.x < FIELD.left + ball.r || ball.x > FIELD.right - ball.r) {
    ball.x = Math.max(FIELD.left + ball.r, Math.min(FIELD.right - ball.r, ball.x));
    ball.vx *= -WALL_BOUNCE;
  }

  if (ball.y < FIELD.top + ball.r || ball.y > FIELD.bottom - ball.r) {
    ball.y = Math.max(FIELD.top + ball.r, Math.min(FIELD.bottom - ball.r, ball.y));
    ball.vy *= -WALL_BOUNCE;
  }
};

const round = (value: number) => Math.round(value * 10) / 10;

/** Calcula toda la rodada de una vez; la pantalla solo la reproduce. */
export const simulate = (id: number, marbles: Marble[], angle: number, power: number, big: boolean): Shot => {
  const dir = directionOf(angle);
  const speed = Math.sqrt(2 * FRICTION * reachOf(power));
  const shooter: Ball = {
    ...START,
    vx: dir.x * speed,
    vy: dir.y * speed,
    r: big ? RADIUS.big : RADIUS.shooter,
    m: big ? MASS.big : MASS.shooter
  };
  const balls = [
    shooter,
    ...marbles.map(({ x, y }): Ball => ({ x, y, vx: 0, vy: 0, r: RADIUS.marble, m: MASS.marble }))
  ];
  const snapshot = () => balls.flatMap(({ x, y }) => [round(x), round(y)]);
  const frames = [snapshot()];
  const dt = 1 / STEPS_PER_SECOND;
  const perFrame = STEPS_PER_SECOND / 60;

  for (let step = 1; step <= STEPS_PER_SECOND * MAX_SECONDS; step++) {
    balls.forEach((ball) => move(ball, dt));

    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) collide(balls[i], balls[j]);
    }

    if (step % perFrame) continue;

    frames.push(snapshot());

    if (balls.every(({ vx, vy }) => Math.hypot(vx, vy) < 1)) break;
  }

  const final = marbles.map((marble, i) => {
    const at = { x: round(balls[i + 1].x), y: round(balls[i + 1].y) };

    return { ...marble, ...at, out: isOut(at) };
  });

  return {
    id,
    big,
    ids: [SHOOTER_ID, ...marbles.map((marble) => marble.id)],
    frames,
    ms: Math.round((frames.length / 60) * 1000),
    marbles: final
  };
};
