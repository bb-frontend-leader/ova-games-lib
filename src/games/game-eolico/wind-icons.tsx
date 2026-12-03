export type IconName = 'star' | 'question' | 'bolt' | 'flag' | 'check' | 'warn' | 'arrow' | 'wind' | 'turbine';

const PATHS: Record<IconName, string> = {
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z',
  question: 'M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3v.5M12 18.500v.1',
  bolt: 'M13 2L5 13.500h6L10 22l9-12.500h-6z',
  flag: 'M5 21.500V3.500M5 4.500h13l-3 4.500 3 4.500H5',
  check: 'M4 12.500l5 5L20 6.500',
  warn: 'M12 3.500L22 20.500H2zM12 10v4.500M12 17.500v.1',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  wind: 'M2 8h11a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M2 16h8a2.500 2.500 0 1 1-2.500 2.500',
  turbine: 'M12 11.500L10.500 22h3zM12 9.500V2M12 9.500l6.500 3.800M12 9.500l-6.500 3.800M8 22h8'
};

const FILLED: IconName[] = ['star', 'bolt'];
const BOLD: IconName[] = ['check'];

export const WindIcon = ({ name, className }: { name: IconName; className?: string }) => (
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
