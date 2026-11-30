import type { PartId } from '../types/types';

type Point = [number, number];

/** Dónde apoya la brocha en cada pieza y hasta dónde llega la pintura desde ahí (unidades de la escena). */
export const BRUSH: Record<PartId, { at: Point; reach: number }> = {
  sun: { at: [222, 72], reach: 210 },
  crest: { at: [300, 40], reach: 90 },
  beak: { at: [300, 122], reach: 60 },
  body: { at: [262, 172], reach: 135 },
  chest: { at: [300, 196], reach: 64 },
  wingL: { at: [172, 140], reach: 120 },
  wingR: { at: [428, 140], reach: 120 },
  tail: { at: [252, 258], reach: 140 },
  flags: { at: [86, 166], reach: 450 },
  flowers: { at: [196, 252], reach: 290 },
  skirt: { at: [230, 288], reach: 300 },
  wheels: { at: [170, 320], reach: 290 }
};

/** Donde brilla la escarcha de cada pieza. */
export const SPARKLES: Record<PartId, Point[]> = {
  sun: [
    [300, 32],
    [214, 74],
    [388, 70],
    [198, 188],
    [402, 188]
  ],
  crest: [
    [262, 38],
    [297, 24],
    [340, 28]
  ],
  beak: [
    [296, 108],
    [308, 130]
  ],
  body: [
    [272, 74],
    [334, 150],
    [262, 190],
    [338, 208]
  ],
  chest: [
    [290, 172],
    [313, 190],
    [296, 214]
  ],
  wingL: [
    [150, 104],
    [190, 126],
    [176, 164],
    [226, 182],
    [238, 140]
  ],
  wingR: [
    [450, 104],
    [410, 126],
    [424, 164],
    [374, 182],
    [362, 140]
  ],
  tail: [
    [246, 262],
    [300, 266],
    [354, 262]
  ],
  flags: [
    [82, 164],
    [88, 195],
    [518, 164],
    [512, 195]
  ],
  flowers: [
    [136, 252],
    [196, 254],
    [404, 254],
    [464, 252]
  ],
  skirt: [
    [136, 286],
    [220, 292],
    [300, 282],
    [380, 292],
    [464, 286]
  ],
  wheels: [
    [162, 308],
    [182, 330],
    [438, 308],
    [418, 330]
  ]
};

/** El pintor se para a un lado de la pieza, sin salirse de la escena. */
export const painterX = (part: PartId) => {
  const [x] = BRUSH[part].at;

  return Math.max(66, Math.min(534, x < 300 ? x - 52 : x + 52));
};

/** Donde espera el pintor. */
export const REST_X = 70;
