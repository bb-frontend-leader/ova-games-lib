import { CAPACITY } from './lab';

import type { Dose, Outcome } from '../types/types';

/** El escenario: el matraz sobre la mesa, en unidades del dibujo. */
export const VIEW = { width: 360, top: -40, height: 300 };
/** Eje del matraz. */
export const AXIS = 160;
/** El contorno del matraz Erlenmeyer. */
export const FLASK_PATH = 'M136 36H184V92L242 214Q246 226 232 226H88Q74 226 78 214L136 92Z';
/** Alturas del cero y de la capacidad del matraz. */
const FLOOR = 222;
const CEILING = 70;

/** Altura del dibujo a la que llega un nivel de `ml` mL. */
export const yOf = (ml: number) => FLOOR - (Math.min(ml, CAPACITY) * (FLOOR - CEILING)) / CAPACITY;

export const INK = '#0d0620';
export const GLASS = '#d9d0ff';

export const DOSE_COLOR: Record<Dose, string> = { 5: '#22d3ee', 10: '#e879f9', 20: '#bef264' };

/** El color con que reacciona el líquido, según cómo salió. */
export const OUTCOME_COLOR: Record<Outcome, string> = { exact: '#fde047', short: '#94a3b8', over: '#fb923c' };

/** El relleno de un líquido (color) y su trama; los ids los define `LiquidDefs`. */
export const liquid = (uid: string, dose: Dose) => ({
  fill: `url(#${uid}-liq${dose})`,
  pattern: `url(#${uid}-pat${dose})`
});
