/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  question: { fill: false, d: 'M8.500 8.500a3.500 3.500 0 1 1 5 3.200c-1 .500-1.500 1.100-1.500 2.300M12 19h.010' },
  flame: { fill: false, d: 'M12 21q-7 0-7-6 0-4 4-7 0 3 2 4 0-5 3-9 0 4 3 7t2 6q-1 5-7 5Z' },
  streak: { fill: false, d: 'm13 2-8 12h6l-1 8 9-13h-6Z' },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  clock: { fill: false, d: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18M12 7v5l4 2' },
  pot: {
    fill: false,
    d: 'M4 10h16l-1.500 7a4 4 0 0 1-4 3h-5a4 4 0 0 1-4-3ZM2 10h20M8 6q-1-2 0-3M12 6q-1-2 0-3M16 6q-1-2 0-3'
  },
  trophy: { fill: false, d: 'M8 4h8v5a4 4 0 0 1-8 0ZM8 6H4c0 3 1.500 4 4 4M16 6h4c0 3-1.500 4-4 4M12 13v4M8 20h8' },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const SancochoIcon: React.FC<Props> = ({ name, ...props }) => (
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
