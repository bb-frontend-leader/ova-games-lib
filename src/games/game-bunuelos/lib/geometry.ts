/* Dónde va cada cosa en la cocina (coordenadas del dibujo) */

/** La paila: centro y tamaño. */
export const PAN = { x: 330, y: 262, rx: 180, ry: 104 };

/** El rectángulo de la paila que se reparten los cuatro buñuelos (dos filas de dos). */
const BOX = { x: 188, y: 166, width: 284, height: 192 };

/** En angosto se recortan los lados y la abuela se corre hacia el centro. */
export const SCENES = {
  wide: {
    view: { x: 0, y: 0, width: 600, height: 400 },
    cook: 'translate(96 200)',
    bowl: 'translate(118 372)',
    tray: 'translate(530 374)',
    shelf: false
  },
  narrow: {
    view: { x: 124, y: -20, width: 412, height: 420 },
    cook: 'translate(202 176) scale(0.85)',
    bowl: 'translate(180 380) scale(0.7)',
    tray: 'translate(486 196) scale(0.7)',
    shelf: true
  }
};

export type Scene = (typeof SCENES)[keyof typeof SCENES];

export const viewBox = ({ view }: Scene) => `${view.x} ${view.y} ${view.width} ${view.height}`;

const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(3)}%`;

/** El sitio de los botones sobre el dibujo, en porcentajes de la escena. */
export const boxStyle = ({ view }: Scene) => ({
  left: percent(BOX.x - view.x, view.width),
  top: percent(BOX.y - view.y, view.height),
  width: percent(BOX.width, view.width),
  height: percent(BOX.height, view.height)
});
