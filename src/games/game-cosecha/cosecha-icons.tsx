/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  flame: {
    fill: true,
    d: 'M12 2c1 4 7 6.500 7 12.500A7 7 0 0 1 5 15c0-3 1.500-5 3-6 0 2 1 3 2 3.500C10 9 10 5 12 2Z'
  },
  cup: { fill: false, d: 'M5 10h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5ZM17 12h1a3 3 0 0 1 0 6h-2M9 3v3M13 3v3' },
  bean: { fill: false, d: 'M12 8a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM12 8c0-3 2-5 5-5' },
  basket: { fill: false, d: 'M3 10h18l-2 10H5ZM8 10l3-6M16 10l-3-6M9 14v3M15 14v3M12 14v3' },
  down: { fill: false, d: 'M12 3v14M6 12l6 6 6-6M5 21h14' },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  clock: { fill: false, d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 3' },
  pause: { fill: false, d: 'M8 5v14M16 5v14' },
  play: { fill: true, d: 'M7 4l13 8-13 8Z' },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' },
  bulb: {
    fill: false,
    d: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11c.5.4.5 1 .5 2h6c0-1 0-1.600.5-2A6 6 0 0 0 12 3Z'
  }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const CosechaIcon: React.FC<Props> = ({ name, ...props }) => (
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
