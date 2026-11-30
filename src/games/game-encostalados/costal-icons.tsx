/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  podium: { fill: true, d: 'M9 5h6v16H9ZM2 11h6v10H2ZM16 14h6v7h-6Z' },
  ruler: { fill: false, d: 'M3 17 17 3l4 4L7 21ZM7 13l2 2M10 10l2 2M13 7l2 2' },
  flag: { fill: false, d: 'M5 21V4M5 4h13l-3 4.500L18 13H5' },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  megaphone: { fill: false, d: 'M3 10v4h4l9 5V5l-9 5ZM19 9q2 3 0 6M7 14l2 6' },
  short: { fill: false, d: 'M5 18q5-10 10 0M12 16l3 2 1-3.500' },
  long: { fill: false, d: 'M2 19Q10-3 20 18M16 16l4 2 1.500-4' },
  trophy: { fill: false, d: 'M8 4h8v5a4 4 0 0 1-8 0ZM8 6H4c0 3 1.500 4 4 4M16 6h4c0 3-1.500 4-4 4M12 13v4M8 20h8' },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const CostalIcon: React.FC<Props> = ({ name, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    aria-hidden="true"
    focusable="false"
    fill={ICONS[name].fill ? 'currentColor' : 'none'}
    stroke={ICONS[name].fill ? 'none' : 'currentColor'}
    strokeWidth={2.4}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d={ICONS[name].d} />
  </svg>
);
