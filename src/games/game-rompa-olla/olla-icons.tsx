/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  candy: { fill: false, d: 'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M8 12 2 8v8ZM16 12l6-4v8Z' },
  pot: { fill: false, d: 'M8 5h8M9 5v2q-5 2-5 7 0 7 8 7t8-7q0-5-5-7V5M5 13h14' },
  flame: { fill: false, d: 'M12 21q-7 0-7-6 0-4 4-7 0 3 2 4 0-5 3-9 0 4 3 7t2 6q-1 5-7 5Z' },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  drop: { fill: false, d: 'M12 3q8 10 6 14-2 4-6 4t-6-4q-2-4 6-14Z' },
  eye: { fill: false, d: 'M2 12q4-7 10-7t10 7q-4 7-10 7T2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0' },
  stick: { fill: false, d: 'm4 20 11-11M15 9l3-6M17 11l5-2M14 5l-1-3' },
  trophy: { fill: false, d: 'M8 4h8v5a4 4 0 0 1-8 0ZM8 6H4c0 3 1.500 4 4 4M16 6h4c0 3-1.500 4-4 4M12 13v4M8 20h8' },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const OllaIcon: React.FC<Props> = ({ name, ...props }) => (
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
