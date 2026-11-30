/** Iconos del juego (caja de 24 x 24). Son decorativos: el significado siempre va también en texto. */
const ICONS = {
  star: { fill: true, d: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z' },
  question: { fill: false, d: 'M9 8.500a3 3 0 1 1 4.500 2.600c-1 .600-1.500 1.400-1.500 2.600v.300M12 18.500h.010' },
  bun: { fill: false, d: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM8 10q1-2 3-2.500M14 14h.010M11 15.500h.010M15 11h.010' },
  perfect: { fill: false, d: 'm5 19 11-11M14 4l1 2.500 2.500 1M19 12l.600 1.400 1.400.600M8 4v3M6.500 5.500h3' },
  fire: { fill: false, d: 'M12 3c1 4 6 5 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 2 2 3 3 1-3 0-5 0-8Z' },
  oil: { fill: false, d: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11ZM9.500 14.500q.500 2 2.500 2.500' },
  pause: { fill: false, d: 'M8 5v14M16 5v14' },
  play: { fill: true, d: 'M7 4.500v15l13-7.500Z' },
  clock: { fill: false, d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3.500 2' },
  check: { fill: false, d: 'm4.500 12.500 5 5L19.500 7' },
  cross: { fill: false, d: 'M6 6l12 12M18 6 6 18' },
  arrow: { fill: false, d: 'M5 12h14M13 6l6 6-6 6' },
  cup: {
    fill: false,
    d: 'M7 4h10v5a5 5 0 0 1-10 0ZM7 6H4c0 3 1 4 3.500 4.500M17 6h3c0 3-1 4-3.500 4.500M12 14v4M8 20h8'
  }
};

export type IconName = keyof typeof ICONS;

interface Props extends Omit<React.SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

export const BunueloIcon: React.FC<Props> = ({ name, ...props }) => (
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
