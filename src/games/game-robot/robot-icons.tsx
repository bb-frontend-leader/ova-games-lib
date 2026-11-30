export type IconName =
  | 'star'
  | 'question'
  | 'flag'
  | 'target'
  | 'check'
  | 'cross'
  | 'warn'
  | 'arrow'
  | 'forward'
  | 'left'
  | 'right'
  | 'play'
  | 'undo'
  | 'hint'
  | 'lock'
  | 'chip';

const PATHS: Record<IconName, string> = {
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z',
  question: 'M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3v.5M12 18.5v.1',
  flag: 'M5 21V4M5 4h13l-3 4.5 3 4.5H5',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 12v.1',
  check: 'M4 12.5l5 5L20 6.5',
  cross: 'M6 6l12 12M18 6L6 18',
  warn: 'M12 3.5L22 20.5H2zM12 10v4.5M12 17.5v.1',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  forward: 'M12 20V5M6 11l6-6 6 6',
  left: 'M18 20v-7a5 5 0 0 0-5-5H5M10 3L5 8l5 5',
  right: 'M6 20v-7a5 5 0 0 1 5-5h8M14 3l5 5-5 5',
  play: 'M7 4.5l12 7.5-12 7.5z',
  undo: 'M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-2',
  hint: 'M9 18h6M10 21.5h4M12 3a6 6 0 0 0-3.5 10.9c.4.3.5.7.5 1.1h6c0-.4.1-.8.5-1.1A6 6 0 0 0 12 3z',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  chip: 'M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4'
};

const FILLED: IconName[] = ['star', 'play'];
const BOLD: IconName[] = ['check', 'cross', 'forward', 'left', 'right'];

export const RobotIcon = ({ name, className }: { name: IconName; className?: string }) => (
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
