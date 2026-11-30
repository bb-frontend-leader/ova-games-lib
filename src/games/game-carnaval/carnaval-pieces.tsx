/** La calle, el pintor y las comparsas. Todo es decorativo. */
import { COLORS } from './lib/constant';

import type { ColorId } from './types/types';

const INK = '#33163f';

const HOUSES = [
  { x: -10, width: 104, height: 128, wall: '#f2c9a0', roof: '#b4573c' },
  { x: 94, width: 86, height: 104, wall: '#bfd9c4', roof: '#8d4a6a' },
  { x: 180, width: 120, height: 140, wall: '#e3c6e0', roof: '#a8503a' },
  { x: 300, width: 96, height: 112, wall: '#f6dd9d', roof: '#7a5c8e' },
  { x: 396, width: 110, height: 136, wall: '#bcd4ec', roof: '#b4573c' },
  { x: 506, width: 104, height: 108, wall: '#f2c0b4', roof: '#8d4a6a' }
];

/** El cielo, las casas con balcones y la calle con papelitos. */
export const Street: React.FC = () => (
  <g>
    <path d="M-10-80h620v460H-10Z" fill="#a9defa" />
    <path d="M-10 96h620v220H-10Z" fill="#d7effc" />
    {HOUSES.map(({ x, width, height, wall, roof }) => (
      <g key={x} transform={`translate(${x} ${310 - height})`}>
        <path d={`M0 0h${width}v${height}H0Z`} fill={wall} />
        <path d={`M-4 4 8-14h${width - 16}L${width + 4} 4Z`} fill={roof} />
        <path d={`M14 22h20v28H14ZM${width - 34} 22h20v28h-20Z`} fill="#7a5a75" opacity="0.55" />
        <path d={`M8 52h32M${width - 40} 52h32`} stroke="#7a4a24" strokeWidth="4" />
      </g>
    ))}
    {/* Guirnaldas a los lados */}
    <path d="M-10 6Q70 54 150 4M450 4Q530 54 610 6" fill="none" stroke="#6b4a70" strokeWidth="2" />
    {[
      [14, 18, 'red'],
      [42, 28, 'yellow'],
      [70, 31, 'green'],
      [98, 27, 'blue'],
      [126, 17, 'pink'],
      [474, 17, 'teal'],
      [502, 27, 'orange'],
      [530, 31, 'purple'],
      [558, 28, 'red'],
      [586, 18, 'yellow']
    ].map(([x, y, color]) => (
      <path key={x} d={`m${Number(x) - 10} ${y}h20l-10 18Z`} fill={COLORS[color as ColorId]} />
    ))}
    <path d="M-10 308h620v72H-10Z" fill="#8c7890" />
    <path d="M-10 308h620v6H-10Z" fill="#c9b8cc" />
    {Array.from({ length: 26 }, (_, i) => (
      <circle
        key={i}
        cx={(i * 97) % 600}
        cy={320 + ((i * 41) % 36)}
        r="2.600"
        fill={Object.values(COLORS)[i % 8]}
        opacity="0.9"
      />
    ))}
  </g>
);

interface PainterProps {
  /** Color de la brocha. */
  color: string;
  /** Posición de los pies. */
  x: number;
  /** Dónde apoya la brocha; sin esto, la lleva al hombro. */
  to?: [number, number];
  /** Se le regó el balde. */
  spill?: boolean;
  happy?: boolean;
}

/** El pintor con su overol, el balde y la brocha de palo largo. */
export const Painter: React.FC<PainterProps> = ({ color, x, to, spill, happy }) => {
  const side = to && to[0] < x ? -1 : 1;
  const hand: [number, number] = [x + side * 18, 312];
  const tip: [number, number] = to ?? [x + 34, 250];
  const angle = (Math.atan2(tip[1] - hand[1], tip[0] - hand[0]) * 180) / Math.PI;

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* El palo de la brocha va por delante de la carroza */}
      <g data-pole="">
        <path d={`M${hand[0]} ${hand[1]}L${tip[0]} ${tip[1]}`} stroke={INK} strokeWidth="7" />
        <path d={`M${hand[0]} ${hand[1]}L${tip[0]} ${tip[1]}`} stroke="#e0a45c" strokeWidth="4" />
        <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${angle + 90})`}>
          <g data-bristles="">
            <path d="M-13-6h26v13h-26Z" fill="#c9c2d4" stroke={INK} strokeWidth="2.500" />
            <path d="M-13-6q1-16 8-18q2 8 5 8t6-10q7 4 7 20Z" fill={color} stroke={INK} strokeWidth="2.500" />
          </g>
        </g>
      </g>
      <g data-painter="" style={{ transform: `translate(${x}px, 356px)` }}>
        <ellipse cy="1" rx="30" ry="5" fill="rgb(0 0 0 / 0.25)" />
        <path d="M-9-3v-22M9-3v-22" stroke={INK} strokeWidth="12" />
        <path d="M-9-3v-22M9-3v-22" stroke="#2f62d9" strokeWidth="8" />
        <path d="M-17-24v-28q17-10 34 0v28Z" fill="#2f62d9" stroke={INK} strokeWidth="3" />
        <path d="M-17-52q17-12 34 0l-4 12h-26Z" fill="#ffd23f" stroke={INK} strokeWidth="2.500" />
        <path d={`M${side * 12}-46L${side * 18}-44`} stroke={INK} strokeWidth="10" />
        <path d={`M${-side * 14}-46Q${-side * 24}-34 ${-side * 22}-24`} stroke={INK} strokeWidth="9" fill="none" />
        <path d={`M${-side * 14}-46Q${-side * 24}-34 ${-side * 22}-24`} stroke="#b9784c" strokeWidth="5" fill="none" />
        <circle cx={side * 18} cy="-44" r="6" fill="#b9784c" stroke={INK} strokeWidth="2.500" />
        <circle cy="-70" r="14" fill="#b9784c" stroke={INK} strokeWidth="2.500" />
        <path d="M-15-74q2-17 15-17t15 17Z" fill="#e53935" stroke={INK} strokeWidth="2.500" />
        <path d="M-5-70h.100M5-70h.100" stroke={INK} strokeWidth="3.500" />
        <path
          d={spill ? 'M-5-61q5-5 10 0' : happy ? 'M-6-64q6 8 12 0' : 'M-4-63q4 3 8 0'}
          fill="none"
          stroke={INK}
          strokeWidth="2.500"
        />
      </g>
      {spill && (
        <g data-spill="" transform={`translate(${x + 44} 346)`}>
          <path
            d="M-34 2q-4-9 10-8q-2-12 10-7q8-10 16-1q16-6 12 5q18 2 6 9q4 10-14 7q-8 9-18 2q-18 6-14-3q-14 0-8-4Z"
            fill={color}
            stroke={INK}
            strokeWidth="2.500"
          />
          <path d="m16-20 22 8-8 18-22-8Z" fill="#c9c2d4" stroke={INK} strokeWidth="2.500" />
        </g>
      )}
    </g>
  );
};

interface DancerProps {
  x: number;
  colors: [ColorId, ColorId];
  scale?: number;
}

/** Una comparsa con gorro alto y los brazos en alto. */
export const Dancer: React.FC<DancerProps> = ({ x, colors: [main, second], scale = 1 }) => (
  <g transform={`translate(${x} 358) scale(${scale})`} strokeLinecap="round" strokeLinejoin="round">
    <g data-dancer="">
      <path d="m-8-2 4-24M12-2 6-26" stroke={INK} strokeWidth="9" />
      <path d="m-8-2 4-24M12-2 6-26" stroke={COLORS[second]} strokeWidth="5" />
      <path d="M0-62 22-22h-44Z" fill={COLORS[main]} stroke={INK} strokeWidth="3" />
      <path d="m-8-46-18-18M8-46l18-18" stroke={INK} strokeWidth="9" />
      <path d="m-8-46-18-18M8-46l18-18" stroke={COLORS[second]} strokeWidth="5" />
      <circle cy="-70" r="12" fill="#a86b44" stroke={INK} strokeWidth="2.500" />
      <path d="M-13-76 0-102l13 26Z" fill={COLORS[second]} stroke={INK} strokeWidth="2.500" />
      <circle cy="-103" r="5" fill={COLORS[main]} stroke={INK} strokeWidth="2" />
      <path d="M-4-71h.100M4-71h.100M-5-65q5 6 10 0" fill="none" stroke={INK} strokeWidth="2.500" />
    </g>
  </g>
);
