export type IconName = 'star' | 'question' | 'box' | 'tug' | 'check' | 'warn' | 'arrow' | 'skip' | 'wheel';

const PATHS: Record<IconName, string> = {
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z',
  question: 'M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3v.5M12 18.5v.1',
  box: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9',
  tug: 'M2.5 15h19l-3 5h-13zM7 15V9h8l2 6M10 9V4.500h3V9',
  check: 'M4 12.5l5 5L20 6.5',
  warn: 'M12 3.5L22 20.5H2zM12 10v4.5M12 17.5v.1',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  skip: 'M4 6l7 6-7 6zM12 6l7 6-7 6zM20.5 5v14',
  // Un timón: dos aros y ocho cabillas que sobresalen
  wheel:
    'M12 5.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM12 1.5V10M12 14v8.5M1.5 12H10M14 12h8.5M4.6 4.6l6 6M13.4 13.4l6 6M19.4 4.6l-6 6M10.6 13.4l-6 6'
};

const FILLED: IconName[] = ['star'];
const BOLD: IconName[] = ['check'];

export const RiverIcon = ({ name, className }: { name: IconName; className?: string }) => (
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
