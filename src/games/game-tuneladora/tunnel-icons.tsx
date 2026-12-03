export type IconName =
  | 'star'
  | 'question'
  | 'ruler'
  | 'gem'
  | 'check'
  | 'cross'
  | 'warn'
  | 'arrow'
  | 'up'
  | 'ahead'
  | 'down'
  | 'radar'
  | 'rock'
  | 'drop'
  | 'portal'
  | 'drill';

const PATHS: Record<IconName, string> = {
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z',
  question: 'M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3v.5M12 18.5v.1',
  ruler: 'M3 17L17 3l4 4L7 21zM8 12l2 2M11 9l2 2M14 6l2 2',
  gem: 'M6 4h12l4 6-10 11L2 10zM2 10h20M8 10l4 11 4-11-2-6M10 4l-2 6',
  check: 'M4 12.5l5 5L20 6.5',
  cross: 'M6 6l12 12M18 6L6 18',
  warn: 'M12 3.5L22 20.5H2zM12 10v4.5M12 17.5v.1',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  up: 'M5 19L18 6M8 6h10v10',
  ahead: 'M3 12h17M13 5l7 7-7 7',
  down: 'M5 5l13 13M8 18h10V8',
  radar: 'M12 12l7-7M21 12a9 9 0 1 1-4-7.5M16.5 12a4.5 4.5 0 1 1-2-3.7M12 12v.1',
  rock: 'M3 19l3-9 5-5 6 3 4 11zM11 5l-1 7 4 3M10 12l-4-2',
  drop: 'M12 3c4 5 7 8.500 7 12a7 7 0 0 1-14 0c0-3.500 3-7 7-12zM9 15.500a3.500 3.500 0 0 0 3 3',
  portal: 'M3 21V11a9 9 0 0 1 18 0v10M8 21v-9a4 4 0 0 1 8 0v9M2 21h20',
  drill: 'M3 8h11v8H3zM14 5c4 1 6 3.500 6 7s-2 6-6 7zM6 8v8M10 8v8M20 12h2'
};

const FILLED: IconName[] = ['star'];
const BOLD: IconName[] = ['check', 'cross', 'up', 'ahead', 'down'];

export const TunnelIcon = ({ name, className }: { name: IconName; className?: string }) => (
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
