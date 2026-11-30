/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  place: { fill: false, d: 'M5 22V3M5 4h13l-3 4.500 3 4.500H5' },
  energy: { fill: false, d: 'm13 2-8 12h6l-1 8 9-13h-6Z' },
  road: { fill: false, d: 'M8 3 4 21M16 3l4 18M12 4v3M12 10.500v3M12 17v3' },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  follow: { fill: false, d: 'M8 12h12M15 7l5 5-5 5M4 8v8' },
  push: { fill: false, d: 'm5 6 6 6-6 6M13 6l6 6-6 6' },
  attack: { fill: false, d: 'm3 6 5 6-5 6M10 6l5 6-5 6M17 6l5 6-5 6' },
  warning: { fill: false, d: 'M12 3 2 21h20ZM12 10v5M12 18h.010' },
  mountain: { fill: false, d: 'm2 20 8-14 4 7 2-3 6 10Z' },
  trophy: { fill: false, d: 'M8 4h8v5a4 4 0 0 1-8 0ZM8 6H4c0 3 1.500 4 4 4M16 6h4c0 3-1.500 4-4 4M12 13v4M8 20h8' },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const VueltaIcon: React.FC<Props> = ({ name, ...props }) => (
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
