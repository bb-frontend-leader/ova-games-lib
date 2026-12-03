import { TARGET_COLORS } from './arco';
import type { Point, Target } from './physics';
import { BOW, GROUND, H, W } from './physics';

const INK = '#2b1a10';
const CREAM = '#fff2d6';
const WOOD = '#8b5a2b';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
  round: boolean;
}

export interface Popup {
  x: number;
  y: number;
  text: string;
  life: number;
  color: string;
}

export interface Stuck {
  x: number;
  y: number;
  scale: number;
  /** Una flecha perdida cae hasta el césped: dónde se clava y cuánto baja por segundo. */
  fall?: { to: number; v: number };
}

export interface Leaf {
  x: number;
  y: number;
  s: number;
  phase: number;
}

export interface Fx {
  particles: Particle[];
  popups: Popup[];
  stuck: Stuck[];
  leaves: Leaf[];
  /** Cuánto hace que cada objetivo recibió una flecha (s), para que tiemble. */
  wobble: Map<number, number>;
  /** Sacudida del campo (0 a 1). */
  shake: number;
}

export const newFx = (): Fx => ({
  particles: [],
  popups: [],
  stuck: [],
  leaves: Array.from({ length: 16 }, (_, i) => ({
    x: (i * 97) % W,
    y: 40 + ((i * 53) % 260),
    s: 2 + (i % 3),
    phase: i
  })),
  wobble: new Map(),
  shake: 0
});

export const sparks = (fx: Fx, x: number, y: number, colors: string[], count: number, power = 1) => {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = (50 + Math.random() * 190) * power;

    fx.particles.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 60,
      life: 0,
      max: 0.45 + Math.random() * 0.5,
      color: colors[i % colors.length],
      size: 2.5 + Math.random() * 3.5,
      round: i % 3 === 0
    });
  }
};

export const updateFx = (fx: Fx, dt: number, wind: number) => {
  fx.particles = fx.particles.filter((p) => {
    p.life += dt;
    p.vy += 420 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    return p.life < p.max;
  });
  fx.popups = fx.popups.filter((p) => {
    p.life += dt;
    p.y -= 34 * dt;

    return p.life < 1.1;
  });
  fx.shake = Math.max(0, fx.shake - dt * 3.5);

  for (const s of fx.stuck) {
    if (!s.fall) continue;

    s.fall.v += 900 * dt;
    s.y += s.fall.v * dt;

    if (s.y >= s.fall.to) {
      s.y = s.fall.to;
      s.fall = undefined;
      sparks(fx, s.x, s.y, ['#fff2d6', '#c7a468', '#8cbf6b'], 7, 0.5);
    }
  }

  for (const [index, t] of fx.wobble) {
    if (t + dt > 0.9) fx.wobble.delete(index);
    else fx.wobble.set(index, t + dt);
  }

  // Las hojas viajan con el viento
  for (const leaf of fx.leaves) {
    leaf.x += (wind * 34 + Math.sin(leaf.phase) * 8) * dt;
    leaf.y += (6 + Math.cos(leaf.phase * 1.7) * 10) * dt;
    leaf.phase += dt * 1.5;

    if (leaf.x > W + 10) leaf.x = -10;
    else if (leaf.x < -10) leaf.x = W + 10;

    if (leaf.y > GROUND - 6) leaf.y = 30;
  }
};

export interface DrawOptions {
  targets: Target[];
  letters: string[];
  wind: number;
  aim: Point;
  /** Cuánto está tenso el arco (0 a 1). */
  draw: number;
  /** Dónde caería la flecha (modo asistido). */
  predict: Point | null;
  arrow: { x: number; y: number; scale: number; dx: number; dy: number } | null;
  /** Con movimiento: nubes, hojas, bandera, destellos y sacudida. */
  motion: boolean;
  /** Cuánto se agrandan las letras y la mira en un campo pequeño (1 en uno grande). */
  ui: number;
  time: number;
  phase: string;
}

const circle = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
};

const paper = (ctx: CanvasRenderingContext2D, on = true) => {
  ctx.shadowColor = on ? 'rgba(43,26,16,0.28)' : 'transparent';
  ctx.shadowBlur = on ? 8 : 0;
  ctx.shadowOffsetY = on ? 3 : 0;
};

const ridge = (ctx: CanvasRenderingContext2D, color: string, base: number, peaks: number[], step: number) => {
  ctx.beginPath();
  ctx.moveTo(-10, H);
  ctx.lineTo(-10, base);

  peaks.forEach((peak, i) => ctx.lineTo(i * step, base - peak));

  ctx.lineTo(W + 10, base);
  ctx.lineTo(W + 10, H);
  ctx.closePath();
  paper(ctx);
  ctx.fillStyle = color;
  ctx.fill();
  paper(ctx, false);
};

const drawSky = (ctx: CanvasRenderingContext2D, o: DrawOptions) => {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND);

  sky.addColorStop(0, '#6fc3cf');
  sky.addColorStop(0.55, '#ffe0b0');
  sky.addColorStop(1, '#ffd29a');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, W + 40, H + 40);

  // El sol, con rayos de papel
  ctx.save();
  ctx.translate(470, 118);
  ctx.rotate(o.motion ? o.time * 0.03 : 0);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';

  for (let i = 0; i < 12; i++) {
    ctx.rotate((Math.PI * 2) / 12);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(230, -26);
    ctx.lineTo(230, 26);
    ctx.closePath();

    if (i % 2) ctx.fill();
  }

  ctx.restore();
  circle(ctx, 470, 118, 62);
  ctx.fillStyle = 'rgba(255,154,107,0.35)';
  ctx.fill();
  circle(ctx, 470, 118, 44);
  ctx.fillStyle = '#ff9a6b';
  ctx.fill();

  // Nubes que se van con el viento
  const drift = o.motion ? o.time * o.wind * 6 : 0;

  for (const [cx, cy, s] of [
    [90, 70, 1],
    [300, 46, 0.8],
    [540, 190, 0.7]
  ]) {
    const x = ((((cx + drift) % (W + 160)) + W + 160) % (W + 160)) - 80;

    paper(ctx);
    ctx.fillStyle = '#fffaf0';
    circle(ctx, x, cy, 20 * s);
    ctx.fill();
    circle(ctx, x + 22 * s, cy + 4 * s, 16 * s);
    ctx.fill();
    circle(ctx, x - 22 * s, cy + 5 * s, 14 * s);
    ctx.fill();
    ctx.fillRect(x - 24 * s, cy + 6 * s, 48 * s, 14 * s);
    paper(ctx, false);
  }
};

const drawLand = (ctx: CanvasRenderingContext2D, o: DrawOptions) => {
  ridge(ctx, '#7fb7ae', 250, [40, 78, 30, 96, 52, 22, 84, 46, 12, 60, 30], 60);
  ridge(ctx, '#4a9484', 290, [30, 8, 54, 20, 66, 14, 40, 70, 24, 10, 44], 62);
  ridge(ctx, '#2f7260', 336, [14, 36, 10, 30, 6, 40, 16, 28, 8, 34, 12], 62);

  // Frailejones: rosetas plateadas sobre un tallo, que se doblan con el viento
  [
    [40, 312, 1],
    [168, 306, 0.8],
    [262, 318, 0.7],
    [352, 308, 0.75],
    [446, 314, 0.9],
    [566, 308, 1]
  ].forEach(([x, y, s], i) => {
    const sway = (o.motion ? Math.sin(o.time * 2 + i) * 1.6 : 0) + o.wind * 1.4;

    ctx.strokeStyle = '#a07a3c';
    ctx.lineWidth = 5 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y + 28 * s);
    ctx.quadraticCurveTo(x + sway, y + 12 * s, x + sway * 2, y);
    ctx.stroke();
    ctx.fillStyle = '#b9d6b0';

    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;

      ctx.beginPath();
      ctx.ellipse(x + sway * 2 + Math.cos(a) * 9 * s, y + Math.sin(a) * 6 * s, 9 * s, 4 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }

    circle(ctx, x + sway * 2, y, 4 * s);
    ctx.fillStyle = '#f0e7b5';
    ctx.fill();
  });

  // El campo de tiro y la línea de disparo
  const lawn = ctx.createLinearGradient(0, GROUND - 20, 0, H);

  lawn.addColorStop(0, '#8cbf6b');
  lawn.addColorStop(1, '#5b8f45');
  paper(ctx);
  ctx.fillStyle = lawn;
  ctx.fillRect(-10, GROUND - 14, W + 20, H - GROUND + 24);
  paper(ctx, false);
  ctx.strokeStyle = 'rgba(255,242,214,0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(0, H - 16);
  ctx.lineTo(W, H - 16);
  ctx.stroke();
  ctx.setLineDash([]);
};

/** La bandera del viento, en un mástil a la izquierda. */
const drawFlag = (ctx: CanvasRenderingContext2D, o: DrawOptions) => {
  const x = 34;
  const top = 56;

  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, GROUND - 6);
  ctx.lineTo(x, top);
  ctx.stroke();
  circle(ctx, x, top - 3, 4);
  ctx.fillStyle = '#f6c244';
  ctx.fill();

  const strength = Math.abs(o.wind);
  const dir = o.wind >= 0 ? 1 : -1;
  const len = 18 + strength * 12;
  const wave = (i: number) => (o.motion ? Math.sin(o.time * (4 + strength * 2) - i * 1.2) * (2 + strength) : 0);

  paper(ctx);
  ctx.fillStyle = '#ff7a59';
  ctx.beginPath();
  ctx.moveTo(x, top);

  for (let i = 0; i <= 6; i++) ctx.lineTo(x + (dir * len * i) / 6, top + wave(i) + i * (strength ? 0.8 : 2.5));

  for (let i = 6; i >= 0; i--) ctx.lineTo(x + (dir * len * i) / 6, top + 16 - i * 1.6 + wave(i));

  ctx.closePath();
  ctx.fill();
  paper(ctx, false);
};

const drawTarget = (ctx: CanvasRenderingContext2D, t: Target, o: DrawOptions, fx: Fx) => {
  const tone = TARGET_COLORS[t.index % TARGET_COLORS.length];
  const since = fx.wobble.get(t.index);
  const wobble = o.motion && since !== undefined ? Math.sin(since * 38) * 4 * (1 - since / 0.9) : 0;
  const dead = t.state === 'out';

  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.rotate((wobble * Math.PI) / 180);
  ctx.translate(-t.x, -t.y);

  // Las patas de madera
  ctx.strokeStyle = WOOD;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(t.x - t.r * 0.55, t.y + t.r * 0.8);
  ctx.lineTo(t.x - t.r * 0.8, GROUND - 4);
  ctx.moveTo(t.x + t.r * 0.55, t.y + t.r * 0.8);
  ctx.lineTo(t.x + t.r * 0.8, GROUND - 4);
  ctx.stroke();

  // El disco: aros de papel
  paper(ctx);
  circle(ctx, t.x, t.y, t.r + 4);
  ctx.fillStyle = INK;
  ctx.fill();
  paper(ctx, false);
  circle(ctx, t.x, t.y, t.r);
  ctx.fillStyle = dead ? '#b9b2a2' : CREAM;
  ctx.fill();
  circle(ctx, t.x, t.y, t.r * 0.72);
  ctx.fillStyle = dead ? '#9b9484' : tone;
  ctx.fill();
  circle(ctx, t.x, t.y, t.r * 0.46);
  ctx.fillStyle = dead ? '#b9b2a2' : CREAM;
  ctx.fill();
  circle(ctx, t.x, t.y, t.r * 0.22);
  ctx.fillStyle = dead ? '#6f695c' : INK;
  ctx.fill();

  if (dead) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(t.x - t.r * 0.55, t.y - t.r * 0.55);
    ctx.lineTo(t.x + t.r * 0.55, t.y + t.r * 0.55);
    ctx.moveTo(t.x + t.r * 0.55, t.y - t.r * 0.55);
    ctx.lineTo(t.x - t.r * 0.55, t.y + t.r * 0.55);
    ctx.stroke();
  }

  ctx.restore();

  // La etiqueta con la letra, sobre el objetivo
  const ui = o.ui;
  const lx = t.x;
  const ly = t.y - t.r - 4 - 13 * ui;

  paper(ctx);
  ctx.beginPath();
  ctx.roundRect(lx - 15 * ui, ly - 14 * ui, 30 * ui, 28 * ui, 8 * ui);
  ctx.fillStyle = dead ? '#b9b2a2' : tone;
  ctx.fill();
  paper(ctx, false);
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = `800 ${21 * ui}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(o.letters[t.index] ?? '', lx, ly + ui);

  if (t.state === 'won') {
    circle(ctx, t.x + t.r * 0.8, t.y - t.r * 0.8, 12);
    ctx.fillStyle = '#0e8a4f';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(t.x + t.r * 0.8 - 6, t.y - t.r * 0.8);
    ctx.lineTo(t.x + t.r * 0.8 - 1.5, t.y - t.r * 0.8 + 5);
    ctx.lineTo(t.x + t.r * 0.8 + 7, t.y - t.r * 0.8 - 5);
    ctx.stroke();
  }
};

/** Una flecha vista de frente, clavada: la cola con plumas y un trozo de astil. */
const drawStuck = (ctx: CanvasRenderingContext2D, s: Stuck) => {
  const len = 30 * s.scale;

  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5 * s.scale + 2;
  ctx.beginPath();
  ctx.moveTo(s.x, s.y);
  ctx.lineTo(s.x - len * 0.18, s.y + len);
  ctx.stroke();
  ctx.strokeStyle = WOOD;
  ctx.lineWidth = 5 * s.scale;
  ctx.beginPath();
  ctx.moveTo(s.x, s.y);
  ctx.lineTo(s.x - len * 0.18, s.y + len);
  ctx.stroke();
  ctx.fillStyle = '#ff7a59';

  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s.x - len * 0.18, s.y + len);
    ctx.lineTo(s.x - len * 0.18 + side * 9 * s.scale, s.y + len + 8 * s.scale);
    ctx.lineTo(s.x - len * 0.18, s.y + len - 8 * s.scale);
    ctx.closePath();
    ctx.fill();
  }
};

const drawFlying = (ctx: CanvasRenderingContext2D, a: NonNullable<DrawOptions['arrow']>) => {
  const len = 54 * a.scale;
  const n = Math.hypot(a.dx, a.dy) || 1;
  const bx = a.x - (a.dx / n) * len;
  const by = a.y - (a.dy / n) * len;

  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6 * a.scale + 2;
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(a.x, a.y);
  ctx.stroke();
  ctx.strokeStyle = WOOD;
  ctx.lineWidth = 5 * a.scale + 1;
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(a.x, a.y);
  ctx.stroke();
  ctx.fillStyle = '#dfe6f2';
  ctx.beginPath();
  ctx.moveTo(a.x + (a.dx / n) * 9 * a.scale, a.y + (a.dy / n) * 9 * a.scale);
  ctx.lineTo(a.x - (a.dy / n) * 5 * a.scale, a.y + (a.dx / n) * 5 * a.scale);
  ctx.lineTo(a.x + (a.dy / n) * 5 * a.scale, a.y - (a.dx / n) * 5 * a.scale);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff7a59';

  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(
      bx + (a.dx / n) * 14 * a.scale - side * (a.dy / n) * 8 * a.scale,
      by + (a.dy / n) * 14 * a.scale + side * (a.dx / n) * 8 * a.scale
    );
    ctx.lineTo(bx + (a.dx / n) * 4 * a.scale, by + (a.dy / n) * 4 * a.scale);
    ctx.closePath();
    ctx.fill();
  }
};

/** El arco visto desde atrás, abajo en el centro, con la flecha apuntando a la mira. */
const drawBow = (ctx: CanvasRenderingContext2D, o: DrawOptions, loaded: boolean) => {
  const angle = Math.atan2(o.aim.y - BOW.y, o.aim.x - BOW.x);
  const pull = 6 + o.draw * 26;

  ctx.save();
  ctx.translate(BOW.x, BOW.y + 10);
  ctx.scale(Math.min(o.ui, 1.5), Math.min(o.ui, 1.5));
  ctx.rotate(angle + Math.PI / 2);

  // La cuerda y el arco
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(0, 52, 66, Math.PI * 1.18, Math.PI * 1.82);
  ctx.stroke();
  ctx.strokeStyle = WOOD;
  ctx.lineWidth = 6;
  ctx.stroke();
  const tipX = Math.cos(Math.PI * 1.18) * 66;
  const tipY = 52 + Math.sin(Math.PI * 1.18) * 66;

  ctx.strokeStyle = CREAM;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(0, 24 + pull);
  ctx.lineTo(-tipX, tipY);
  ctx.stroke();

  if (loaded) {
    // La flecha, de la cuerda hacia la mira
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, 24 + pull);
    ctx.lineTo(0, -34);
    ctx.stroke();
    ctx.strokeStyle = WOOD;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.fillStyle = '#dfe6f2';
    ctx.beginPath();
    ctx.moveTo(0, -46);
    ctx.lineTo(-6, -32);
    ctx.lineTo(6, -32);
    ctx.closePath();
    ctx.fill();
  }

  // La mano que tensa
  circle(ctx, 0, 24 + pull, 7);
  ctx.fillStyle = '#e0a47a';
  ctx.fill();
  ctx.restore();
};

const drawReticle = (ctx: CanvasRenderingContext2D, o: DrawOptions) => {
  const { x, y } = o.aim;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(o.ui, o.ui);
  ctx.translate(-x, -y);
  ctx.lineCap = 'round';

  for (const [color, width] of [
    [INK, 6],
    [CREAM, 3]
  ] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    circle(ctx, x, y, 13);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 22, y);
    ctx.lineTo(x - 8, y);
    ctx.moveTo(x + 8, y);
    ctx.lineTo(x + 22, y);
    ctx.moveTo(x, y - 22);
    ctx.lineTo(x, y - 8);
    ctx.moveTo(x, y + 8);
    ctx.lineTo(x, y + 22);
    ctx.stroke();
  }

  if (o.draw > 0) {
    ctx.strokeStyle = o.draw >= 1 ? '#3cc4b0' : '#f6c244';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * o.draw);
    ctx.stroke();
  }

  ctx.restore();

  if (o.predict) {
    // Dónde daría la flecha: una marca punteada unida a la mira, para ver cuánto empuja el viento
    const k = Math.min(o.ui, 1.6);

    ctx.setLineDash([5 * k, 5 * k]);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3 * k;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(o.predict.x, o.predict.y);
    ctx.stroke();
    ctx.setLineDash([]);
    circle(ctx, o.predict.x, o.predict.y, 9 * k);
    ctx.fillStyle = 'rgba(255,242,214,0.55)';
    ctx.fill();
    ctx.strokeStyle = '#d6361b';
    ctx.lineWidth = 3 * k;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(o.predict.x - 5 * k, o.predict.y - 5 * k);
    ctx.lineTo(o.predict.x + 5 * k, o.predict.y + 5 * k);
    ctx.moveTo(o.predict.x + 5 * k, o.predict.y - 5 * k);
    ctx.lineTo(o.predict.x - 5 * k, o.predict.y + 5 * k);
    ctx.stroke();
  }
};

/** Pinta el campo entero. El lienzo ya viene escalado a las unidades del campo (600 × 420). */
export const drawField = (ctx: CanvasRenderingContext2D, fx: Fx, o: DrawOptions) => {
  ctx.save();

  if (o.motion && fx.shake > 0)
    ctx.translate((Math.random() - 0.5) * 8 * fx.shake, (Math.random() - 0.5) * 8 * fx.shake);

  drawSky(ctx, o);
  drawLand(ctx, o);
  drawFlag(ctx, o);

  for (const t of o.targets) drawTarget(ctx, t, o, fx);

  for (const s of fx.stuck) drawStuck(ctx, s);

  if (o.motion) {
    for (const leaf of fx.leaves) {
      ctx.fillStyle = 'rgba(255,250,235,0.85)';
      ctx.beginPath();
      ctx.ellipse(leaf.x, leaf.y, leaf.s * 1.6, leaf.s * 0.8, leaf.phase, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawBow(ctx, o, !o.arrow && o.phase === 'aim');

  if (o.arrow) drawFlying(ctx, o.arrow);

  if (o.phase === 'aim') drawReticle(ctx, o);

  if (o.motion) {
    for (const p of fx.particles) {
      ctx.globalAlpha = 1 - p.life / p.max;
      ctx.fillStyle = p.color;

      if (p.round) {
        circle(ctx, p.x, p.y, p.size);
        ctx.fill();
      } else {
        ctx.fillRect(p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
      }
    }

    ctx.globalAlpha = 1;
  }

  for (const p of fx.popups) {
    ctx.globalAlpha = Math.max(0, 1 - p.life);
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = INK;
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }

  ctx.globalAlpha = 1;
  ctx.restore();
};
