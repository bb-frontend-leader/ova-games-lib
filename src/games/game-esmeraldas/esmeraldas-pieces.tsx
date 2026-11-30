/** Las rocas, las piedras preciosas y el minero. Todo es decorativo: el estado va escrito en las etiquetas. */
import type { Cell, Content, GemKind, Mood } from './types/types';

const INK = '#17100c';
const SKIN = '#b9784c';

/** Una esmeralda tallada, centrada en su origen. */
export const Gem: React.FC<{ kind: GemKind }> = ({ kind }) => {
  const size = kind === 'chip' ? 0.6 : kind === 'gem' ? 0.9 : 1.1;

  return (
    <g transform={`scale(${size})`} strokeLinejoin="round">
      <path d="M-17-30h34l15 18v26L17 30h-34L-32 14v-26Z" fill="#0d9a58" stroke="#04301b" strokeWidth="4" />
      <path d="M-11-17h22l9 10v15L11 18h-22L-20 8V-7Z" fill="#2fd88b" />
      <path
        d="M-17-30-11-17M17-30 11-17M32-12 20-7M32 14 20 8M17 30 11 18M-17 30-11 18M-32 14-20 8M-32-12-20-7"
        stroke="#8af5c1"
        strokeWidth="2"
      />
      <path d="M-11-17h22L-20 8V-7Z" fill="#a9ffd6" opacity="0.75" />
      {/* La «gota de aceite» se reconoce por el remolino del centro */}
      {kind === 'drop' && (
        <path d="M0-14Q16 6 6 13T-8 8q-4-8 8-22Z" fill="#fff6b8" stroke="#8a6a00" strokeWidth="2.500" />
      )}
    </g>
  );
};

const Quartz: React.FC = () => (
  <g fill="#e7edf2" stroke="#55646f" strokeWidth="3" strokeLinejoin="round">
    <path d="m-26 22 2-30 9-12 8 13-3 29Z" />
    <path d="m-6 22 2-44 10-13 10 15-6 42Z" />
    <path d="m13 22 8-26 12-6 2 14-10 18Z" />
  </g>
);

const Pebbles: React.FC = () => (
  <g fill="#7d6a5c" stroke={INK} strokeWidth="3">
    <path d="m-28 22 6-14 14 2 4 12Z" />
    <path d="m0 24 8-10 12 4 2 7Z" />
    <circle cx="23" cy="2" r="5" />
  </g>
);

/** Cuatro formas de roca, para que la pared no se vea repetida. */
const SHAPES = [
  'M8 14 34 3l38 4 23 15 2 44-15 28-42 4L12 87 3 52Z',
  'M5 22 22 5l45 2 27 13 3 49-21 27-35-2L9 81 4 50Z',
  'M12 7 55 4l32 9 10 33-6 38-31 13-42-5L3 62 5 26Z',
  'M4 31 17 9l36-5 37 12 6 34-10 39-39 8L13 86 5 63Z'
];
const SHADES = ['#6f5a4c', '#665246', '#776254', '#6a574d'];

const STAR = 'M0-13Q2-2 13 0Q2 2 0 13Q-2 2-13 0Q-2-2 0-13Z';

const Star: React.FC<{ x: number; y: number; size: number; delay: number }> = ({ x, y, size, delay }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path
      d={STAR}
      data-glint=""
      fill="#d6ffe9"
      stroke="#0b7a47"
      strokeWidth="2"
      style={{ animationDelay: `${delay}s` }}
    />
  </g>
);

const Found: React.FC<{ content: Content }> = ({ content }) => (
  <g data-prize={content} transform="translate(50 52)">
    {content === 'quartz' ? <Quartz /> : content === 'rock' ? <Pebbles /> : <Gem kind={content} />}
  </g>
);

/** Una roca de la pared, cerrada (con sus pistas) o ya rota (con lo que tenía). */
export const Rock: React.FC<{ cell: Cell; index: number }> = ({ cell, index }) => {
  const shape = (index * 7 + Math.floor(index / 6)) % SHAPES.length;

  if (cell.open) {
    return (
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <path d={SHAPES[shape]} fill="#1c130e" stroke="#4a382d" strokeWidth="4" strokeDasharray="14 7" />
        <Found content={cell.content} />
      </svg>
    );
  }

  const delay = ((index * 3) % 7) * 0.2;

  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path d={SHAPES[shape]} fill={SHADES[shape]} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M14 24 36 11l30 3" fill="none" stroke="#a8917f" strokeWidth="5" strokeLinecap="round" />
      <path
        d={shape % 2 ? 'M62 62l14 8 3 13M24 55l-9 6' : 'M30 66l12 9-3 13M70 38l13-4'}
        fill="none"
        stroke="#3f2f25"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {cell.lead && (
        <g data-lead="">
          <path
            d="M12 74 34 57l9 8 22-27 8 7 17-21"
            fill="none"
            stroke="#053d22"
            strokeWidth="15"
            strokeLinejoin="round"
          />
          <path
            d="M12 74 34 57l9 8 22-27 8 7 17-21"
            fill="none"
            stroke="#3df39d"
            strokeWidth="8"
            strokeLinejoin="round"
          />
        </g>
      )}
      {cell.glint === 2 && (
        <>
          <Star x={34} y={37} size={1.35} delay={delay} />
          <Star x={69} y={55} size={1.05} delay={delay + 0.35} />
          <Star x={41} y={72} size={0.8} delay={delay + 0.7} />
        </>
      )}
      {cell.glint === 1 && <Star x={60} y={44} size={1.15} delay={delay} />}
    </svg>
  );
};

const MOUTHS: Record<Mood, string> = {
  idle: 'M-6 7q6 4 12 0',
  happy: 'M-8 5q8 11 16 0',
  worried: 'M-6 11q6-7 12 0',
  cheer: 'M-8 5q8 15 16 0Z'
};

/**
 * El minero, con casco y linterna; el origen está entre los pies. La herramienta es la pica o el mazo y apunta hacia la
 * pared de arriba.
 */
export const Miner: React.FC<{ mood: Mood; mallet?: boolean }> = ({ mood, mallet }) => (
  <g data-mood={mood} stroke={INK} strokeWidth="2.500" strokeLinejoin="round" strokeLinecap="round">
    <path d="M-9-28-12-4M9-28 12-4" stroke={INK} strokeWidth="12" />
    <path d="M-9-28-12-4M9-28 12-4" stroke="#35557a" strokeWidth="7" />
    <path d="M-17-3h10M7-3h10" stroke={INK} strokeWidth="7" />
    <path d="M-17-56q17-7 34 0l2 30h-38Z" fill="#e08a2c" />
    <path d="M-17-44h35" fill="none" stroke="#ffe27a" strokeWidth="4" />
    <path d="M-16-50Q-30-42-24-30" fill="none" stroke={INK} strokeWidth="9" />
    <path d="M-16-50Q-30-42-24-30" fill="none" stroke={SKIN} strokeWidth="5" />
    <g data-arm="">
      <path d="M22-48 40-78" stroke={INK} strokeWidth="8" />
      <path d="M22-48 40-78" stroke="#c68b4e" strokeWidth="4" />
      {mallet ? (
        <path d="m25-87 24 15 9-14-24-15Z" fill="#aeb8c0" />
      ) : (
        <path d="M19-75Q36-90 57-73L40-80Z" fill="#aeb8c0" />
      )}
      <path d="M16-50q10 8 14-12" fill="none" stroke={INK} strokeWidth="9" />
      <path d="M16-50q10 8 14-12" fill="none" stroke={SKIN} strokeWidth="5" />
    </g>
    <g transform="translate(0 -72)">
      <circle r="17" fill={SKIN} />
      {mood === 'cheer' ? (
        <path d="M-10-1q3-5 6 0M4-1q3-5 6 0" fill="none" strokeWidth="2.500" />
      ) : (
        <path d="M-6-1h.100M6-1h.100" strokeWidth="4.500" />
      )}
      <path d={MOUTHS[mood]} fill={mood === 'cheer' ? '#6a1a20' : 'none'} />
      <path d="M-20-7q0-21 20-21t20 21Z" fill="#ffc928" />
      <path d="M-23-7h46" strokeWidth="5" />
      <circle cx="0" cy="-19" r="6" fill="#fff9d6" />
    </g>
  </g>
);
