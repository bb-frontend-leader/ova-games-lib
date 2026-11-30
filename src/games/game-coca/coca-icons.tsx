/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  question: { fill: false, d: 'M9 8.500a3 3 0 1 1 4.500 2.600c-1 .600-1.500 1.400-1.500 2.600v.300M12 18.500h.010' },
  run: { fill: false, d: 'm13 2-8 12h6l-1 8 9-13h-6Z' },
  throw: { fill: false, d: 'M4 20Q4 6 14 6M10 3l5 3-5 3M17.500 18a3.500 3.500 0 1 0 .010 0' },
  hand: {
    fill: false,
    d: 'M8 12V5.500a1.500 1.500 0 0 1 3 0V11m0-6.500a1.500 1.500 0 0 1 3 0V11m0-5a1.500 1.500 0 0 1 3 0v8c0 4-2.500 7-6 7s-4.500-2-7.500-7c0-2 2-2.500 4.500 1'
  },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  knot: { fill: false, d: 'M3 18c8 0 12-12 7-12S8 17 16 17s6-8 2-8-5 6 3 10' },
  cup: {
    fill: false,
    d: 'M7 4h10v5a5 5 0 0 1-10 0ZM7 6H4c0 3 1 4 3.500 4.500M17 6h3c0 3-1 4-3.500 4.500M12 14v4M8 20h8'
  },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const CocaIcon: React.FC<Props> = ({ name, ...props }) => (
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
