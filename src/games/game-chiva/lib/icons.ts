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
  helper: [
    { d: 'M12 8a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7Z', mode: 'fill' },
    { d: 'M5 22v-6a7 7 0 0 1 14 0v6M12 12v5M9.500 14.500h5', mode: 'stroke' }
  ],
  check: [{ d: 'm4.500 12.500 5 5L19.500 7', mode: 'stroke' }],
  cross: [{ d: 'M6 6l12 12M18 6 6 18', mode: 'stroke' }],
  arrow: [{ d: 'M5 12h14M13 6l6 6-6 6', mode: 'stroke' }],
  down: [{ d: 'M12 5v14M6 13l6 6 6-6', mode: 'stroke' }],
  pin: [
    { d: 'M12 22s7-7 7-12.500a7 7 0 0 0-14 0C5 15 12 22 12 22Z', mode: 'stroke' },
    { d: 'M12 7a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5Z', mode: 'fill' }
  ],
  bus: [
    { d: 'M3 17V7a2 2 0 0 1 2-2h12l4 6v6h-2M9 17h6M3 17h2M3 11h18M9 5v6M15 5v6', mode: 'stroke' },
    { d: 'M7 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM17 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z', mode: 'fill' }
  ]
} satisfies Record<string, IconShape[]>;

export type IconName = keyof typeof ICONS;
