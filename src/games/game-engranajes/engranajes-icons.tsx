export type IconName =
  | 'star'
  | 'question'
  | 'machine'
  | 'target'
  | 'gear'
  | 'check'
  | 'cross'
  | 'warn'
  | 'arrow'
  | 'cw'
  | 'ccw'
  | 'bolt';

const PATHS: Record<IconName, string> = {
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z',
  question: 'M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3v.5M12 18.5v.1',
  machine: 'M3 21V11l5 3v-3l5 3V4h5l1 17zM7 17h2M13 17h2',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 12v.1',
  gear: 'M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1M12 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  check: 'M4 12.5l5 5L20 6.5',
  cross: 'M6 6l12 12M18 6L6 18',
  warn: 'M12 3.5L22 20.5H2zM12 10v4.5M12 17.5v.1',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  cw: 'M19.5 12a7.5 7.5 0 1 1-2.4-5.5M18 2.5v4.6h-4.6',
  ccw: 'M4.5 12a7.5 7.5 0 1 0 2.4-5.5M6 2.5v4.6h4.6',
  bolt: 'M13 2L5 13h6l-1 9 9-12h-6z'
};

export const GearIcon = ({ name, className }: { name: IconName; className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    fill={name === 'star' || name === 'bolt' ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth={name === 'check' || name === 'cross' || name === 'cw' || name === 'ccw' ? 3 : 2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d={PATHS[name]} />
  </svg>
);
