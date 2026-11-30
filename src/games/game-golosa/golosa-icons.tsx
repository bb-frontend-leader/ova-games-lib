/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  stairs: { fill: false, d: 'M3 20h6v-5h6v-5h6V5' },
  memory: {
    fill: false,
    d: 'M12 5a3 3 0 0 0-6 1 3 3 0 0 0-2 5 4 4 0 0 0 3 6 3 3 0 0 0 5 1ZM12 5a3 3 0 0 1 6 1 3 3 0 0 1 2 5 4 4 0 0 1-3 6 3 3 0 0 1-5 1'
  },
  flame: { fill: false, d: 'M12 21q-7 0-7-6 0-4 4-7 0 3 2 4 0-5 3-9 0 4 3 7t2 6q-1 5-7 5Z' },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  pebble: { fill: true, d: 'M4 15q-1-6 6-8t9 3q3 6-3 8t-12-3Z' },
  rain: { fill: false, d: 'M7 13a4 4 0 1 1 1-8 5 5 0 0 1 9 2 3 3 0 0 1 0 6ZM8 17l-1 3M13 17l-1 3M18 17l-1 3' },
  sun: {
    fill: false,
    d: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M5 19l1.500-1.500M17.500 6.500 19 5'
  },
  trophy: { fill: false, d: 'M8 4h8v5a4 4 0 0 1-8 0ZM8 6H4c0 3 1.500 4 4 4M16 6h4c0 3-1.500 4-4 4M12 13v4M8 20h8' },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const GolosaIcon: React.FC<Props> = ({ name, ...props }) => (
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
