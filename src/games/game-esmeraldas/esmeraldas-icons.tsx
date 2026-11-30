/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  question: { fill: false, d: 'M8.500 8.500a3.500 3.500 0 1 1 5 3.200c-1 .500-1.500 1.100-1.500 2.300M12 19h.010' },
  gem: { fill: false, d: 'M7 4h10l5 6-10 11L2 10ZM2 10h20M9 10l3 11 3-11-3-6Z' },
  streak: { fill: false, d: 'm13 2-8 12h6l-1 8 9-13h-6Z' },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  pick: { fill: false, d: 'M4 20 15 9M8 4q8-2 12 4-6 0-6 4-1-6-6-8Z' },
  mallet: { fill: false, d: 'M4 20 13 11M10 7l5-4 6 6-4 5Z' },
  trophy: { fill: false, d: 'M8 4h8v5a4 4 0 0 1-8 0ZM8 6H4c0 3 1.500 4 4 4M16 6h4c0 3-1.500 4-4 4M12 13v4M8 20h8' },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const EsmeraldasIcon: React.FC<Props> = ({ name, ...props }) => (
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
