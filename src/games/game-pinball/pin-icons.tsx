export type IconName =
  | 'star'
  | 'question'
  | 'check'
  | 'cross'
  | 'warn'
  | 'arrow'
  | 'bolt'
  | 'fire'
  | 'ball'
  | 'left'
  | 'right'
  | 'launch';

const PATHS: Record<Exclude<IconName, 'ball'>, string> = {
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z',
  question: 'M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3v.5M12 18.5v.1',
  check: 'M4 12.5l5 5L20 6.5',
  cross: 'M6 6l12 12M18 6L6 18',
  warn: 'M12 3.5L22 20.5H2zM12 10v4.5M12 17.5v.1',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  fire: 'M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-10z',
  left: 'M4 18L20 9M4 18l5-9',
  right: 'M20 18L4 9M20 18l-5-9',
  launch: 'M12 21V6M6 12l6-6 6 6'
};

const FILLED: IconName[] = ['star', 'bolt', 'fire'];
const BOLD: IconName[] = ['check', 'cross'];

export const PinIcon = ({ name, className }: { name: IconName; className?: string }) => (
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
    {name === 'ball' ? <circle cx="12" cy="12" r="8" fill="currentColor" /> : <path d={PATHS[name]} />}
  </svg>
);
