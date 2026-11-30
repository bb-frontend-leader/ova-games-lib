import { GROUND, grow, move, POT_Y } from './lib/layout';

const INK = '#2f1708';
/** El color de la franja pintada de cada olla. */
const BANDS = ['#e0306a', '#2fa56b', '#3b82d6', '#ffb000', '#8e4ad1', '#e8590c'];
const CANDY = ['#e0306a', '#ffd34d', '#2fa56b', '#3b82d6', '#ff7a1a', '#8e4ad1', '#ffffff'];

export type Content = 'candy' | 'water' | 'flour';

/** Los dulces: dónde caen (respecto al pie de la olla) y cuánto quedan girados. */
const CANDIES = [
  [-30, 0, -20],
  [-17, -4, 35],
  [-6, 1, -50],
  [5, -3, 15],
  [16, 0, 70],
  [28, -2, -35],
  [0, -10, 0]
];
const DROPS = [
  [-34, -9],
  [-22, -20],
  [-8, -6],
  [9, -24],
  [23, -14],
  [36, -5]
];
const PUFFS = [
  [-16, 26, 1],
  [12, 34, 1.2],
  [-4, 58, 1.35],
  [20, 70, 0.9],
  [-22, 78, 0.8]
];

/** Lo que sale de la olla al romperla. Las posiciones finales van en el marcado: así se ven sin animación. */
const Spill = ({ content, floor }: { content: Content; floor: number }) => {
  if (content === 'candy') {
    return (
      <>
        {CANDIES.map(([x, y, angle], i) => (
          <g
            key={i}
            data-bit=""
            data-x={x}
            data-y={floor + y}
            data-r={angle}
            transform={move(x, floor + y, angle).transform}
          >
            <path d="M-6 0-12-5v10ZM6 0l6-5v10Z" fill={CANDY[(i + 2) % CANDY.length]} />
            <circle r="6.500" fill={CANDY[i % CANDY.length]} />
          </g>
        ))}
      </>
    );
  }

  if (content === 'water') {
    return (
      <>
        <ellipse data-puddle="" cy={floor + 3} rx="34" ry="7" fill="#6cc4f5" />
        {DROPS.map(([x, y]) => (
          <g key={`${x}${y}`} data-drop="" data-x={x} data-y={floor + y} transform={move(x, floor + y).transform}>
            <path d="M0-9Q8 2 0 6Q-8 2 0-9Z" fill="#7fd0ff" />
          </g>
        ))}
      </>
    );
  }

  return (
    <>
      <path data-puddle="" d={`M-34 ${floor + 6}q8-2 14-12 6 3 10-7 7-9 14 1 8 1 10 9 8 8 18 9Z`} fill="#fffaf0" />
      {PUFFS.map(([x, y, size]) => (
        <g key={`${x}${y}`} data-puff="" data-x={x} data-y={y} data-s={size} transform={grow(x, y, size).transform}>
          <path d="M-14 4q-8-12 5-13 2-11 12-6 12-5 11 7 9 8-3 13-6 9-14 2-11 5-11-3Z" fill="#fffaf0" opacity="0.92" />
        </g>
      ))}
    </>
  );
};

interface Props {
  slot: number;
  x: number;
  scale: number;
  picked: boolean;
  /** Lo que guarda, si le van a dar un palazo. */
  content: Content | null;
  /** Se puede marcar tocándola. */
  onPick?: () => void;
  className?: string;
  swingClass?: string;
}

/** Una olla de barro colgada, con su número, sus pedazos y lo que guarda. */
export const Pot: React.FC<Props> = ({ slot, x, scale, picked, content, onPick, className, swingClass }) => (
  // El toque es un atajo: con teclado y lector de pantalla se marca con los botones de la consola
  <g
    data-pot={slot}
    data-picked={picked || undefined}
    className={className}
    transform={`translate(${x} ${POT_Y}) scale(${scale})`}
    stroke={INK}
    strokeWidth="2.500"
    strokeLinejoin="round"
    onClick={onPick}
  >
    <g className={swingClass} data-picked={picked || undefined}>
      <path d="M0-62V-30" fill="none" strokeWidth="2" />

      <g data-broken="" opacity="0">
        <path d="M-16-30h32l-3 10-6-5-6 9-6-8-5 5Z" fill="#b8562a" />
      </g>

      <g data-whole="">
        {picked && <circle r="37" fill="#ffd34d" opacity="0.55" stroke="none" />}
        <path d="M-15-24Q-34-12-31 5Q-26 29 0 29Q26 29 31 5Q34-12 15-24Z" fill="#c96a34" />
        <path d="M-30-5Q0 4 30-5v12Q0 16-30 7Z" fill={BANDS[slot % BANDS.length]} />
        <path d="m-26 2 7 6 7-6 6 7 6-6 6 6 7-7 8 4" fill="none" stroke="#fff4dc" strokeWidth="2" />
        <path d="M-18-30h36v7q-18 5-36 0Z" fill="#a9481f" />
        <path d="M-22-12q-5 7-4 15" fill="none" stroke="#f0a877" strokeWidth="3" strokeLinecap="round" />
        {/* El número va sobre la olla, igual que en los botones */}
        <circle cy="2" r="12" fill="#fff9ec" />
        <text y="7.500" textAnchor="middle" fontSize="15" fontWeight="900" fill={INK} stroke="none">
          {slot + 1}
        </text>
        {picked && <path d="M-9-47 0-36 14-56" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />}
        {picked && (
          <path d="M-9-47 0-36 14-56" fill="none" stroke="#a80f4c" strokeWidth="4.500" strokeLinecap="round" />
        )}
      </g>
    </g>

    {content && (
      <>
        <g data-shards="" opacity="0">
          <path data-shard="-1" d="M-30-6-12-14-8 12-24 18Z" fill="#c96a34" />
          <path data-shard="1" d="M10-12 30-4 22 20 6 8Z" fill="#c96a34" />
          <path data-shard="0" d="M-12 14 8 10 12 28-8 28Z" fill={BANDS[slot % BANDS.length]} />
        </g>
        <g data-spill={content} opacity="0">
          <Spill content={content} floor={Math.round((GROUND - POT_Y - 6) / scale)} />
        </g>
      </>
    )}
  </g>
);
