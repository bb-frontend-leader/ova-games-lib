export type IconName =
  | 'star'
  | 'question'
  | 'gauge'
  | 'fish'
  | 'camera'
  | 'check'
  | 'warn'
  | 'arrow'
  | 'up'
  | 'down'
  | 'tank'
  | 'boat';

const PATHS: Record<IconName, string> = {
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z',
  question: 'M8.5 8.500a3.500 3.500 0 1 1 5 3.200c-1 .5-1.5 1.1-1.5 2.300v.5M12 18.500v.1',
  gauge: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 12l4-4M7 14h.1M8 8.500h.1M16.500 14h.1',
  fish: 'M3 12c3-5 7-7 11-6 2 .5 4 2 5 3.500L22 7v10l-3-2.500c-1 1.500-3 3-5 3.500-4 1-8-1-11-6zM8 10.500v.1',
  camera: 'M3 8h4l2-3h6l2 3h4v11H3zM12 16.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z',
  check: 'M4 12.500l5 5L20 6.500',
  warn: 'M12 3.500L22 20.500H2zM12 10v4.500M12 17.500v.1',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  up: 'M12 20V5M5 11l7-7 7 7',
  down: 'M12 4v15M5 13l7 7 7-7',
  tank: 'M8 9a4 4 0 0 1 8 0v11H8zM12 5V2.500M9 2.500h6M8 13h8',
  boat: 'M3 14h18l-3 6H6zM12 14V3l6 8h-6'
};

const FILLED: IconName[] = ['star'];
const BOLD: IconName[] = ['check', 'up', 'down'];

export const DiveIcon = ({ name, className }: { name: IconName; className?: string }) => (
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
