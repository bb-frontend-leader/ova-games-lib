/** Medidas del escenario (unidades del viewBox). El caballo apoya en `GROUND`. */
export const HEIGHT = 400;
export const GROUND = 366;
/** Travesaño del que cuelgan las argollas. */
export const BEAM = 58;

/** Punta de la lanza y mano del jinete, respecto a los cascos del caballo (a escala 1). */
export const TIP = { x: 112, y: -212 };
export const HAND = { x: 20, y: -140 };
/** Giro de la lanza (grados): apuntando, descansada, caída tras fallar y en alto al celebrar. */
export const LANCE = { aim: 0, rest: 26, down: 52, up: -22 };

export const STAGES = {
  wide: { width: 880, scale: 1, start: 112, rings: [430, 800], radius: 15, creep: 40 },
  narrow: { width: 420, scale: 0.74, start: 68, rings: [226, 386], radius: 13, creep: 14 }
};

export type Stage = (typeof STAGES)['wide'];

/** Dónde cuelga cada argolla. */
export const ringsX = (count: number, { rings: [from, to] }: Stage) =>
  Array.from({ length: count }, (_, i) => (count === 1 ? to : from + ((to - from) * i) / (count - 1)));

/** Altura de las argollas: la de la punta de la lanza. */
export const ringY = (stage: Stage) => GROUND + TIP.y * stage.scale;

/** Dónde queda el caballo cuando la lanza está en la argolla `x`. */
export const targetX = (x: number, stage: Stage) => x - TIP.x * stage.scale;

/** Transformaciones en el formato que se anima. */
export const horseAt = (x: number, stage: Stage) => `translate(${x} ${GROUND}) scale(${stage.scale})`;
export const lanceAt = (angle: number) => `rotate(${angle} ${HAND.x} ${HAND.y})`;
export const hop = (y: number) => `translate(0 ${y})`;
/** Corcoveo sobre las patas traseras. */
export const rear = (angle: number) => `rotate(${angle} -56 0)`;
export const swing = (angle: number, x: number) => `rotate(${angle} ${x} ${BEAM})`;
