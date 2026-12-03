import type { Ball, Bumper, Flipper, Seg, World, Zone } from './physics';
import { H, tipOf, W } from './physics';
import { TARGET_COLORS } from './pin';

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

export interface Fx {
  particles: Particle[];
  popups: Popup[];
  trails: Map<number, { x: number; y: number }[]>;
  /** Sacudida de la mesa (0 a 1). */
  shake: number;
}

export const newFx = (): Fx => ({ particles: [], popups: [], trails: new Map(), shake: 0 });

export const sparks = (fx: Fx, x: number, y: number, colors: string[], count: number, power = 1) => {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = (60 + Math.random() * 200) * power;

    fx.particles.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 40,
      life: 0,
      max: 0.4 + Math.random() * 0.5,
      color: colors[i % colors.length],
      size: 2 + Math.random() * 3,
      round: i % 3 === 0
    });
  }
};

export const updateFx = (fx: Fx, dt: number) => {
  fx.particles = fx.particles.filter((p) => {
    p.life += dt;
    p.vy += 500 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    return p.life < p.max;
  });
  fx.popups = fx.popups.filter((p) => {
    p.life += dt;
    p.y -= 30 * dt;

    return p.life < 1;
  });
  fx.shake = Math.max(0, fx.shake - dt * 3.5);
};

const STARS = Array.from({ length: 40 }, (_, i) => ({
  x: (i * 97) % W,
  y: (i * 211) % (H - 70),
  r: 0.8 + ((i * 7) % 5) * 0.3
}));

const SLINGS = [
  [
    [48, 405],
    [98, 462],
    [48, 462]
  ],
  [
    [314, 405],
    [264, 462],
    [314, 462]
  ]
];

const CHROME = '#dfe6f2';
const INK = '#0b1636';

export interface DrawOptions {
  letters: string[];
  /** Con movimiento: destellos, estela, sacudida y chispas. */
  motion: boolean;
  time: number;
  charge: number;
  /** Se está esperando el lanzamiento: se resalta el émbolo. */
  waiting: boolean;
  /** Lo que alcanza la bola con cada fuerza del émbolo. */
  zones: Zone[];
}

const roundPath = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
};

const drawBackground = (ctx: CanvasRenderingContext2D, time: number, motion: boolean) => {
  const g = ctx.createLinearGradient(0, 0, 0, H);

  g.addColorStop(0, '#13235c');
  g.addColorStop(1, '#070d26');
  ctx.fillStyle = g;
  ctx.fillRect(-20, -20, W + 40, H + 40);

  ctx.save();
  ctx.translate(200, 330);
  ctx.rotate(motion ? time * 0.02 : 0);
  ctx.fillStyle = 'rgba(255,255,255,0.028)';

  for (let i = 0; i < 18; i++) {
    ctx.rotate((Math.PI * 2) / 18);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(520, -60);
    ctx.lineTo(520, 60);
    ctx.closePath();

    if (i % 2) ctx.fill();
  }

  ctx.restore();

  for (const s of STARS) {
    ctx.fillStyle = `rgba(255,255,255,${0.25 + s.r * 0.15})`;
    roundPath(ctx, s.x, s.y, s.r);
    ctx.fill();
  }

  // Un aro de luz bajo los topes
  const glow = ctx.createRadialGradient(181, 290, 10, 181, 290, 190);

  glow.addColorStop(0, 'rgba(255,79,154,0.22)');
  glow.addColorStop(1, 'rgba(255,79,154,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 100, W, 360);
};

const drawSegs = (ctx: CanvasRenderingContext2D, segs: Seg[]) => {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const s of segs) {
    if (s.role === 'sling') continue;

    ctx.beginPath();
    ctx.moveTo(s.ax, s.ay);
    ctx.lineTo(s.bx, s.by);

    if (s.gate) {
      ctx.strokeStyle = '#ff4f9a';
      ctx.lineWidth = 3;
    } else if (s.role === 'rail') {
      ctx.strokeStyle = CHROME;
      ctx.lineWidth = 7;
    } else {
      ctx.strokeStyle = '#9fb0e6';
      ctx.lineWidth = 5;
    }

    ctx.stroke();
  }
};

const drawSlings = (ctx: CanvasRenderingContext2D, segs: Seg[], motion: boolean) => {
  const flashes = segs.filter((s) => s.role === 'sling');

  SLINGS.forEach((points, i) => {
    const flash = motion ? (flashes[i]?.flash ?? 0) : 0;

    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    ctx.lineTo(points[1][0], points[1][1]);
    ctx.lineTo(points[2][0], points[2][1]);
    ctx.closePath();
    ctx.fillStyle = flash > 0 ? `rgba(255,255,255,${0.35 + flash * 0.5})` : 'rgba(255,79,154,0.38)';
    ctx.fill();
    ctx.strokeStyle = '#ff4f9a';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.stroke();
  });
};

const drawBumper = (ctx: CanvasRenderingContext2D, b: Bumper, opts: DrawOptions) => {
  const flash = opts.motion ? b.flash : 0;

  if (b.kind === 'post') {
    roundPath(ctx, b.x, b.y, b.r);
    ctx.fillStyle = CHROME;
    ctx.fill();
    ctx.strokeStyle = '#6b7aa8';
    ctx.lineWidth = 2;
    ctx.stroke();

    return;
  }

  if (b.kind === 'pop') {
    const r = b.r * (1 + flash * 0.14);

    roundPath(ctx, b.x, b.y, r + 5);
    ctx.fillStyle = flash > 0 ? '#ffffff' : '#ff7ab8';
    ctx.fill();
    roundPath(ctx, b.x, b.y, r);
    ctx.fillStyle = '#2a1b5c';
    ctx.fill();
    roundPath(ctx, b.x, b.y, r * 0.55);
    ctx.fillStyle = flash > 0 ? '#fff3a8' : '#ff4f9a';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    return;
  }

  const color = TARGET_COLORS[b.index % TARGET_COLORS.length];
  const letter = opts.letters[b.index] ?? '';

  if (b.state === 'out') {
    roundPath(ctx, b.x, b.y, b.r);
    ctx.fillStyle = '#262e52';
    ctx.fill();
    ctx.strokeStyle = '#6671a3';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = '#9aa6d6';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x - 9, b.y - 9);
    ctx.lineTo(b.x + 9, b.y + 9);
    ctx.moveTo(b.x + 9, b.y - 9);
    ctx.lineTo(b.x - 9, b.y + 9);
    ctx.stroke();

    return;
  }

  const r = b.r * (1 + flash * 0.18);

  if (opts.motion || b.state === 'won') {
    roundPath(ctx, b.x, b.y, r + 9);
    ctx.fillStyle = `${color}${b.state === 'won' ? '88' : '33'}`;
    ctx.fill();
  }

  roundPath(ctx, b.x, b.y, r + 3);
  ctx.fillStyle = INK;
  ctx.fill();
  roundPath(ctx, b.x, b.y, r);
  ctx.fillStyle = flash > 0.4 || b.state === 'won' ? '#ffffff' : color;
  ctx.fill();
  ctx.strokeStyle = b.state === 'won' ? '#fff3a8' : INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = '800 23px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, b.x, b.y + 1);

  if (b.state === 'won') {
    // La insignia de acierto
    roundPath(ctx, b.x + 15, b.y - 15, 9);
    ctx.fillStyle = '#0e8a4f';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x + 10.5, b.y - 15);
    ctx.lineTo(b.x + 14, b.y - 11.5);
    ctx.lineTo(b.x + 20, b.y - 18.5);
    ctx.stroke();
  }
};

const drawFlipper = (ctx: CanvasRenderingContext2D, f: Flipper) => {
  const t = tipOf(f);

  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(f.px, f.py);
  ctx.lineTo(t.x, t.y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 19;
  ctx.stroke();
  ctx.strokeStyle = f.pressed ? '#fff3a8' : '#ffd23f';
  ctx.lineWidth = 13;
  ctx.stroke();
  roundPath(ctx, f.px, f.py, 4);
  ctx.fillStyle = INK;
  ctx.fill();
};

const drawBall = (ctx: CanvasRenderingContext2D, b: Ball, trail: { x: number; y: number }[], motion: boolean) => {
  if (motion) {
    trail.forEach((p, i) => {
      ctx.fillStyle = `rgba(130,210,255,${(i / trail.length) * 0.35})`;
      roundPath(ctx, p.x, p.y, 7 * (i / trail.length) + 1);
      ctx.fill();
    });
  }

  const g = ctx.createRadialGradient(b.x - 3, b.y - 3, 1, b.x, b.y, 9);

  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.5, b.extra ? '#ffe27a' : '#b8c7f0');
  g.addColorStop(1, b.extra ? '#b8860b' : '#4a5886');
  ctx.save();

  if (motion) {
    ctx.shadowColor = b.extra ? 'rgba(255,210,63,0.95)' : 'rgba(120,200,255,0.9)';
    ctx.shadowBlur = 12;
  }

  roundPath(ctx, b.x, b.y, 8);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  roundPath(ctx, b.x, b.y, 8);
  ctx.stroke();
};

const GAUGE = { x: 357, w: 28, top: 270, bottom: 536 };

/** El medidor del émbolo: franjas de color por respuesta según la fuerza, y una marca que sube al mantener. */
const drawGauge = (ctx: CanvasRenderingContext2D, w: World, opts: DrawOptions) => {
  const waiting = w.balls.some((b) => b.x > 352 && b.y > 480 && Math.abs(b.vy) < 60);

  if (!waiting && w.charge <= 0) return;

  const { x, w: width, top, bottom } = GAUGE;
  const yOf = (power: number) => bottom - power * (bottom - top);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x - 2, top - 2, width + 4, bottom - top + 4, 7);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.clip();

  for (const zone of opts.zones) {
    const y1 = yOf(zone.to);
    const y2 = yOf(zone.from);

    if (zone.index >= 0) {
      ctx.fillStyle = TARGET_COLORS[zone.index % TARGET_COLORS.length];
      ctx.fillRect(x, y1, width, y2 - y1 - 1);

      if (y2 - y1 >= 15) {
        ctx.fillStyle = INK;
        ctx.font = '800 15px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(opts.letters[zone.index] ?? '', x + width / 2, (y1 + y2) / 2);
      }
    } else {
      ctx.fillStyle = '#2b3566';
      ctx.fillRect(x, y1, width, y2 - y1 - 1);
    }
  }

  ctx.restore();

  if (w.charge > 0) {
    const y = yOf(w.charge);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 3, y - 2, width + 6, 4);
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 7);
    ctx.lineTo(x + 5, y);
    ctx.lineTo(x - 4, y + 7);
    ctx.closePath();
    ctx.fillStyle = '#ffd23f';
    ctx.fill();
  }

  ctx.strokeStyle = opts.waiting ? '#ffd23f' : '#6671a3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - 2, top - 2, width + 4, bottom - top + 4, 7);
  ctx.stroke();
};

/** Pinta la mesa entera. El lienzo ya viene escalado a las unidades del tablero (400 × 600). */
export const drawTable = (ctx: CanvasRenderingContext2D, w: World, fx: Fx, opts: DrawOptions) => {
  ctx.save();

  if (opts.motion && fx.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 7 * fx.shake, (Math.random() - 0.5) * 7 * fx.shake);
  }

  drawBackground(ctx, opts.time, opts.motion);
  drawSegs(ctx, w.segs);
  drawSlings(ctx, w.segs, opts.motion);

  for (const b of w.bumpers) {
    ctx.globalAlpha = b.ghost ? 0.35 : 1;
    drawBumper(ctx, b, opts);
  }

  ctx.globalAlpha = 1;

  for (const f of w.flippers) drawFlipper(ctx, f);

  drawGauge(ctx, w, opts);

  for (const b of w.balls) drawBall(ctx, b, fx.trails.get(b.id) ?? [], opts.motion);

  if (opts.motion) {
    for (const p of fx.particles) {
      ctx.globalAlpha = 1 - p.life / p.max;
      ctx.fillStyle = p.color;

      if (p.round) {
        roundPath(ctx, p.x, p.y, p.size);
        ctx.fill();
      } else {
        ctx.fillRect(p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
      }
    }

    ctx.globalAlpha = 1;
  }

  for (const p of fx.popups) {
    ctx.globalAlpha = 1 - p.life;
    ctx.fillStyle = p.color;
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.text, p.x, p.y);
  }

  ctx.globalAlpha = 1;
  ctx.restore();
};
