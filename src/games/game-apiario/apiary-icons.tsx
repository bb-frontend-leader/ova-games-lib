export type IconName = 'star' | 'question' | 'drop' | 'bee' | 'hive' | 'check' | 'warn' | 'arrow' | 'diamond';

const PATHS: Record<IconName, string> = {
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z',
  question: 'M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3v.5M12 18.5v.1',
  drop: 'M12 3c3.800 4.200 6 7.200 6 10.200a6 6 0 0 1-12 0C6 10.200 8.200 7.200 12 3z',
  // Un panal: el hexágono con la punta hacia arriba y la celda del medio
  hive: 'M12 2.500l8.200 4.750v9.500L12 21.500l-8.200-4.750v-9.500zM12 8.500l3 1.750v3.500L12 15.500l-3-1.750v-3.500z',
  check: 'M4 12.5l5 5L20 6.5',
  warn: 'M12 3.5L22 20.5H2zM12 10v4.5M12 17.500v.1',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  diamond: 'M12 2.500l8 9.500-8 9.500L4 12z',
  // Una abeja: cuerpo con dos franjas, alas y antenas
  bee: 'M12 9.500c-3.300 0-5.500 2.300-5.500 5s2.200 5 5.500 5 5.500-2.300 5.500-5-2.200-5-5.500-5zM6.800 13h10.400M6.800 16.500h10.400M9.800 9.600C9.300 6 6.500 4.500 4.800 5.800 3.300 7 4.300 9.600 8 9.900M14.200 9.600c.5-3.600 3.300-5.100 5-3.800 1.500 1.200.5 3.800-3.200 4.100'
};

const FILLED: IconName[] = ['star', 'drop', 'diamond'];
const BOLD: IconName[] = ['check'];

export const ApiaryIcon = ({ name, className }: { name: IconName; className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    fill={FILLED.includes(name) ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth={BOLD.includes(name) ? 3 : 2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d={PATHS[name]} />
  </svg>
);
