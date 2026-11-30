/** La geometría: dónde va cada eje, la forma de los dientes y cómo encajan al girar. */

/** Dientes por centímetro de radio: así todos los dientes miden lo mismo y cualquier pareja puede encajar. */
export const TEETH_PER_CM = 5;
/** Cuánto sobresalen y se hunden los dientes respecto del radio (en cm). */
export const TIP_CM = 0.28;
export const ROOT_CM = 0.34;
/** Lo que gira el motor al encender la máquina (radianes). */
export const RUN_ANGLE = Math.PI * 4;
/** Separación mínima (cm) entre dos engranajes que no deben tocarse. */
const CLEARANCE_CM = 0.9;

export interface Point {
  x: number;
  y: number;
}

export interface Scene {
  width: number;
  height: number;
  /** Donde se arma la cadena. */
  area: { x: number; y: number; width: number; height: number };
  /** El recuadro de la máquina, su polea y el centro del dibujo. */
  panel: { x: number; y: number; width: number; height: number };
  pulley: Point;
  art: Point & { scale: number };
  /** El letrero con el nombre de la máquina. */
  label: Point & { width: number };
  /** Píxeles por centímetro, como mucho. */
  maxUnit: number;
  /** Inclinaciones (grados) que se prueban para la cadena. */
  angles: number[];
  /** En angosto la cadena sube. */
  vertical: boolean;
  text: number;
}

export const SCENES: Record<'wide' | 'narrow', Scene> = {
  wide: {
    width: 600,
    height: 340,
    area: { x: 12, y: 16, width: 428, height: 308 },
    panel: { x: 454, y: 46, width: 136, height: 248 },
    pulley: { x: 482, y: 258 },
    art: { x: 522, y: 164, scale: 1 },
    label: { x: 458, y: 54, width: 128 },
    maxUnit: 26,
    angles: [26, 34, 42, 50, 56],
    vertical: false,
    text: 14
  },
  narrow: {
    width: 360,
    height: 450,
    area: { x: 10, y: 146, width: 340, height: 282 },
    panel: { x: 40, y: 8, width: 280, height: 128 },
    pulley: { x: 76, y: 106 },
    art: { x: 240, y: 74, scale: 0.9 },
    label: { x: 46, y: 22, width: 128 },
    maxUnit: 23,
    angles: [36, 44, 52, 58, 64],
    vertical: true,
    text: 17
  }
};

export interface ChainGear extends Point {
  cm: number;
  /** Giro en reposo (radianes), para que sus dientes entren en los del anterior. */
  phase: number;
}

export interface Chain {
  /** Píxeles por centímetro. */
  unit: number;
  gears: ChainGear[];
}

export const teethOf = (cm: number) => cm * TEETH_PER_CM;

const wrap = (value: number) => value - Math.floor(value);

/** Los ejes en centímetros, con la cadena en zigzag a lo largo (x) y hacia los lados (y). */
const zigzag = (radii: number[], degrees: number, side: 1 | -1) => {
  const angle = (degrees * Math.PI) / 180;
  const points: Point[] = [{ x: 0, y: 0 }];

  for (let i = 1; i < radii.length; i++) {
    const distance = radii[i - 1] + radii[i];
    const sign = i % 2 ? side : -side;
    const from = points[i - 1];

    points.push({ x: from.x + distance * Math.cos(angle), y: from.y + distance * Math.sin(angle) * sign });
  }

  return points;
};

/** Ningún engranaje toca a otro que no sea su vecino. */
const isClear = (points: Point[], radii: number[]) =>
  points.every((a, i) =>
    points.every((b, j) => j < i + 2 || Math.hypot(a.x - b.x, a.y - b.y) >= radii[i] + radii[j] + CLEARANCE_CM)
  );

/** Lo que hace falta saber de una escena para acomodar la cadena. */
export type Frame = Pick<Scene, 'area' | 'maxUnit' | 'angles' | 'vertical'>;

/** La de la portada. */
export const COVER = {
  width: 360,
  height: 200,
  area: { x: 12, y: 12, width: 336, height: 176 },
  maxUnit: 24,
  angles: [26, 34, 42],
  vertical: false
};

/** Coloca la cadena en la escena, con la inclinación que permita verla más grande. */
export const chainOf = (scene: Frame, radii: number[]): Chain => {
  const { area, vertical } = scene;
  const options = scene.angles.flatMap((degrees) =>
    ([1, -1] as const).map((side) => {
      // En angosto «a lo largo» es hacia arriba
      const points = zigzag(radii, degrees, side).map(({ x, y }) => (vertical ? { x: y, y: -x } : { x, y }));
      const edge = (pickOf: (...values: number[]) => number, axis: 'x' | 'y', sign: 1 | -1) =>
        pickOf(...points.map((point, i) => point[axis] + sign * (radii[i] + TIP_CM)));
      const box = {
        left: edge(Math.min, 'x', -1),
        right: edge(Math.max, 'x', 1),
        top: edge(Math.min, 'y', -1),
        bottom: edge(Math.max, 'y', 1)
      };
      const unit = Math.min(scene.maxUnit, area.width / (box.right - box.left), area.height / (box.bottom - box.top));

      return { points, box, unit, clear: isClear(points, radii) };
    })
  );
  const best = options.reduce((chosen, next) => {
    if (next.clear !== chosen.clear) return next.clear ? next : chosen;

    return next.unit > chosen.unit + 0.01 ? next : chosen;
  });
  const { points, box, unit } = best;
  const spare = {
    x: area.width - (box.right - box.left) * unit,
    y: area.height - (box.bottom - box.top) * unit
  };
  // En ancho la cadena termina junto a la máquina; en angosto, también arriba
  const origin = {
    x: area.x + spare.x * (vertical ? 0.5 : 0.9) - box.left * unit,
    y: area.y + spare.y * (vertical ? 0.25 : 0.5) - box.top * unit
  };

  const gears: ChainGear[] = [];

  points.forEach((point, i) => {
    const at = { x: origin.x + point.x * unit, y: origin.y + point.y * unit };
    let phase = 0;

    if (i > 0) {
      // Donde el anterior tiene un diente, este tiene un hueco
      const prev = gears[i - 1];
      const toward = Math.atan2(at.y - prev.y, at.x - prev.x);
      const pitch = (Math.PI * 2) / teethOf(radii[i]);
      const used = wrap((toward - prev.phase) / ((Math.PI * 2) / teethOf(prev.cm)));

      phase = toward + Math.PI - wrap(0.5 - used) * pitch;
    }

    gears.push({ ...at, cm: radii[i], phase });
  });

  return { unit, gears };
};

/** El giro (grados) de un engranaje cuando el motor lleva recorrido `angle` radianes. */
export const rotationOf = (gear: ChainGear, motorCm: number, spin: 1 | -1, angle: number) =>
  ((gear.phase + (spin * angle * motorCm) / gear.cm) * 180) / Math.PI;

const round = (value: number) => Math.round(value * 100) / 100;

/** El contorno dentado, centrado en (0, 0). */
export const gearPath = (cm: number, unit: number) => {
  const teeth = teethOf(cm);
  const pitch = (Math.PI * 2) / teeth;
  const tip = (cm + TIP_CM) * unit;
  const root = (cm - ROOT_CM) * unit;
  const at = (radius: number, angle: number) => `${round(radius * Math.cos(angle))} ${round(radius * Math.sin(angle))}`;
  const parts = Array.from({ length: teeth }, (_, i) => {
    const center = i * pitch;

    return [
      `${i ? 'L' : 'M'}${at(root, center - pitch * 0.3)}`,
      `L${at(tip, center - pitch * 0.14)}`,
      `L${at(tip, center + pitch * 0.14)}`,
      `L${at(root, center + pitch * 0.3)}`,
      `A${round(root)} ${round(root)} 0 0 1 ${at(root, center + pitch * 0.7)}`
    ].join('');
  });

  return `${parts.join('')}Z`;
};

/** Los dos tramos rectos de la correa entre dos poleas. */
export const beltPath = (from: Point, fromRadius: number, to: Point, toRadius: number) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.max(Math.hypot(dx, dy), Math.abs(toRadius - fromRadius) + 1);
  const base = Math.atan2(dy, dx);
  const open = Math.acos((fromRadius - toRadius) / distance);

  return [1, -1]
    .map((side) => {
      const angle = base + side * open;
      const point = (center: Point, radius: number) =>
        `${round(center.x + radius * Math.cos(angle))} ${round(center.y + radius * Math.sin(angle))}`;

      return `M${point(from, fromRadius)}L${point(to, toRadius)}`;
    })
    .join('');
};
