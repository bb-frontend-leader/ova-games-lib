import type { Input } from './physics';

export type Source = 'key' | 'ptr' | 'btn';
export type Inputs = Record<Source, Input>;

export const noInput = (): Input => ({ left: false, right: false, pull: false });
export const newInputs = (): Inputs => ({ key: noInput(), ptr: noInput(), btn: noInput() });
