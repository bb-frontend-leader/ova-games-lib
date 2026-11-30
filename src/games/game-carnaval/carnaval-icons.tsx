/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  question: { fill: false, d: 'M9 8.500a3 3 0 1 1 4.500 2.600c-1 .600-1.500 1.400-1.500 2.600v.300M12 18.500h.010' },
  float: { fill: false, d: 'M3 15h18v3H3ZM7 18.500a2 2 0 1 0 .010 0M17 18.500a2 2 0 1 0 .010 0M12 15V5l6 4-6 3' },
  run: { fill: false, d: 'm13 2-8 12h6l-1 8 9-13h-6Z' },
  brush: { fill: false, d: 'M20 4 11 13M12.500 11.500l2 2M10 13c-4 0-3 5-7 6 3 3 10 2 10-3Z' },
  sparkle: { fill: true, d: 'M12 2q1.500 8.500 10 10-8.500 1.500-10 10-1.500-8.500-10-10 8.500-1.500 10-10Z' },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  drop: { fill: false, d: 'M12 3q7 8 7 12a7 7 0 0 1-14 0q0-4 7-12Z' },
  drum: { fill: false, d: 'M4 8c0-2 4-3 8-3s8 1 8 3-4 3-8 3-8-1-8-3ZM4 8v9c0 2 4 3 8 3s8-1 8-3V8M5 10l5 9M19 10l-5 9' },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const CarnavalIcon: React.FC<Props> = ({ name, ...props }) => (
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
