export type IconName =
  | 'star'
  | 'question'
  | 'check'
  | 'warn'
  | 'arrow'
  | 'bolt'
  | 'wind'
  | 'left'
  | 'right'
  | 'wing'
  | 'thermal';

const PATHS: Record<IconName, string> = {
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z',
  question: 'M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3v.5M12 18.5v.1',
  check: 'M4 12.5l5 5L20 6.5',
  warn: 'M12 3.5L22 20.5H2zM12 10v4.5M12 17.5v.1',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  wind: 'M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  wing: 'M2.5 10c2.5-6 16.5-6 19 0-6.5-2.2-12.5-2.2-19 0zM7 11.5L12 20l5-8.5',
  thermal: 'M12 21V4M5 11l7-7 7 7M6 21h0M18 21h0'
};

const FILLED: IconName[] = ['star', 'bolt'];
const BOLD: IconName[] = ['check', 'left', 'right', 'thermal'];

export const ParaIcon = ({ name, className }: { name: IconName; className?: string }) => (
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
