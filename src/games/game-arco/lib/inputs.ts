export type Pad = 'left' | 'right' | 'up' | 'down';

export interface Held {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  fast: boolean;
}

export const noHeld = (): Held => ({ left: false, right: false, up: false, down: false, fast: false });
