export type Pad = 'left' | 'right';

export interface Held {
  left: boolean;
  right: boolean;
  fast: boolean;
}

export const noHeld = (): Held => ({ left: false, right: false, fast: false });
