/* Dónde va cada cosa en el plano (coordenadas del dibujo) */
import type { Slot, VehicleId } from '../types/types';

export type Point = { x: number; y: number };

/** En angosto el dibujo es casi cuadrado y la cercha queda alta, para que los huecos no se monten. */
export const SCENES = {
  wide: {
    width: 600,
    height: 340,
    /** Los dos apoyos y la altura de la calzada. */
    left: 70,
    right: 530,
    deck: 234,
    rise: 112,
    /** La grúa: dónde está el mástil, dónde cuelga la viga y a qué alturas van el brazo y la carga. */
    crane: { mast: 570, hook: 300, jib: 20, load: 66 },
    river: 292
  },
  narrow: {
    width: 360,
    height: 360,
    left: 38,
    right: 322,
    deck: 262,
    rise: 150,
    crane: { mast: 344, hook: 180, jib: 20, load: 62 },
    river: 316
  }
};

export type Scene = (typeof SCENES)[keyof typeof SCENES];

/** Los nudos: `b0…bn` en la calzada y `t0…t(n-1)` arriba, en la mitad de cada tramo. */
export const nodesOf = ({ left, right, deck, rise }: Scene, panels: number) => {
  const step = (right - left) / panels;
  const nodes: Record<string, Point> = {};

  for (let i = 0; i <= panels; i++) nodes[`b${i}`] = { x: left + i * step, y: deck };
  for (let i = 0; i < panels; i++) nodes[`t${i}`] = { x: left + (i + 0.5) * step, y: deck - rise };

  return nodes;
};

/** Los dos nudos que une la barra de un hueco. */
export const endsOf = ({ kind, panel }: Slot): [string, string] =>
  kind === 'rise'
    ? [`b${panel}`, `t${panel}`]
    : kind === 'fall'
      ? [`t${panel}`, `b${panel + 1}`]
      : [`t${panel}`, `t${panel + 1}`];

export const between = (a: Point, b: Point, part = 0.5): Point => ({
  x: a.x + (b.x - a.x) * part,
  y: a.y + (b.y - a.y) * part
});

/** Cuánto a lo largo de la barra va su marca: alternadas en altura para que no choquen. */
const MARK = { rise: 0.3, fall: 0.38, top: 0.5 };

export const markOf = (nodes: Record<string, Point>, slot: Slot) => {
  const [a, b] = endsOf(slot);

  return between(nodes[a], nodes[b], MARK[slot.kind]);
};

const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(3)}%`;

/** El sitio de un elemento sobre el dibujo, en porcentajes de la escena. */
export const placeStyle = ({ width, height }: Scene, { x, y }: Point) => ({
  left: percent(x, width),
  top: percent(y, height)
});

/** Media longitud de cada vehículo en el dibujo. */
export const HALF: Record<VehicleId, number> = { moto: 20, carro: 30, chiva: 40, volqueta: 43, mula: 63 };

/** Donde espera su turno (asomado a la entrada del puente) y hasta donde sale por la otra orilla. */
export const waitAt = ({ left }: Scene, id: VehicleId) => left - HALF[id] * 0.55;
export const exitAt = ({ width }: Scene, id: VehicleId) => width + HALF[id] + 8;

/** Cuánto baja el puente en `x` con un vehículo en `load`: nada en los apoyos y lo máximo con la carga al centro. */
export const sagAt = ({ left, right }: Scene, x: number, load: number, depth: number) => {
  const part = (value: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (value - left) / (right - left))));

  return depth * part(x) * part(load);
};
