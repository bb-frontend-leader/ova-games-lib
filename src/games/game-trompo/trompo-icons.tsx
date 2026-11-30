/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  question: { fill: false, d: 'M9 8.500a3 3 0 1 1 4.500 2.600c-1 .600-1.500 1.400-1.500 2.600v.300M12 18.500h.010' },
  top: { fill: false, d: 'M10 3h4v3M10 3v3M4 11c0-7 16-7 16 0 0 4-4 6-6 7l-2 4-2-4c-2-1-6-3-6-7ZM5 12q7 3 14 0' },
  spin: { fill: false, d: 'M20 12a8 8 0 1 1-3-6.200M20 3v5h-5' },
  trick: { fill: false, d: 'm5 19 11-11M14 4l1 2.500 2.500 1M19 12l.600 1.400 1.400.600M8 4v3M6.500 5.500h3' },
  wax: { fill: false, d: 'M9 10h6v11H9ZM12 10V7M12 2q3 3 0 5-3-2 0-5Z' },
  group: {
    fill: false,
    d: 'M8 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2 20c0-7 12-7 12 0M16 5a3 3 0 0 1 0 6M17 14c3 0 5 2 5 6'
  },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' },
  cup: {
    fill: false,
    d: 'M7 4h10v5a5 5 0 0 1-10 0ZM7 6H4c0 3 1 4 3.500 4.500M17 6h3c0 3-1 4-3.500 4.500M12 14v4M8 20h8'
  }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const TrompoIcon: React.FC<Props> = ({ name, ...props }) => (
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
