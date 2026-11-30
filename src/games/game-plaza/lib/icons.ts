/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
export interface IconShape {
  d: string;
  /** `fill`: relleno con el color del texto; `stroke`: solo trazo. */
  mode: 'fill' | 'stroke';
}

export const ICONS = {
  star: [{ d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z', mode: 'fill' }],
  flame: [
    { d: 'M12 2c1 4 7 6.500 7 12.500A7 7 0 0 1 5 15c0-3 1.500-5 3-6 0 2 1 3 2 3.500C10 9 10 5 12 2Z', mode: 'fill' }
  ],
  gift: [
    { d: 'M4 11h16v10H4ZM3 7h18v4H3ZM12 7v14', mode: 'stroke' },
    { d: 'M12 7C9 7 7 6 7 4.500S9.500 2 12 7c2.500-5 5-4 5-2.500S15 7 12 7Z', mode: 'stroke' }
  ],
  basket: [{ d: 'M3 10h18l-2 10H5ZM8 10l3-6M16 10l-3-6M9 14v3M15 14v3M12 14v3', mode: 'stroke' }],
  check: [{ d: 'm4.500 12.500 5 5L19.500 7', mode: 'stroke' }],
  cross: [{ d: 'M6 6l12 12M18 6 6 18', mode: 'stroke' }],
  arrow: [{ d: 'M5 12h14M13 6l6 6-6 6', mode: 'stroke' }],
  bulb: [
    { d: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11c.5.4.5 1 .5 2h6c0-1 0-1.600.5-2A6 6 0 0 0 12 3Z', mode: 'stroke' }
  ]
} satisfies Record<string, IconShape[]>;

export type IconName = keyof typeof ICONS;
