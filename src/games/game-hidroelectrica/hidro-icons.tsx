export type IconName =
  | 'star'
  | 'question'
  | 'house'
  | 'drop'
  | 'check'
  | 'cross'
  | 'warn'
  | 'arrow'
  | 'rain'
  | 'bolt'
  | 'target'
  | 'play'
  | 'hint';

const PATHS: Record<IconName, string> = {
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z',
  question: 'M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3v.5M12 18.5v.1',
  house: 'M3 11.5L12 4l9 7.5M5.5 10v10h13V10M10 20v-5h4v5',
  drop: 'M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z',
  check: 'M4 12.5l5 5L20 6.5',
  cross: 'M6 6l12 12M18 6L6 18',
  warn: 'M12 3.5L22 20.5H2zM12 10v4.5M12 17.5v.1',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  rain: 'M7 14a4.5 4.5 0 1 1 .8-8.9A5.5 5.5 0 0 1 18.4 7 3.5 3.5 0 0 1 17.5 14zM8 17l-1 3M13 17l-1 3M18 17l-1 3',
  bolt: 'M13.5 2L4.5 14h6.5l-1 8 9.5-12.5H13z',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 12v.1',
  play: 'M7 4.5l12 7.5-12 7.5z',
  hint: 'M9 18h6M10 21.5h4M12 3a6 6 0 0 0-3.5 10.9c.4.3.5.7.5 1.1h6c0-.4.1-.8.5-1.1A6 6 0 0 0 12 3z'
};

const FILLED: IconName[] = ['star', 'play', 'bolt'];
const BOLD: IconName[] = ['check', 'cross'];

export const HidroIcon = ({ name, className }: { name: IconName; className?: string }) => (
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
