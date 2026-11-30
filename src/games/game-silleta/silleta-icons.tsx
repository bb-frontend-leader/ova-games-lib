/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  flower: {
    fill: false,
    d: 'M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6M12 9q-4-7 0-7t0 7M15 12q7-4 7 0t-7 0M12 15q4 7 0 7t0-7M9 12q-7 4-7 0t7 0'
  },
  patch: { fill: false, d: 'M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z' },
  flame: { fill: false, d: 'M12 21q-7 0-7-6 0-4 4-7 0 3 2 4 0-5 3-9 0 4 3 7t2 6q-1 5-7 5Z' },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  bulb: { fill: false, d: 'M9 18h6M10 21h4M8 14q-3-2.500-2-6.500a6 6 0 0 1 12 0q1 4-2 6.500v1H8Z' },
  swap: { fill: false, d: 'M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4' },
  trophy: { fill: false, d: 'M8 4h8v5a4 4 0 0 1-8 0ZM8 6H4c0 3 1.500 4 4 4M16 6h4c0 3-1.500 4-4 4M12 13v4M8 20h8' },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const SilletaIcon: React.FC<Props> = ({ name, ...props }) => (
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
