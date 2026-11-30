/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  flame: {
    fill: true,
    d: 'M12 2c1 4 7 6.500 7 12.500A7 7 0 0 1 5 15c0-3 1.500-5 3-6 0 2 1 3 2 3.500C10 9 10 5 12 2Z'
  },
  whisper: { fill: false, d: 'M4 5h16v11H11l-5 4v-4H4ZM8.500 10.500h.1M12 10.500h.1M15.500 10.500h.1' },
  link: { fill: false, d: 'M10 14l4-4M9 8l2-2a4.200 4.200 0 0 1 6 6l-2 2M15 16l-2 2a4.200 4.200 0 0 1-6-6l2-2' },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' },
  back: { fill: false, d: 'M19 12H5M11 6l-6 6 6 6' },
  bulb: {
    fill: false,
    d: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11c.5.4.5 1 .5 2h6c0-1 0-1.600.5-2A6 6 0 0 0 12 3Z'
  }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const DominoIcon: React.FC<Props> = ({ name, ...props }) => (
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
