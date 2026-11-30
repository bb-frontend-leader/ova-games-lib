/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  flame: {
    fill: true,
    d: 'M12 2c1 4 7 6.500 7 12.500A7 7 0 0 1 5 15c0-3 1.500-5 3-6 0 2 1 3 2 3.500C10 9 10 5 12 2Z'
  },
  team: {
    fill: false,
    d: 'M8 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM2 20v-2a6 6 0 0 1 12 0v2ZM16 5a3 3 0 0 1 0 5M17 13a5 5 0 0 1 5 5v2h-4'
  },
  rope: { fill: false, d: 'M2 12h4M18 12h4M6 8l4 8M10 8l4 8M14 8l4 8M6 8h12M6 16h12' },
  bulb: {
    fill: false,
    d: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11c.5.4.5 1 .5 2h6c0-1 0-1.600.5-2A6 6 0 0 0 12 3Z'
  },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  shield: { fill: false, d: 'M12 3 4 6v5c0 5 3.500 8.500 8 10 4.500-1.500 8-5 8-10V6Z' },
  trophy: { fill: false, d: 'M8 4h8v5a4 4 0 0 1-8 0ZM8 6H4c0 3 1.500 4 4 4M16 6h4c0 3-1.500 4-4 4M12 13v4M8 20h8' },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const TiraIcon: React.FC<Props> = ({ name, ...props }) => (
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
