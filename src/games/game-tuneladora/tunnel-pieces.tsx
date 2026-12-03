// Las figuras del dibujo. Todas se centran en (0, 0)
import type { Ground } from './types/types';

import css from './game-tuneladora.module.css';

const Rock = () => (
  <g>
    <path className={css['rock-body']} d="M-29 17L-25-4L-11-18L7-15L13-5L27-2L30 17Z" />
    <path className={css['rock-light']} d="M-25-4L-11-18L7-15L-6-6Z" />
    <path className={css['rock-dark']} d="M13-5L27-2L30 17L8 17Z" />
    <path className={css['rock-crack']} d="M-6-6L-10 5L1 9L-2 17M13-5L1 9" />
  </g>
);

const Water = () => (
  <g>
    <path
      className={css['water-body']}
      d="M-29 2C-30-12-14-18-4-13C6-22 26-17 27-5C36 3 28 18 14 16C4 22-12 21-17 16C-27 17-30 10-29 2Z"
    />
    <path className={css['water-wave']} d="M-18-3q6-6 12 0t12 0t12 0M-12 8q6-6 12 0t12 0" />
  </g>
);

const Sample = () => (
  <g>
    <circle className={css['sample-glow']} r="21" />
    <path className={css['sample-body']} d="M-9-14H9L18-3L0 17L-18-3Z" />
    <path className={css['sample-edge']} d="M-18-3H18M-7-3L0 17L7-3L3-14M-3-14L-7-3" />
    <path className={css['sample-glint']} d="M17-17v10M12-12h10" />
  </g>
);

/** Lo que hay en un punto de la montaña (la tierra no se dibuja). */
export const Find = ({ ground }: { ground: Ground }) =>
  ground === 'rock' ? <Rock /> : ground === 'water' ? <Water /> : ground === 'sample' ? <Sample /> : null;

/** La tuneladora de perfil, con la rueda de corte hacia la derecha. */
export const Machine = () => (
  <g>
    <path className={css['machine-tail']} d="M-38-13H-26V13H-38Z" />
    <path className={css['machine-body']} d="M-28-19H12V19H-28C-31 19-33 17-33 14V-14C-33-17-31-19-28-19Z" />
    <path className={css['machine-stripes']} d="M-20-19l-10 14M-6-19l-26 36M6-19l-26 38M12-8L-7 19" />
    <path className={css['machine-body-edge']} d="M-28-19H12V19H-28C-31 19-33 17-33 14V-14C-33-17-31-19-28-19Z" />
    <rect className={css['machine-cab']} x="-22" y="-11" width="22" height="13" rx="3" />
    <path className={css['machine-collar']} d="M10-22H18V22H10Z" />
    <g>
      <ellipse className={css['cutter-disc']} cx="23" rx="9" ry="24" />
      <g className={css['cutter-teeth']}>
        <path d="M27-19l10 3-8 5zM31-6l10 4-10 4zM29 8l9 5-11 3z" />
      </g>
    </g>
  </g>
);

/** La boca del túnel: un arco de concreto. */
export const Portal = ({ lit }: { lit?: boolean }) => (
  <g className={css.portal} data-lit={lit || undefined}>
    <path className={css['portal-arch']} d="M-24 27V-8a24 24 0 0 1 48 0V27Z" />
    <path className={css['portal-hole']} d="M-15 27V-7a15 15 0 0 1 30 0V27Z" />
  </g>
);

const COLORS = ['#e2483d', '#2f9be0', '#35b779'];

/** Un vehículo que cruza el túnel, con las luces encendidas. */
export const Vehicle = ({ kind }: { kind: number }) => (
  <g>
    <path className={css.beam} d="M20 2L62-9V17Z" />
    <path
      fill={COLORS[kind % COLORS.length]}
      d={kind % 3 === 0 ? 'M-22-14H18l4 8V9H-22Z' : 'M-18 9V0l6-2 6-9H8l8 9 6 2V9Z'}
    />
    <path
      className={css['vehicle-glass']}
      d={kind % 3 === 0 ? 'M-18-10h8v8h-8zM-6-10H2v8h-8zM6-10h10l3 8H6z' : 'M-9-2l5-7H1v7zM4-9h3l6 7H4z'}
    />
    <circle className={css.wheel} cx="-11" cy="10" r="5" />
    <circle className={css.wheel} cx="11" cy="10" r="5" />
  </g>
);
