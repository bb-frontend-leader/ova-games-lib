/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  ball: {
    fill: false,
    d: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18M12 8l4 3-1.500 4.500h-5L8 11ZM12 8V3M16 11l4.500-1.500M14.500 15.500l2.500 4M9.500 15.500 7 19.500M8 11 3.500 9.500'
  },
  goal: { fill: false, d: 'M3 19V6h18v13M3 11h18M9 6v13M15 6v13' },
  flame: { fill: false, d: 'M12 21q-7 0-7-6 0-4 4-7 0 3 2 4 0-5 3-9 0 4 3 7t2 6q-1 5-7 5Z' },
  whistle: { fill: false, d: 'M3 10h11l7-3v5l-4 2a6 6 0 1 1-12-1ZM9 15h.010M10 5V3M15 6l1.500-2' },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  post: { fill: false, d: 'M7 21V5h12M12 10l4 4M16 10l-4 4' },
  trophy: { fill: false, d: 'M8 4h8v5a4 4 0 0 1-8 0ZM8 6H4c0 3 1.500 4 4 4M16 6h4c0 3-1.500 4-4 4M12 13v4M8 20h8' },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const PenaltisIcon: React.FC<Props> = ({ name, ...props }) => (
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
