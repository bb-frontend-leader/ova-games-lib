export type IconName =
  | 'star'
  | 'question'
  | 'check'
  | 'warn'
  | 'arrow'
  | 'flask'
  | 'drop'
  | 'target'
  | 'bubbles'
  | 'cross'
  | 'atom';

const PATHS: Record<Exclude<IconName, 'atom'>, string> = {
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z',
  question: 'M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3v.5M12 18.5v.1',
  check: 'M4 12.5l5 5L20 6.5',
  cross: 'M6 6l12 12M18 6L6 18',
  warn: 'M12 3.5L22 20.5H2zM12 10v4.5M12 17.5v.1',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  // Un matraz Erlenmeyer con su nivel
  flask: 'M9 3h6M10 3v6l-5.5 9.5a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9V3M7.5 15h9',
  drop: 'M12 3c3.800 4.200 6 7.200 6 10.200a6 6 0 0 1-12 0C6 10.200 8.200 7.200 12 3z',
  // La marca de meta: una línea con puntas
  target: 'M3 12h18M3 8v8M21 8v8M9 12h.01M15 12h.01',
  bubbles: 'M8 15.5a3.500 3.500 0 1 0 0 .01M16.500 9a2.500 2.500 0 1 0 0 .01M15 19a1.500 1.500 0 1 0 0 .01'
};

const FILLED: IconName[] = ['star', 'drop'];
const BOLD: IconName[] = ['check', 'cross'];

export const LabIcon = ({ name, className }: { name: IconName; className?: string }) => (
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
    {name === 'atom' ? (
      <>
        <circle cx="12" cy="12" r="1.600" fill="currentColor" />
        <ellipse cx="12" cy="12" rx="10" ry="4" />
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
      </>
    ) : (
      <path d={PATHS[name]} />
    )}
  </svg>
);
