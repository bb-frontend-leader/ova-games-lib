/* Dónde va cada cosa en la selva (coordenadas del dibujo, de 600 x 400) */

type Point = { x: number; y: number };

/** En angosto se recortan los lados y los escondites quedan en dos filas de dos, más grandes. */
export const SCENES = {
  wide: {
    view: { x: 0, y: 0, width: 600, height: 400 },
    spots: [
      { x: 150, y: 138 },
      { x: 430, y: 116 },
      { x: 202, y: 296 },
      { x: 452, y: 282 }
    ] as Point[],
    scale: 1.2,
    box: { width: 148, height: 138 }
  },
  narrow: {
    view: { x: 80, y: -10, width: 440, height: 420 },
    spots: [
      { x: 192, y: 112 },
      { x: 408, y: 98 },
      { x: 192, y: 300 },
      { x: 408, y: 290 }
    ] as Point[],
    scale: 1.38,
    box: { width: 176, height: 168 }
  }
};

export type Scene = (typeof SCENES)[keyof typeof SCENES];

export const viewBox = ({ view }: Scene) => `${view.x} ${view.y} ${view.width} ${view.height}`;

const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(3)}%`;

/** El sitio del botón de un escondite sobre el dibujo, en porcentajes de la escena. */
export const boxStyle = ({ view, box }: Scene, { x, y }: Point) => ({
  left: percent(x - box.width / 2 - view.x, view.width),
  top: percent(y - box.height / 2 - view.y, view.height),
  width: percent(box.width, view.width),
  height: percent(box.height, view.height)
});

/** El recuadro de lo que se asoma: la rama y las hojas caben alrededor del ave (de -50 a 50). */
export const SUBJECT = '-64 -60 128 122';
