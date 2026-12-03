export type IconName =
  | 'star'
  | 'question'
  | 'tower'
  | 'climb'
  | 'check'
  | 'cross'
  | 'warn'
  | 'arrow'
  | 'wind'
  | 'ruler'
  | 'cabin';

const PATHS: Record<IconName, string> = {
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z',
  question: 'M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3v.5M12 18.5v.1',
  tower: 'M7 21l4-17h2l4 17M5 4h14M8.5 15h7M10 9h4',
  climb: 'M3 20l6-9 4 5 7-11M14 5h6v6',
  check: 'M4 12.5l5 5L20 6.5',
  cross: 'M6 6l12 12M18 6L6 18',
  warn: 'M12 3.5L22 20.5H2zM12 10v4.5M12 17.5v.1',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  wind: 'M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7a2.5 2.5 0 1 1-2.5 2.5',
  ruler: 'M3 17L17 3l4 4L7 21zM8 12l2 2M11 9l2 2M14 6l2 2',
  cabin: 'M3 5l18-2M12 4v5M6 9h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM4 14.5h16M12 9v5.5'
};

const FILLED: IconName[] = ['star'];
const BOLD: IconName[] = ['check', 'cross'];

export const MetroIcon = ({ name, className }: { name: IconName; className?: string }) => (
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
