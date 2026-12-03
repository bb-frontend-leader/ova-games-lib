import type { Pad, Pilot, Point, Thermal } from './flight';
import { budgetOf, GROUND, H, PAD_Y, STEER, W, yOf } from './flight';
import { TARGET_COLORS } from './par';

const INK = '#0b2a4a';
const PAPER = '#f4fbff';
const SUN = '#ffc233';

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
  /** Lo que pesa: el polvo casi no cae. */
  g: number;
}

export interface Popup {
  x: number;
  y: number;
  text: string;
  life: number;
  color: string;
}

export interface Cloud {
  x: number;
  y: number;
  s: number;
  speed: number;
}

export interface Mote {
  x: number;
  y: number;
  s: number;
  phase: number;
}

export interface Fx {
  particles: Particle[];
  popups: Popup[];
  clouds: Cloud[];
  motes: Mote[];
  /** El rastro del vuelo en curso y el del anterior (para aprender de él). */
  trail: Point[];
  ghost: Point[] | null;
  trailT: number;
  /** Cuánto hace que cada zona recibió al piloto (s), para que la bandera ondee. */
  wobble: Map<number, number>;
  /** Sacudida del campo (0 a 1). */
  shake: number;
}

export const newFx = (): Fx => ({
  particles: [],
  popups: [],
  clouds: [
    { x: 70, y: 60, s: 1.1, speed: 1 },
    { x: 250, y: 128, s: 0.8, speed: 0.7 },
    { x: 420, y: 52, s: 1.3, speed: 1.2 },
    { x: 540, y: 150, s: 0.7, speed: 0.6 }
  ],
  motes: Array.from({ length: 14 }, (_, i) => ({
    x: (i * 101) % W,
    y: 40 + ((i * 47) % 270),
    s: 0.6 + (i % 3) * 0.3,
    phase: i
  })),
  trail: [],
  ghost: null,
  trailT: 0,
  wobble: new Map(),
  shake: 0
});

export const sparks = (fx: Fx, x: number, y: number, colors: string[], count: number, power = 1, g = 420) => {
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
      round: i % 3 === 0,
      g
    });
  }
};

export const updateFx = (fx: Fx, dt: number, wind: number) => {
  fx.particles = fx.particles.filter((p) => {
    p.life += dt;
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    return p.life < p.max;
  });
  fx.popups = fx.popups.filter((p) => {
    p.life += dt;
    p.y -= 30 * dt;

    return p.life < 1.2;
  });
  fx.shake = Math.max(0, fx.shake - dt * 3.5);

  for (const [index, t] of fx.wobble) {
    if (t + dt > 1.2) fx.wobble.delete(index);
    else fx.wobble.set(index, t + dt);
  }

  for (const cloud of fx.clouds) {
    cloud.x += (wind * 5 + 2) * cloud.speed * dt;

    if (cloud.x > W + 80) cloud.x = -80;
    else if (cloud.x < -80) cloud.x = W + 80;
  }

  // Motas de polvo y hojas: muestran de dónde sopla
  for (const mote of fx.motes) {
    mote.x += (wind * 34 + Math.sin(mote.phase) * 6) * dt;
    mote.y += Math.cos(mote.phase * 1.7) * 5 * dt;
    mote.phase += dt * 1.4;

    if (mote.x > W + 10) mote.x = -10;
    else if (mote.x < -10) mote.x = W + 10;
  }
};

export interface DrawOptions {
  pads: Pad[];
  letters: string[];
  thermals: Thermal[];
  wind: number;
  pilot: Pilot;
  /** `ready`: arriba eligiendo salida; `fly`: bajando; `landed`: ya en el suelo. */
  air: 'ready' | 'fly' | 'landed';
  /** Aterrizó en la respuesta correcta: salta de alegría. */
  won: boolean;
  /** Dónde aterrizaría con los mandos sueltos (ayuda). */
  predict: number | null;
  /** La zona a la que va el piloto automático (ayuda). */
  goal: number | null;
  /** Con movimiento: nubes, polvo, ondeo, térmicas animadas y sacudida. */
  motion: boolean;
  /** Cuánto se agrandan las letras y el piloto en un campo pequeño (1 en uno grande). */
  ui: number;
  time: number;
}

const ellipse = (ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const ridge = (ctx: CanvasRenderingContext2D, color: string, base: number, peaks: number[], step: number) => {
  ctx.beginPath();
  ctx.moveTo(-10, H);
  ctx.lineTo(-10, base);

  peaks.forEach((peak, i) => ctx.lineTo(i * step, base - peak));

  ctx.lineTo(W + 10, base);
  ctx.lineTo(W + 10, H);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
};

const FIELDS = ['#8fd16f', '#6fb85a', '#c9dc6b', '#5aa860', '#e8d58a', '#7cc46a'];

/** El cielo, el sol, las nubes, las cordilleras y el valle cultivado. */
const drawBackdrop = (ctx: CanvasRenderingContext2D, fx: Fx, motion: boolean, time: number) => {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND);

  sky.addColorStop(0, '#59bdf0');
  sky.addColorStop(0.6, '#bfe6fb');
  sky.addColorStop(1, '#ffe9c4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // El sol
  ctx.fillStyle = 'rgba(255,194,51,0.25)';
  ellipse(ctx, 484, 96, 50, 50);
  ctx.fill();
  ctx.fillStyle = SUN;
  ellipse(ctx, 484, 96, 33, 33);
  ctx.fill();

  if (motion) {
    ctx.strokeStyle = 'rgba(255,194,51,0.55)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + time * 0.15;

      ctx.beginPath();
      ctx.moveTo(484 + Math.cos(a) * 42, 96 + Math.sin(a) * 42);
      ctx.lineTo(484 + Math.cos(a) * (52 + (i % 2) * 6), 96 + Math.sin(a) * (52 + (i % 2) * 6));
      ctx.stroke();
    }
  }

  // Nubes
  for (const cloud of fx.clouds) {
    ctx.save();
    ctx.translate(cloud.x, cloud.y);
    ctx.scale(cloud.s, cloud.s);
    ctx.fillStyle = 'rgba(244,251,255,0.95)';
    ctx.beginPath();
    ctx.arc(-22, 4, 14, 0, Math.PI * 2);
    ctx.arc(-4, -6, 19, 0, Math.PI * 2);
    ctx.arc(18, 0, 15, 0, Math.PI * 2);
    ctx.arc(32, 7, 10, 0, Math.PI * 2);
    ctx.rect(-22, 4, 54, 13);
    ctx.fill();
    ctx.restore();
  }

  // Cordilleras
  ridge(ctx, '#9fd1ea', 262, [40, 78, 30, 96, 44, 70, 24, 88, 36, 60, 28], 60);
  ridge(ctx, '#6db6b8', 300, [18, 52, 24, 64, 20, 48, 14, 58, 22, 44, 16], 60);
  ridge(ctx, '#3f9c7e', 336, [10, 30, 12, 36, 8, 28, 10, 34, 8, 26, 10], 60);

  // El valle: cultivos en franjas
  ctx.fillStyle = '#7cc46a';
  ctx.fillRect(0, GROUND - 28, W, H - GROUND + 28);

  const bands = [
    { y: GROUND - 28, h: 20, n: 9 },
    { y: GROUND - 8, h: 26, n: 6 },
    { y: GROUND + 18, h: H - GROUND - 18, n: 4 }
  ];

  bands.forEach(({ y, h, n }, row) => {
    const w = W / n;

    for (let i = -1; i <= n; i++) {
      const skew = (i - n / 2) * (3 - row) * 2.4;

      ctx.fillStyle = FIELDS[(i * 3 + row * 5 + 12) % FIELDS.length];
      ctx.beginPath();
      ctx.moveTo(i * w, y);
      ctx.lineTo((i + 1) * w, y);
      ctx.lineTo((i + 1) * w + skew, y + h);
      ctx.lineTo(i * w + skew, y + h);
      ctx.closePath();
      ctx.fill();
    }
  });

  ctx.fillStyle = 'rgba(11,42,74,0.18)';
  ctx.fillRect(0, GROUND - 28, W, 3);
};

/** La manga de viento: marca de dónde sopla y con qué fuerza. */
const drawSock = (ctx: CanvasRenderingContext2D, wind: number, time: number, motion: boolean, ui: number) => {
  const x = 36;
  const base = GROUND - 8;
  const dir = wind < 0 ? -1 : 1;
  const length = (20 + Math.abs(wind) * 9) * Math.min(ui, 1.6);
  const flap = motion ? Math.sin(time * 6) * 2.5 : 0;
  const top = base - 62 * Math.min(ui, 1.6);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, base);
  ctx.lineTo(x, top);
  ctx.stroke();

  const bands = 4;

  for (let i = 0; i < bands; i++) {
    const a = (i / bands) * length;
    const b = ((i + 1) / bands) * length;
    const ra = 7 * (1 - (i / bands) * 0.55);
    const rb = 7 * (1 - ((i + 1) / bands) * 0.55);
    const droop = (i + 1) * (3.5 - Math.abs(wind)) * 1.2;

    ctx.fillStyle = i % 2 ? PAPER : '#ff5d73';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + dir * a, top - ra + (droop * i) / 4);
    ctx.lineTo(x + dir * b, top - rb + droop / 1.3 + flap * (i / bands));
    ctx.lineTo(x + dir * b, top + rb + droop / 1.3 + flap * (i / bands));
    ctx.lineTo(x + dir * a, top + ra + (droop * i) / 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
};

const drawThermal = (ctx: CanvasRenderingContext2D, th: Thermal, time: number, motion: boolean, budget: number) => {
  ctx.save();
  ctx.translate(th.x, th.y);
  ctx.scale(th.rx, th.ry);

  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);

  glow.addColorStop(0, `rgba(255,255,255,${0.15 + 0.55 * budget})`);
  glow.addColorStop(0.7, `rgba(255,255,255,${0.06 + 0.22 * budget})`);
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // El borde, a rayas: se distingue sin depender del color
  ctx.save();
  ctx.setLineDash([7, 6]);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(11,42,74,0.55)';
  ellipse(ctx, th.x, th.y, th.rx, th.ry);
  ctx.stroke();
  ctx.restore();

  // Flechas que suben
  const span = th.ry * 2;

  for (let i = 0; i < 3; i++) {
    const phase = motion ? (time * 36 + i * (span / 3)) % span : (i + 0.5) * (span / 3);
    const y = th.y + th.ry - phase;
    const alpha = Math.sin((phase / span) * Math.PI);

    ctx.globalAlpha = (0.35 + alpha * 0.65) * (0.3 + 0.7 * budget);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const [color, width] of [
      [INK, 6],
      [PAPER, 3]
    ] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(th.x - 9, y + 6);
      ctx.lineTo(th.x, y - 4);
      ctx.lineTo(th.x + 9, y + 6);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
  }

  // Dos aves que giran en la térmica
  for (let k = 0; k < 2; k++) {
    const angle = (motion ? time * 0.9 : 0.6) + k * Math.PI;
    const bx = th.x + Math.cos(angle) * th.rx * 0.78;
    const by = th.y + Math.sin(angle) * th.ry * 0.55 - 6;
    const flap = motion ? Math.sin(time * 9 + k) * 3 : 1;

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 8, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 4 - flap, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 4 - flap, bx + 8, by + flap);
    ctx.stroke();
  }
};

const drawPad = (
  ctx: CanvasRenderingContext2D,
  pad: Pad,
  letter: string,
  wind: number,
  opts: { ui: number; time: number; motion: boolean; wobble: number | undefined; goal: boolean }
) => {
  const { ui, time, motion, wobble, goal } = opts;
  const color = pad.state === 'out' ? '#aab7c4' : TARGET_COLORS[pad.index % TARGET_COLORS.length];
  const cx = pad.x;
  const rx = pad.half;
  const ry = 13;

  ctx.fillStyle = 'rgba(11,42,74,0.25)';
  ellipse(ctx, cx, PAD_Y + 6, rx + 5, ry + 3);
  ctx.fill();

  ctx.fillStyle = INK;
  ellipse(ctx, cx, PAD_Y, rx + 3, ry + 3);
  ctx.fill();
  ctx.fillStyle = PAPER;
  ellipse(ctx, cx, PAD_Y, rx, ry);
  ctx.fill();
  ctx.fillStyle = color;
  ellipse(ctx, cx, PAD_Y, rx * 0.72, ry * 0.72);
  ctx.fill();
  ctx.fillStyle = PAPER;
  ellipse(ctx, cx, PAD_Y, rx * 0.42, ry * 0.42);
  ctx.fill();
  ctx.fillStyle = INK;
  ellipse(ctx, cx, PAD_Y, rx * 0.14, ry * 0.14);
  ctx.fill();

  if (pad.state === 'out') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.55, PAD_Y - ry * 0.7);
    ctx.lineTo(cx + rx * 0.55, PAD_Y + ry * 0.7);
    ctx.moveTo(cx + rx * 0.55, PAD_Y - ry * 0.7);
    ctx.lineTo(cx - rx * 0.55, PAD_Y + ry * 0.7);
    ctx.stroke();
  }

  if (goal) {
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = motion ? -time * 20 : 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = SUN;
    ellipse(ctx, cx, PAD_Y, rx + 9, ry + 8);
    ctx.stroke();
    ctx.restore();
  }

  // La bandera con la letra, en el borde izquierdo: no tapa al piloto cuando aterriza
  const poleX = cx - rx * 0.88;
  const poleH = 56 * Math.min(ui, 1.5);
  const top = PAD_Y - poleH;
  const w = 24 * Math.min(ui, 1.7);
  const h = 19 * Math.min(ui, 1.7);
  const wave = motion ? Math.sin(time * 4 + cx) * (1 + Math.abs(wind)) : 0;
  const jump = wobble === undefined ? 0 : Math.sin(wobble * 14) * 5 * (1 - wobble / 1.2);
  const droop = pad.state === 'out' ? h * 0.55 : 0;

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(poleX, PAD_Y);
  ctx.lineTo(poleX, top);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(poleX, top + droop);
  ctx.lineTo(poleX + w + wave + jump, top + 2 + droop);
  ctx.lineTo(poleX + w + wave * 0.6 + jump, top + h + droop);
  ctx.lineTo(poleX, top + h + 2 + droop);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.font = `800 ${Math.round(h * 0.78)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, poleX + w * 0.48 + wave * 0.4, top + h * 0.55 + droop);
};

const PANELS = ['#ff5d73', '#ffc233', '#ff5d73', '#ffc233', '#ff5d73', '#ffc233'];

/** Un punto del borde de arriba (u de 0 a 1, de izquierda a derecha) y del de abajo del ala. */
const wingTop = (u: number): Point => {
  const m = 1 - u;
  const x = m * m * m * -38 + 3 * m * m * u * -34 + 3 * m * u * u * 34 + u * u * u * 38;
  const y = m * m * m * -36 + 3 * m * m * u * -70 + 3 * m * u * u * -70 + u * u * u * -36;

  return { x, y };
};

const wingUnder = (u: number): Point => {
  const m = 1 - u;

  return { x: m * m * -38 + 2 * m * u * 0 + u * u * 38, y: m * m * -36 + 2 * m * u * -50 + u * u * -36 };
};

const drawWing = (ctx: CanvasRenderingContext2D) => {
  for (let i = 0; i < PANELS.length; i++) {
    const a = i / PANELS.length;
    const b = (i + 1) / PANELS.length;

    ctx.beginPath();

    for (let k = 0; k <= 4; k++) {
      const p = wingTop(a + ((b - a) * k) / 4);

      if (k === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }

    for (let k = 4; k >= 0; k--) {
      const p = wingUnder(a + ((b - a) * k) / 4);

      ctx.lineTo(p.x, p.y);
    }

    ctx.closePath();
    ctx.fillStyle = PANELS[i];
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  ctx.beginPath();

  for (let k = 0; k <= 12; k++) {
    const p = wingTop(k / 12);

    if (k === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }

  for (let k = 12; k >= 0; k--) {
    const p = wingUnder(k / 12);

    ctx.lineTo(p.x, p.y);
  }

  ctx.closePath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.stroke();
};

/** El piloto en el aire: el ala arriba, las líneas, el arnés y las piernas colgando. */
const drawFlyer = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  lean: number,
  t: number,
  lift: number
) => {
  ctx.save();
  ctx.translate(x, y - 56 * s);
  ctx.rotate(lean + Math.sin(t * 2.1) * 0.025);
  ctx.translate(0, 56 * s);
  ctx.scale(s, s);

  // Las líneas
  ctx.strokeStyle = 'rgba(11,42,74,0.75)';
  ctx.lineWidth = 1.1;

  for (const u of [0, 0.34, 0.66, 1]) {
    const p = wingUnder(u);

    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(u < 0.5 ? -3 : 3, -8);
    ctx.stroke();
  }

  drawWing(ctx);

  // El piloto
  const swing = Math.sin(t * 3) * (2 + lift * 3);

  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-3, 6);
  ctx.lineTo(-6 + swing * 0.4, 20);
  ctx.moveTo(3, 6);
  ctx.lineTo(7 - swing * 0.4, 21);
  ctx.stroke();

  ctx.fillStyle = '#1f7ae0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-6, -8, 12, 17, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffd9b0';
  ctx.beginPath();
  ctx.arc(0, -13, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffc233';
  ctx.beginPath();
  ctx.arc(0, -14.5, 5.4, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
};

/** El piloto ya en tierra: el ala caída detrás y él de pie (con los brazos arriba si acertó). */
const drawLanded = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, won: boolean, t: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  // El ala tendida en el suelo
  for (let i = 0; i < 6; i++) {
    const x0 = -46 + i * 15;

    ctx.fillStyle = PANELS[i];
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x0, 14);
    ctx.lineTo(x0 + 15, 14);
    ctx.lineTo(x0 + 17, 25);
    ctx.lineTo(x0 + 2, 25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  const jump = won ? Math.abs(Math.sin(t * 7)) * 5 : 0;

  ctx.translate(0, -jump);
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-3, 6);
  ctx.lineTo(-5, 22);
  ctx.moveTo(3, 6);
  ctx.lineTo(5, 22);
  ctx.stroke();

  ctx.lineWidth = 4;
  ctx.beginPath();

  if (won) {
    ctx.moveTo(-5, -4);
    ctx.lineTo(-13, -18);
    ctx.moveTo(5, -4);
    ctx.lineTo(13, -18);
  } else {
    ctx.moveTo(-5, -3);
    ctx.lineTo(-10, 8);
    ctx.moveTo(5, -3);
    ctx.lineTo(10, 8);
  }

  ctx.stroke();

  ctx.fillStyle = '#1f7ae0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-6, -8, 12, 17, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffd9b0';
  ctx.beginPath();
  ctx.arc(0, -13, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffc233';
  ctx.beginPath();
  ctx.arc(0, -14.5, 5.4, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
};

/** Pinta todo el valle: fondo, térmicas, zonas, ayudas y piloto. */
export const drawScene = (ctx: CanvasRenderingContext2D, fx: Fx, o: DrawOptions) => {
  const { pilot, ui, time, motion } = o;
  const shake = motion ? fx.shake : 0;

  ctx.save();

  if (shake > 0) ctx.translate((Math.random() - 0.5) * 6 * shake, (Math.random() - 0.5) * 6 * shake);

  drawBackdrop(ctx, fx, motion, time);

  // Motas: de dónde sopla
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineCap = 'round';

  for (const mote of fx.motes) {
    const len = (3 + Math.abs(o.wind) * 3) * mote.s;

    ctx.lineWidth = 1.6 * mote.s;
    ctx.beginPath();
    ctx.moveTo(mote.x, mote.y);
    ctx.lineTo(mote.x - Math.sign(o.wind || 1) * len, mote.y);
    ctx.stroke();
  }

  drawSock(ctx, o.wind, time, motion, ui);

  o.thermals.forEach((th, i) => drawThermal(ctx, th, time, motion, budgetOf(pilot, i)));

  o.pads.forEach((pad) =>
    drawPad(ctx, pad, o.letters[pad.index] ?? '', o.wind, {
      ui,
      time,
      motion,
      wobble: fx.wobble.get(pad.index),
      goal: o.goal === pad.index
    })
  );

  // El rastro del vuelo anterior, para aprender de él
  const dots = (list: Point[], color: string, radius: number) => {
    ctx.fillStyle = color;

    list.forEach((p, i) => {
      if (i % 2) return;

      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  if (fx.ghost) dots(fx.ghost, 'rgba(11,42,74,0.4)', 2.4);

  if (o.air === 'fly' || o.air === 'landed') dots(fx.trail, 'rgba(255,255,255,0.95)', 2.2);

  const ps = 1.1 + (ui - 1) * 0.5;
  const y = yOf(pilot.h);

  // La ayuda: dónde aterrizaría con los mandos sueltos
  if (o.predict !== null && o.air !== 'landed') {
    ctx.save();
    ctx.setLineDash([5, 6]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(11,42,74,0.55)';
    ctx.beginPath();
    ctx.moveTo(pilot.x, y + 24 * ps);
    ctx.lineTo(o.predict, PAD_Y - 4);
    ctx.stroke();
    ctx.restore();

    for (const [color, grow] of [
      [INK, 4],
      [SUN, 0]
    ] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 4 - grow / 2;
      ellipse(ctx, o.predict, PAD_Y + 10, 15 + grow, 6 + grow / 2);
      ctx.stroke();
    }
  }

  // La sombra del piloto en el suelo
  const shadowSize = 10 + (1 - pilot.h) * 8;

  ctx.fillStyle = 'rgba(11,42,74,0.22)';
  ellipse(ctx, pilot.x, PAD_Y + 12, shadowSize * (1.6 - pilot.h * 0.5), shadowSize * 0.34);
  ctx.fill();

  if (o.air === 'landed') drawLanded(ctx, pilot.x, GROUND, ps, o.won, time);
  else drawFlyer(ctx, pilot.x, y, ps, clamp(pilot.vx / STEER, -1, 1) * 0.28, time, pilot.lift);

  for (const p of fx.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.life / p.max);
    ctx.fillStyle = p.color;

    if (p.round) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size / 1.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
  }

  ctx.globalAlpha = 1;

  for (const popup of fx.popups) {
    ctx.globalAlpha = Math.min(1, (1.2 - popup.life) * 2);
    ctx.font = `800 ${Math.round(17 * Math.min(ui, 1.7))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.strokeText(popup.text, popup.x, popup.y);
    ctx.fillStyle = popup.color;
    ctx.fillText(popup.text, popup.x, popup.y);
  }

  ctx.globalAlpha = 1;
  ctx.restore();
};
