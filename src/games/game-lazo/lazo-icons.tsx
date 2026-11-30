/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  question: { fill: false, d: 'M9 8.500a3 3 0 1 1 4.500 2.600c-1 .600-1.500 1.400-1.500 2.600v.300M12 18.500h.010' },
  jump: { fill: false, d: 'M4 21h16M12 14V3M7 8l5-5 5 5M7 17q5 3 10 0' },
  run: { fill: false, d: 'm13 2-8 12h6l-1 8 9-13h-6Z' },
  rope: { fill: false, d: 'M5 8V4M19 8V4M5 8c0 16 14 16 14 0' },
  spare: {
    fill: false,
    d: 'M12 20s-8-4.800-8-10.500a4.300 4.300 0 0 1 8-2.300 4.300 4.300 0 0 1 8 2.300C20 15.200 12 20 12 20ZM12 9v6M9 12h6'
  },
  speed: { fill: false, d: 'M4 17a8 8 0 1 1 16 0M12 17l4-5M4 21h16' },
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

export const LazoIcon: React.FC<Props> = ({ name, ...props }) => (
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
