/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  question: { fill: false, d: 'M9 8.500a3 3 0 1 1 4.500 2.600c-1 .600-1.500 1.400-1.500 2.600v.300M12 18.500h.010' },
  bird: {
    fill: false,
    d: 'M16 7h.010M3.500 20 14 9.500V8a4 4 0 0 1 7.500-1.500L23 8l-2 1v2a8 8 0 0 1-8 8H3.500l5-5M11 19v3M15 18.500V22'
  },
  camera: {
    fill: false,
    d: 'M4 8h3.500L9 5h6l1.500 3H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1ZM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7Z'
  },
  focus: { fill: false, d: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z' },
  guide: {
    fill: false,
    d: 'M12 3v2M5 6l1.500 1.500M19 6l-1.500 1.500M12 9a5 5 0 0 0-2.500 9.300V21h5v-2.700A5 5 0 0 0 12 9Z'
  },
  minus: { fill: false, d: 'M5 12h14' },
  plus: { fill: false, d: 'M5 12h14M12 5v14' },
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

export const AvesIcon: React.FC<Props> = ({ name, ...props }) => (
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
