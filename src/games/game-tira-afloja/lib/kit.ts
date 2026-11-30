/** Los equipos: camisetas y la inclinación con la que jalan. */
export interface Kit {
  shirt: string;
  cap: string;
}

export const OWN_KIT: Kit = { shirt: '#ffc928', cap: '#1f4e9e' };

/** Inclinación (grados) con la que se jala en reposo. */
export const LEAN = -16;

/** Valor del atributo que inclina a quien jala alrededor de sus pies. */
export const lean = (degrees: number) => ({ transform: `rotate(${degrees})` });
