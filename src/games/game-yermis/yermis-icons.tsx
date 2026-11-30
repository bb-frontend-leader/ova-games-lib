/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  question: { fill: false, d: 'M9 8.500a3 3 0 1 1 4.500 2.600c-1 .600-1.500 1.400-1.500 2.600v.300M12 18.500h.010' },
  run: { fill: false, d: 'm13 2-8 12h6l-1 8 9-13h-6Z' },
  cap: {
    fill: false,
    d: 'M3 11c0-2.500 4-4.500 9-4.500s9 2 9 4.500v3l-2 1-1.500-1-2 1.800L14 15l-2 2-2-2-2.500.800-2-1.800-1.500 1-1-1ZM7 11c0-1 2.200-1.700 5-1.700s5 .700 5 1.700'
  },
  tower: { fill: false, d: 'M4 20h16M5 16h14v4H5ZM6 12h12v4H6ZM7 8h10v4H7ZM8 4h8v4H8Z' },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' },
  eye: {
    fill: false,
    d: 'M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12ZM12 9a3 3 0 1 0 .010 0'
  },
  arm: { fill: false, d: 'M3 19 10 8l5 4M15 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0' },
  duck: { fill: false, d: 'M4 4h16M12 7v8M7 11l5 5 5-5M6 20h12' },
  catch: { fill: false, d: 'M12 5a4 4 0 1 0 .010 0M3 10c0 6 4 10 9 10s9-4 9-10M3 10l3 3M21 10l-3 3' },
  jump: { fill: false, d: 'M4 20h16M12 17V5M7 10l5-6 5 6' },
  shout: { fill: false, d: 'M4 9v6h3l8 4V5L7 9ZM18 9c1.500 1.500 1.500 4.500 0 6M7 15l1.500 5h2.500l-1.200-4.500' }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const YermisIcon: React.FC<Props> = ({ name, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    aria-hidden="true"
    focusable="false"
    fill={ICONS[name].fill ? 'currentColor' : 'none'}
    stroke={ICONS[name].fill ? 'none' : 'currentColor'}
    strokeWidth={2.2}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d={ICONS[name].d} />
  </svg>
);
