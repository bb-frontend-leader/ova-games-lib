export type IconName =
  | 'star'
  | 'question'
  | 'thrust'
  | 'fuel'
  | 'engine'
  | 'tank'
  | 'rocket'
  | 'check'
  | 'cross'
  | 'warn'
  | 'arrow';

const PATHS: Record<IconName, string> = {
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z',
  question: 'M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3v.5M12 18.5v.1',
  thrust: 'M12 21V6M6 11l6-6 6 6M6 21h12',
  fuel: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',
  engine: 'M9 3h6v5l4 9H5l4-9zM8 20l-1 2M12 20v2M16 20l1 2',
  tank: 'M6 6c0-4 12-4 12 0v12c0 4-12 4-12 0zM6 10h12M6 15h12',
  rocket: 'M12 2c4 3 5 8 4 13H8c-1-5 0-10 4-13zM8 11l-4 5v4l4-3M16 11l4 5v4l-4-3M10 18l2 4 2-4M12 7v.1',
  check: 'M4 12.5l5 5L20 6.5',
  cross: 'M6 6l12 12M18 6L6 18',
  warn: 'M12 3.5L22 20.5H2zM12 10v4.5M12 17.5v.1',
  arrow: 'M4 12h15M13 6l6 6-6 6'
};

export const CoheteIcon = ({ name, className }: { name: IconName; className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    fill={name === 'star' ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth={name === 'check' || name === 'cross' ? 3 : 2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d={PATHS[name]} />
  </svg>
);
