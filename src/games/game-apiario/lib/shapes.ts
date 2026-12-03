/** Los puntos de un hexágono con la punta hacia arriba y radio `r`, centrado en 0. */
export const hexPoints = (r: number) =>
  Array.from({ length: 6 }, (_, k) => {
    const angle = (Math.PI / 180) * (60 * k - 90);

    return `${(r * Math.cos(angle)).toFixed(2)},${(r * Math.sin(angle)).toFixed(2)}`;
  }).join(' ');

export const INK = '#14110a';
export const HONEY = '#ffc933';
