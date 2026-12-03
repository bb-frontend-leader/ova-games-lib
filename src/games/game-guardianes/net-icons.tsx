export type IconName = 'star' | 'question' | 'server' | 'shield' | 'check' | 'warn' | 'arrow' | 'skip';

const PATHS: Record<IconName, string> = {
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z',
  question: 'M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3v.5M12 18.500v.1',
  server: 'M4 3.500h16v7H4zM4 13.500h16v7H4zM7.500 7v.1M7.500 17v.1M12 7h5M12 17h5',
  shield: 'M12 2.500l8 3v6c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10v-6z',
  check: 'M4 12.500l5 5L20 6.500',
  warn: 'M12 3.500L22 20.500H2zM12 10v4.500M12 17.500v.1',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  skip: 'M4 6l7 6-7 6zM12 6l7 6-7 6zM20.500 5v14'
};

const FILLED: IconName[] = ['star'];
const BOLD: IconName[] = ['check'];

export const NetIcon = ({ name, className }: { name: IconName; className?: string }) => (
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
