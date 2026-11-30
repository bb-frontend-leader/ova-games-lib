/* Las medidas del dibujo: la plataforma, el cohete según sus piezas y dónde queda en cada momento del vuelo */
import { BASE, specOf } from './rocket';

import type { Destination, Part } from '../types/types';

export interface Point {
  x: number;
  y: number;
}

export interface Scene {
  width: number;
  /** Alto de la escena: también es lo que sube la cámara de un destino al siguiente. */
  height: number;
  /** Altura de la plataforma. */
  pad: number;
  /** Centro del cohete. */
  cx: number;
  /** Alto máximo del cohete. */
  room: number;
  body: number;
  tower: number;
  arm: number;
  /** La caja que cuelga de la grúa y el cajón donde caen las rechazadas. */
  crate: Point;
  bin: number;
  /** Centro de los destinos (a la izquierda: a la derecha va la regla de alturas) y radio de la Luna. */
  mark: number;
  moon: number;
  /** Tamaño del cohete cuando ya va lejos. */
  far: number;
}

export const SCENES: Record<'wide' | 'narrow', Scene> = {
  wide: {
    width: 600,
    height: 360,
    pad: 322,
    cx: 300,
    room: 236,
    body: 56,
    tower: 52,
    arm: 38,
    crate: { x: 168, y: 130 },
    bin: 150,
    mark: 150,
    moon: 62,
    far: 0.62
  },
  narrow: {
    width: 360,
    height: 400,
    pad: 360,
    cx: 160,
    room: 252,
    body: 52,
    tower: 18,
    arm: 52,
    crate: { x: 66, y: 156 },
    bin: 62,
    mark: 74,
    moon: 46,
    far: 0.58
  }
};

/** Altura (en la pantalla) a la que queda cada destino cuando la cámara llega a él. */
export const SKY = 110;

const NOSE = 50;
const NOZZLE = 15;
/** Unidades de dibujo por tonelada de tanque, salvo que el cohete no quepa. */
const TALL = 0.46;

export interface Segment {
  /** Posición de la pieza en la lista, o -1 para el tanque que viene montado. */
  part: number;
  fine: boolean;
  /** Borde de arriba y alto, con el origen en la base del cohete. */
  y: number;
  height: number;
}

export interface Nozzle {
  part: number;
  fine: boolean;
  x: number;
  y: number;
  width: number;
}

export interface Metrics {
  body: number;
  /** Alto de la zona de los motores: ahí empiezan los tanques. */
  skirt: number;
  segments: Segment[];
  nozzles: Nozzle[];
  /** Borde de arriba de los tanques (la base de la cápsula). */
  shoulder: number;
  /** Alto total. */
  height: number;
  booster: { x: number; height: number } | null;
}

export const metricsOf = (scene: Scene, parts: Part[], booster: boolean, total: number): Metrics => {
  const { body, room } = scene;
  const engines = [{ part: -1, fine: true }, ...parts.map((p, part) => ({ ...p, part }))].filter(
    (p) => p.part < 0 || parts[p.part].kind === 'engine'
  );
  const rows = engines.length <= 5 ? 1 : engines.length <= 12 ? 2 : 3;
  const perRow = Math.ceil(engines.length / rows);
  const width = Math.min(18, (body + 22) / perRow);
  const skirt = NOZZLE + (rows - 1) * 7 + 3;

  const nozzles = engines.map(({ part, fine }, i): Nozzle => {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, engines.length - row * perRow);

    return {
      part,
      fine,
      x: (i - row * perRow - (inRow - 1) / 2) * width,
      y: -NOZZLE - row * 7,
      width
    };
  });

  const tanks = [
    { part: -1, fine: true, capacity: BASE.capacity },
    ...parts.flatMap(({ kind, fine }, part) =>
      kind === 'tank' ? [{ part, fine, capacity: specOf(kind, fine, total).capacity }] : []
    )
  ];
  const capacity = tanks.reduce((sum, tank) => sum + tank.capacity, 0);
  const unit = Math.min(TALL, (room - NOSE - skirt) / capacity);
  let top = -skirt;
  const segments = tanks.map(({ part, fine, capacity: holds }): Segment => {
    const height = holds * unit;
    top -= height;

    return { part, fine, y: top, height };
  });
  const stack = -skirt - top;

  return {
    body,
    skirt,
    segments,
    nozzles,
    shoulder: top,
    height: skirt + stack + NOSE,
    booster: booster ? { x: body / 2 + 12, height: Math.min(112, stack * 0.75 + 26) } : null
  };
};

/** Cómo se ve el vuelo en un instante. */
export interface Pose {
  /** Cuánto subió la cámara, en destinos. */
  camera: number;
  /** Base del cohete en la pantalla y su tamaño. */
  y: number;
  scale: number;
  /** Cuánto se alejaron los propulsores laterales (de 0 a 1). */
  apart: number;
  /** Largo de la llama (de 0 a 1). */
  flame: number;
  /** Temblor lateral y humo en la plataforma. */
  shake: number;
  smoke: number;
}

export const restPose = (scene: Scene): Pose => ({
  camera: 0,
  y: scene.pad,
  scale: 1,
  apart: 0,
  flame: 0,
  shake: 0,
  smoke: 0
});

/** Dónde queda el cohete al llegar. Si apenas se levantó, vuelve a la plataforma. */
export const arrivedPose = (scene: Scene, { height }: Metrics, destination: Destination): Pose =>
  destination
    ? {
        camera: destination,
        y: scene.height * 0.6 + (scene.far * height) / 2,
        scale: scene.far,
        apart: 1,
        flame: 0.55,
        shake: 0,
        smoke: 0
      }
    : restPose(scene);
