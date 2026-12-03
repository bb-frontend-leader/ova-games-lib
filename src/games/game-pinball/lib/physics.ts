/*
 * El motor del pinball: una bola, dos aletas, topes, resortes y un émbolo, en unidades del tablero (400 × 600).
 * No sabe nada de React ni del juego: se le da un paso de tiempo y las teclas pulsadas, y devuelve lo que pasó.
 */

export const W = 400;
export const H = 600;
/** Radio de la bola. */
export const R = 8;

const GRAVITY = 720;
const MAX_SPEED = 1000;
/** Paso fijo de la simulación: con esta velocidad máxima la bola nunca avanza más que su radio entre dos pasos. */
export const STEP = 1 / 240;
const FLIP_UP = 15;
const FLIP_DOWN = 9;
const FLIP_RADIUS = 6.5;
/** Lo que tarda el émbolo en llegar a su fuerza máxima. */
export const CHARGE_S = 1.2;
/** La velocidad con que sale la bola según la fuerza del émbolo (0 a 1). */
export const launchSpeed = (power: number) => 790 + 150 * power;
const DRAIN_Y = H + 24;
/** Cuánto empuja el modo asistido a la bola hacia la respuesta elegida. */
const AIM_PULL = 1000;

export interface Seg {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  /** Cuánto rebota la bola (0 a 1). */
  bounce: number;
  /** Impulso extra al golpear (resortes). */
  kick: number;
  /** Para dibujar: los resortes y las paredes se pintan distinto. */
  role: 'wall' | 'sling' | 'rail';
  /** Se enciende un instante al golpearla. */
  flash: number;
  /** Puerta de un solo sentido: solo frena a la bola que va hacia la derecha (de vuelta al carril). */
  gate?: boolean;
}

export interface Ball {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  still: number;
  /** Bola extra de una partida múltiple: si se cae no cuesta nada. */
  extra: boolean;
}

export interface Flipper {
  side: 'left' | 'right';
  px: number;
  py: number;
  len: number;
  rest: number;
  up: number;
  angle: number;
  omega: number;
  pressed: boolean;
  /** Pulsación automática del modo asistido: positivo, pulsando; negativo, descansando. */
  hold: number;
}

export type TargetState = 'live' | 'out' | 'won';

export interface Bumper {
  kind: 'pop' | 'target' | 'post';
  x: number;
  y: number;
  r: number;
  /** Para los objetivos: la posición de la respuesta. */
  index: number;
  state: TargetState;
  flash: number;
  cool: number;
  /** Con el modo asistido, las respuestas que no se escogieron no estorban: la bola las atraviesa. */
  ghost?: boolean;
}

export interface Input {
  left: boolean;
  right: boolean;
  pull: boolean;
}

export type Ev =
  | { type: 'pop'; x: number; y: number }
  | { type: 'target'; index: number; x: number; y: number }
  | { type: 'sling'; x: number; y: number }
  | { type: 'flipper'; side: 'left' | 'right' }
  | { type: 'wall'; speed: number; x: number; y: number }
  | { type: 'launch'; power: number }
  | { type: 'drain'; last: boolean }
  | { type: 'unstick' };

export interface World {
  balls: Ball[];
  flippers: Flipper[];
  bumpers: Bumper[];
  segs: Seg[];
  charge: number;
  time: number;
  nextId: number;
  /** Estado interno del modo asistido. */
  assist: { plunge: number; wait: number; goal: number };
}

const rad = (deg: number) => (deg * Math.PI) / 180;

const wall = (ax: number, ay: number, bx: number, by: number, role: Seg['role'] = 'wall'): Seg => ({
  ax,
  ay,
  bx,
  by,
  bounce: 0.5,
  kick: 0,
  role,
  flash: 0
});

/** Dónde se ponen los objetivos de las respuestas, según cuántas haya. */
export const TARGET_SPOTS: Record<number, number[]> = {
  1: [181],
  2: [120, 242],
  3: [100, 181, 262],
  4: [78, 140, 222, 284]
};
export const TARGET_Y = 150;
export const TARGET_R = 19;

/** Las posiciones de la bola en el carril del émbolo. */
export const LANE_X = 371;
export const LANE_REST_Y = 551;

const buildSegs = (): Seg[] => {
  const segs: Seg[] = [];
  const cx = 200;
  const cy = 205;
  const radius = 190;
  const steps = 26;

  // El arco de arriba, de izquierda a derecha
  for (let i = 0; i < steps; i++) {
    const a = Math.PI + (Math.PI * i) / steps;
    const b = Math.PI + (Math.PI * (i + 1)) / steps;

    segs.push(
      wall(
        cx + radius * Math.cos(a),
        cy + radius * Math.sin(a),
        cx + radius * Math.cos(b),
        cy + radius * Math.sin(b),
        'rail'
      )
    );
  }

  segs.push(wall(10, cy, 10, 470));
  segs.push(wall(390, cy, 390, 560));
  // El carril del émbolo: una pared que no llega hasta arriba, para que la bola salga por encima
  segs.push(wall(352, 150, 352, 560));
  // La puerta que impide que la bola vuelva al carril por el arco
  segs.push({ ...wall(352, 86, 352, 150, 'rail'), gate: true });
  segs.push(wall(352, 560, 390, 560));
  // Las guías que llevan la bola a las aletas
  segs.push(wall(10, 470, 111, 536));
  segs.push(wall(352, 470, 251, 536));

  // Los resortes: una pared activa y dos que cierran el triángulo
  const sling = (mirror: boolean) => {
    const m = (x: number) => (mirror ? 362 - x : x);
    const active = wall(m(48), 405, m(98), 462, 'sling');

    active.bounce = 0.6;
    active.kick = 300;
    segs.push(active, wall(m(48), 405, m(48), 462), wall(m(48), 462, m(98), 462));
  };

  sling(false);
  sling(true);

  return segs;
};

const buildFlippers = (): Flipper[] => [
  {
    side: 'left',
    px: 111,
    py: 536,
    len: 62,
    rest: rad(28),
    up: rad(-22),
    angle: rad(28),
    omega: 0,
    pressed: false,
    hold: 0
  },
  {
    side: 'right',
    px: 251,
    py: 536,
    len: 62,
    rest: rad(152),
    up: rad(202),
    angle: rad(152),
    omega: 0,
    pressed: false,
    hold: 0
  }
];

const pop = (x: number, y: number): Bumper => ({
  kind: 'pop',
  x,
  y,
  r: 21,
  index: -1,
  state: 'live',
  flash: 0,
  cool: 0
});
const post = (x: number, y: number): Bumper => ({
  kind: 'post',
  x,
  y,
  r: 6,
  index: -1,
  state: 'live',
  flash: 0,
  cool: 0
});

/** Los objetivos de las respuestas, según cuántas hay y cómo van. */
export const makeTargets = (states: TargetState[]): Bumper[] => {
  const spots = TARGET_SPOTS[Math.min(Math.max(states.length, 1), 4)];

  return states.map((state, index) => ({
    kind: 'target',
    x: spots[index],
    y: TARGET_Y,
    r: TARGET_R,
    index,
    state,
    flash: 0,
    cool: 0
  }));
};

export const BASE_BUMPERS = (): Bumper[] => [
  pop(181, 236),
  pop(118, 294),
  pop(244, 294),
  post(78, 360),
  post(284, 360)
];

export const newBall = (w: World, extra = false): Ball => {
  const ball = { id: w.nextId++, x: LANE_X, y: LANE_REST_Y, vx: 0, vy: 0, still: 0, extra };

  w.balls.push(ball);

  return ball;
};

export const createWorld = (targets: TargetState[]): World => {
  const w: World = {
    balls: [],
    flippers: buildFlippers(),
    bumpers: [...BASE_BUMPERS(), ...makeTargets(targets)],
    segs: buildSegs(),
    charge: 0,
    time: 0,
    nextId: 1,
    assist: { plunge: 0, wait: 0, goal: 0.7 }
  };

  newBall(w);

  return w;
};

/** Cambia las respuestas del tablero (otra pregunta o una respuesta descartada) sin tocar la bola. */
export const setTargets = (w: World, states: TargetState[]) => {
  const old = w.bumpers.filter((b) => b.kind === 'target');
  const next = makeTargets(states);

  // Se conserva el destello de los que siguen en el mismo sitio
  next.forEach((target) => {
    const before = old.find((o) => o.x === target.x && o.index === target.index);

    if (before) {
      target.flash = before.flash;
      target.cool = before.cool;
    }
  });

  w.bumpers = [...w.bumpers.filter((b) => b.kind !== 'target'), ...next];
};

/** Suelta varias bolas extra desde arriba (la partida múltiple). */
export const spawnExtra = (w: World, count: number) => {
  for (let i = 0; i < count; i++) {
    const ball = newBall(w, true);

    ball.x = 150 + i * 100;
    ball.y = 60;
    ball.vx = (i % 2 ? -1 : 1) * 90;
    ball.vy = 40;
  }
};

export const inLane = (b: Ball) => b.x > 352 && b.y > 480;

const clampSpeed = (b: Ball) => {
  const s = Math.hypot(b.vx, b.vy);

  if (s > MAX_SPEED) {
    b.vx = (b.vx / s) * MAX_SPEED;
    b.vy = (b.vy / s) * MAX_SPEED;
  }
};

/** Choque de la bola con un segmento grueso (pared, resorte o aleta). Devuelve la velocidad de choque, o 0 si no tocó. */
const hitSegment = (
  b: Ball,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  reach: number,
  bounce: number,
  push?: { vx: number; vy: number } | ((qx: number, qy: number) => { vx: number; vy: number })
) => {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((b.x - ax) * dx + (b.y - ay) * dy) / len2));
  const qx = ax + dx * t;
  const qy = ay + dy * t;
  let ex = b.x - qx;
  let ey = b.y - qy;
  const d2 = ex * ex + ey * ey;

  if (d2 >= reach * reach) return 0;

  let d = Math.sqrt(d2);

  if (d < 1e-6) {
    // Justo encima: se empuja hacia donde ya iba la bola
    const len = Math.sqrt(len2);

    ex = -dy / len;
    ey = dx / len;
    d = 1;
  } else {
    ex /= d;
    ey /= d;
  }

  b.x = qx + ex * reach;
  b.y = qy + ey * reach;

  const p = typeof push === 'function' ? push(qx, qy) : (push ?? { vx: 0, vy: 0 });
  const vn = (b.vx - p.vx) * ex + (b.vy - p.vy) * ey;

  if (vn >= 0) return 0;

  b.vx -= (1 + bounce) * vn * ex;
  b.vy -= (1 + bounce) * vn * ey;

  return -vn;
};

const hitCircle = (b: Ball, c: Bumper, bounce: number, kick: number) => {
  const reach = c.r + R;
  let ex = b.x - c.x;
  let ey = b.y - c.y;
  const d2 = ex * ex + ey * ey;

  if (d2 >= reach * reach) return false;

  const d = Math.sqrt(d2) || 1;

  ex /= d;
  ey /= d;
  b.x = c.x + ex * reach;
  b.y = c.y + ey * reach;

  const vn = b.vx * ex + b.vy * ey;

  if (vn < 0) {
    b.vx -= (1 + bounce) * vn * ex;
    b.vy -= (1 + bounce) * vn * ey;
  }

  if (kick > 0) {
    const out = b.vx * ex + b.vy * ey;

    if (out < kick) {
      b.vx += (kick - out) * ex;
      b.vy += (kick - out) * ey;
    }
  }

  return true;
};

export const tipOf = (f: Flipper) => ({ x: f.px + f.len * Math.cos(f.angle), y: f.py + f.len * Math.sin(f.angle) });

/** Un paso de `STEP` segundos. Devuelve lo que pasó en él. */
export const stepWorld = (w: World, input: Input, slow = 1): Ev[] => {
  const ev: Ev[] = [];
  const h = STEP * slow;

  w.time += h;

  for (const f of w.flippers) {
    const want = f.side === 'left' ? input.left : input.right;
    const goal = want ? f.up : f.rest;
    const speed = want ? FLIP_UP : FLIP_DOWN;
    const before = f.angle;
    const move = Math.max(-speed * h, Math.min(speed * h, goal - f.angle));

    f.pressed = want;
    f.angle += move;
    f.omega = (f.angle - before) / h;
  }

  if (input.pull) {
    w.charge = Math.min(1, w.charge + h / CHARGE_S);
  } else if (w.charge > 0) {
    const power = w.charge;

    w.charge = 0;

    if (power > 0.05) {
      for (const b of w.balls) {
        if (inLane(b) && Math.abs(b.vy) < 60) {
          b.vy = -launchSpeed(power);
          b.vx = 0;
          ev.push({ type: 'launch', power });
        }
      }
    }
  }

  for (const bumper of w.bumpers) {
    bumper.flash = Math.max(0, bumper.flash - h * 3.2);
    bumper.cool = Math.max(0, bumper.cool - h);
  }

  for (const s of w.segs) s.flash = Math.max(0, s.flash - h * 4);

  for (let i = w.balls.length - 1; i >= 0; i--) {
    const b = w.balls[i];

    b.vy += GRAVITY * h;
    b.x += b.vx * h;
    b.y += b.vy * h;
    clampSpeed(b);

    for (const s of w.segs) {
      if (s.gate && b.vx <= 0) continue;

      const hit = hitSegment(b, s.ax, s.ay, s.bx, s.by, R + 1, s.bounce);

      if (hit > 0) {
        if (s.kick) {
          const ex = s.by - s.ay;
          const ey = -(s.bx - s.ax);
          const n = Math.hypot(ex, ey) || 1;
          // La normal que mira hacia la bola
          const side = Math.sign((b.x - s.ax) * ex + (b.y - s.ay) * ey) || 1;

          b.vx += (side * ex * s.kick) / n;
          b.vy += (side * ey * s.kick) / n;

          if (s.flash < 0.3) ev.push({ type: 'sling', x: b.x, y: b.y });

          s.flash = 1;
        } else if (hit > 380) {
          ev.push({ type: 'wall', speed: hit, x: b.x, y: b.y });
        }
      }
    }

    for (const bumper of w.bumpers) {
      // Las bolas extra solo suman choques: no responden
      if (bumper.ghost || (b.extra && bumper.kind === 'target')) continue;

      const dead = bumper.kind === 'target' && bumper.state !== 'live';
      const kick = bumper.kind === 'pop' ? 380 : bumper.kind === 'target' ? 330 : 0;
      const bounce = bumper.kind === 'post' ? 0.5 : dead ? 0.4 : 0.8;

      if (hitCircle(b, bumper, bounce, dead ? 0 : kick) && !dead && bumper.kind !== 'post' && bumper.cool === 0) {
        bumper.flash = 1;
        bumper.cool = bumper.kind === 'target' ? 0.6 : 0.1;
        ev.push(
          bumper.kind === 'pop'
            ? { type: 'pop', x: b.x, y: b.y }
            : { type: 'target', index: bumper.index, x: b.x, y: b.y }
        );
      }
    }

    for (const f of w.flippers) {
      const t = tipOf(f);
      const hit = hitSegment(b, f.px, f.py, t.x, t.y, R + FLIP_RADIUS, 0.3, (qx, qy) => ({
        vx: -f.omega * (qy - f.py),
        vy: f.omega * (qx - f.px)
      }));

      if (hit > 120 && Math.abs(f.omega) > 1) ev.push({ type: 'flipper', side: f.side });
    }

    clampSpeed(b);

    if (Math.hypot(b.vx, b.vy) < 25 && !inLane(b)) {
      b.still += h;

      if (b.still > 3) {
        // Atascada: un empujón para que siga el juego
        b.vx += (Math.random() - 0.5) * 300;
        b.vy -= 160;
        b.still = 0;
        ev.push({ type: 'unstick' });
      }
    } else {
      b.still = 0;
    }

    if (b.y > DRAIN_Y || b.x < -20 || b.x > W + 20 || b.y < -40) {
      w.balls.splice(i, 1);
      ev.push({ type: 'drain', last: w.balls.length === 0 });
    }
  }

  return ev;
};

/**
 * El modo asistido: pulsa las aletas cuando la bola se acerca, tira del émbolo solo y, si se eligió una respuesta,
 * empuja suavemente la bola hacia ella. Devuelve las teclas que «pulsa».
 */
export const assistInput = (w: World, aim: { x: number; y: number } | null, power: number | null = null): Input => {
  const out: Input = { left: false, right: false, pull: false };
  const lane = w.balls.find((b) => inLane(b) && Math.abs(b.vy) < 60);

  // Sin una respuesta escogida no se lanza: primero se elige a dónde ir
  if (lane && aim) {
    w.assist.wait += STEP;

    if (w.assist.wait > 0.8) {
      w.assist.plunge += STEP;
      out.pull = w.assist.plunge < CHARGE_S * (power ?? w.assist.goal);

      if (!out.pull) {
        w.assist.wait = 0;
        w.assist.plunge = 0;
        // Cada lanzamiento sale un poco distinto, como el de una persona
        w.assist.goal = 0.6 + Math.random() * 0.2;
      }
    }
  } else {
    w.assist.wait = 0;
    w.assist.plunge = 0;
  }

  for (const f of w.flippers) {
    // Pulsa 0,16 s y descansa 0,35 s antes de volver a pulsar, para no dejar la bola encajada
    if (f.hold > 0) {
      f.hold -= STEP;

      if (f.hold <= 0) f.hold = -0.35;
    } else if (f.hold < 0) {
      f.hold = Math.min(0, f.hold + STEP);
    }

    const t = tipOf(f);

    for (const b of w.balls) {
      const near = Math.hypot(b.x - (f.px + t.x) / 2, b.y - (f.py + t.y) / 2) < 52;

      if (near && b.y > 470 && b.vy > -80 && f.hold === 0) f.hold = 0.16;
    }

    if (f.hold > 0) {
      if (f.side === 'left') out.left = true;
      else out.right = true;
    }
  }

  if (aim) {
    for (const b of w.balls) {
      if (b.x > 345 || b.y > 420) continue;

      const dx = aim.x - b.x;
      const dy = aim.y - b.y;
      const d = Math.hypot(dx, dy) || 1;

      b.vx += (dx / d) * AIM_PULL * STEP;
      b.vy += (dy / d) * AIM_PULL * STEP;
    }
  }

  return out;
};

export interface Zone {
  from: number;
  to: number;
  /** La respuesta a la que llega la bola con esa fuerza, o -1 si no llega a ninguna. */
  index: number;
}

/** Qué respuesta golpea la bola con cada fuerza del émbolo, calculado con la misma física del juego. */
export const plungeMap = (states: TargetState[]): Zone[] => {
  const zones: Zone[] = [];
  const none: Input = { left: false, right: false, pull: false };
  const STEPS = 50;

  for (let i = 0; i < STEPS; i++) {
    const power = i / STEPS;
    const w = createWorld(states);
    let index = -1;

    w.balls[0].vy = -launchSpeed(power);

    for (let n = 0; n < 4 / STEP && index < 0; n++) {
      const events = stepWorld(w, none);
      const hit = events.find((e) => e.type === 'target');

      if (hit && hit.type === 'target') index = hit.index;

      // Un tope o el desagüe antes de un objetivo cuentan como fallo, y la bola que vuelve al carril también
      if (!w.balls.length || events.some((e) => e.type === 'pop' || e.type === 'drain')) break;

      if (n * STEP > 1 && inLane(w.balls[0]) && Math.abs(w.balls[0].vy) < 60) break;
    }

    const last = zones[zones.length - 1];

    if (last && last.index === index) last.to = (i + 1) / STEPS;
    else zones.push({ from: power, to: (i + 1) / STEPS, index });
  }

  // Las franjas de un solo paso son ruido: nadie puede apuntar a ellas
  const merged: Zone[] = [];

  for (const zone of zones) {
    const keep = zone.index < 0 || zone.to - zone.from >= 2 / STEPS ? zone.index : -1;
    const last = merged[merged.length - 1];

    if (last && last.index === keep) last.to = zone.to;
    else merged.push({ ...zone, index: keep });
  }

  return merged;
};
