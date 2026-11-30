import { BALL, capHeight, FLOOR, TOWER } from './lib/geometry';

import type { Height } from './types/types';

const INK = '#1f1a2e';
const CAPS = ['#e63946', '#ffcf33', '#2a9d8f', '#4a6fe3', '#f77f00', '#8e5bd9'];

/** La cuadra al atardecer: montañas, casas y la calle. */
export const Street: React.FC = () => (
  <g>
    <path d="M-80-80h760v400H-80Z" fill="#ffc7a1" />
    <path d="M-80-80h760v150H-80Z" fill="#ff9f8a" />
    <circle cx="330" cy="150" r="46" fill="#ffe08a" />
    <path d="M-80 200 40 110l90 70 100-96 130 108 90-72 110 84 90-60 90 70v100H-80Z" fill="#9a6fa8" />
    {/* Casas */}
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <path d="M-40 292V196h130v96Z" fill="#f4e0b8" />
      <path d="M-50 198 25 158l80 40Z" fill="#b5543b" />
      <path d="M150 292v-76h120v76Z" fill="#8fd0c6" />
      <path d="M142 218h136v-18H142Z" fill="#3e7f86" />
      <path d="M330 292V182h108v110Z" fill="#f2a58e" />
      <path d="M322 184l62-34 62 34Z" fill="#7a3f55" />
      <path d="M500 292v-92h140v92Z" fill="#c8d98f" />
      <path d="M492 202h156v-18H492Z" fill="#6f8c3e" />
      <path d="M10 292v-52h30v52M185 292v-46h28v46M365 292v-54h30v54M540 292v-50h30v50" fill="#6b4a3a" />
      <path
        d="M54 216h24v24H54ZM230 232h26v24h-26ZM344 204h22v22h-22ZM404 204h22v22h-22ZM590 222h26v24h-26Z"
        fill="#fff3c4"
      />
    </g>
    <path d="M-80 96Q300 130 680 90" fill="none" stroke={INK} strokeWidth={1.5} opacity={0.6} />
    <path d="M-80 292h760v26H-80Z" fill="#c9bfb0" />
    <path d="M-80 316h760v140H-80Z" fill="#5d5a68" />
    <path d="M-80 366h760" fill="none" stroke="#ffd23f" strokeWidth={5} strokeDasharray="34 22" />
    <ellipse cx={TOWER.x} cy={FLOOR + 3} rx="54" ry="9" fill="none" stroke="#ffffff" strokeWidth={2.5} />
  </g>
);

/** Una tapa vista de lado, con el borde dentado. */
const Cap: React.FC<{ x: number; y: number; height: number; color: string }> = ({ x, y, height, color }) => {
  const half = TOWER.width / 2;
  const teeth = Array.from({ length: 10 }, (_, i) => `L${x + half - 3 - i * 6} ${y}L${x + half - 6 - i * 6} ${y - 3}`);

  return (
    <g stroke={INK} strokeWidth={1.8} strokeLinejoin="round">
      <path d={`M${x - half} ${y - 3}V${y - height}h${TOWER.width}v${height - 3}${teeth.join('')}Z`} fill={color} />
      <path d={`M${x - half + 7} ${y - height + 3}h${TOWER.width - 14}`} stroke="#ffffff" opacity={0.65} />
    </g>
  );
};

/** La torre: las tapas puestas y, punteado, hasta dónde debe llegar. */
export const Tower: React.FC<{ stacked: number; total: number; fresh: number }> = ({ stacked, total, fresh }) => {
  const height = capHeight(total);

  return (
    <g data-tower={stacked}>
      <path
        d={`M${TOWER.x - 32} ${FLOOR}V${FLOOR - height * total - 2}h64V${FLOOR}`}
        fill="none"
        stroke="#ffffff"
        strokeWidth={2}
        strokeDasharray="5 6"
        opacity={0.8}
      />
      {Array.from({ length: stacked }, (_, i) => (
        // Las recién puestas caen desde arriba
        <g
          key={i}
          data-cap={i >= stacked - fresh ? 'new' : ''}
          style={{ animationDelay: `${Math.max(0, i - (stacked - fresh)) * 0.12}s` }}
        >
          <Cap x={TOWER.x} y={FLOOR - i * height} height={height} color={CAPS[i % CAPS.length]} />
        </g>
      ))}
    </g>
  );
};

/** Las tapas que quedaron en el suelo. */
export const Fallen: React.FC<{ count: number }> = ({ count }) => (
  <g data-fallen={count} stroke={INK} strokeWidth={1.8}>
    {Array.from({ length: Math.min(count, 6) }, (_, i) => (
      <g key={i} transform={`translate(${148 + (i % 3) * 13 - Math.floor(i / 3) * 6} ${356 + Math.floor(i / 3) * 12})`}>
        <ellipse rx="13" ry="6" fill={CAPS[(i + 2) % CAPS.length]} />
        <ellipse rx="7" ry="2.5" fill="#ffffff" opacity={0.6} stroke="none" />
      </g>
    ))}
  </g>
);

/** La tapa que se escapa al fallar una respuesta. */
export const Slipped: React.FC = () => (
  <g transform="translate(262 336)">
    <g data-slipped="">
      <circle r="12" fill={CAPS[0]} stroke={INK} strokeWidth={2} />
      <circle r="5" fill="none" stroke="#ffffff" strokeWidth={2} strokeDasharray="6 4" />
    </g>
  </g>
);

export const Ball: React.FC = () => (
  <g stroke={INK} strokeWidth={2.5}>
    <circle r={BALL} fill="#2f6fe0" />
    <path d="M-16-5Q0 6 16-5M-13 11Q0 3 13 11" fill="none" stroke="#ffffff" strokeWidth={3} />
    <circle cx="-6" cy="-8" r="3.5" fill="#ffffff" stroke="none" />
  </g>
);

const LIMB = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** Brazos y piernas: un trazo oscuro debajo hace de contorno. */
const Limb: React.FC<{ d: string; color: string; width?: number }> = ({ d, color, width = 11 }) => (
  <>
    <path d={d} {...LIMB} stroke={INK} strokeWidth={width + 5} />
    <path d={d} {...LIMB} stroke={color} strokeWidth={width} />
  </>
);

export type Pose = 'stand' | 'duck' | 'catch' | 'jump' | 'hit' | 'cheer' | 'oops';

const SKIN = '#b9774e';
const THROWER_SKIN = '#a8683f';
const SHORTS = '#27335c';

const BODY: Record<Pose, { legs: string[]; arms: string[] }> = {
  stand: { legs: ['M-10-60-18-4', 'M10-60 18-4'], arms: ['M-16-110-30-74', 'M16-110 38-84'] },
  duck: { legs: ['M-12-30-34-20-18-4', 'M12-30 32-22 20-4'], arms: ['M-18-62-38-34', 'M18-62 40-40'] },
  catch: { legs: ['M-10-60-22-4', 'M10-60 20-4'], arms: ['M-14-108 18-80 30-88', 'M16-112 32-106'] },
  jump: { legs: ['M-10-60-32-42-18-24', 'M10-60 28-40 42-28'], arms: ['M-16-112-42-146', 'M16-112 42-146'] },
  hit: { legs: ['M-10-60-26-4', 'M10-60 28-18'], arms: ['M-16-110-46-128', 'M16-110 44-142'] },
  cheer: { legs: ['M-10-60-22-4', 'M10-60 22-4'], arms: ['M-16-112-36-160', 'M16-112 36-160'] },
  oops: { legs: ['M-10-60-18-4', 'M10-60 18-4'], arms: ['M-16-110-30-74', 'M16-110 42-150 18-170'] }
};

/** Quien juega, con los pies en el origen y mirando a la derecha. */
export const Runner: React.FC<{ pose: Pose }> = ({ pose }) => {
  const low = pose === 'duck';
  const head = low ? { x: 4, y: -84, r: 26 } : { x: 0, y: -148, r: 28 };
  const { legs, arms } = BODY[pose];

  return (
    <g data-runner={pose} transform={pose === 'hit' ? 'rotate(-15)' : undefined}>
      {legs.map((d) => (
        <Limb key={d} d={d} color={SKIN} />
      ))}
      <Limb d={arms[0]} color={SKIN} width={9} />
      <path
        d={low ? 'M-24-66h48l4 40h-56Z' : 'M-22-122q22-10 44 0l4 66h-52Z'}
        fill="#ffcf33"
        stroke={INK}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />
      <path d={low ? 'M-28-38h56v14h-56Z' : 'M-26-70h52v16h-52Z'} fill={SHORTS} stroke={INK} strokeWidth={2.5} />
      <g transform={`translate(${head.x} ${head.y})`} stroke={INK} strokeWidth={2.8} strokeLinecap="round">
        <circle r={head.r} fill={SKIN} />
        <path d="M-28-2Q-30-34 4-31 30-30 27-8 12-10 6-18-6-4-28-2Z" fill="#241611" />
        {pose === 'hit' ? (
          <path d="m2-7 9 5-9 5M27-6l-9 5 9 5M4 15q4-6 8 0t8 0" fill="none" />
        ) : pose === 'cheer' ? (
          <path d="M3-2q5-8 10 0M18-1q4-7 8 0M5 9q9 16 18 0Z" fill="#ffffff" />
        ) : (
          <>
            <circle cx="8" cy="-3" r="3.6" fill={INK} stroke="none" />
            <circle cx="21" cy="-2" r="3.6" fill={INK} stroke="none" />
            {pose === 'oops' ? (
              <ellipse cx="14" cy="13" rx="5" ry="7" fill="#6b2a1c" />
            ) : (
              <path d="M8 12q7 4 13 0" fill="none" />
            )}
          </>
        )}
      </g>
      <Limb d={arms[1]} color={SKIN} width={9} />
    </g>
  );
};

export type ThrowerPose = Height | 'idle' | 'follow' | 'sad';

const ARM: Record<ThrowerPose, string> = {
  idle: 'M-12-112-34-84-30-62',
  high: 'M-12-112-52-150-54-206',
  chest: 'M-12-112-40-100-68-104',
  low: 'M-12-112-30-76-54-44',
  follow: 'M-12-112-44-96-62-76',
  sad: 'M-12-112-24-70-22-50'
};

/** Cómo inclina la cabeza y mueve las pupilas según hacia dónde mira. */
const GAZE: Record<Height, { tilt: number; x: number; y: number; angle: number }> = {
  high: { tilt: 22, x: -3, y: -3.5, angle: 205 },
  chest: { tilt: 0, x: -4, y: 0, angle: 180 },
  low: { tilt: -22, x: -3, y: 3.5, angle: 150 }
};

/** El ponchador, con los pies en el origen y mirando a la izquierda. `look` solo mientras apunta. */
export const Thrower: React.FC<{ pose: ThrowerPose; look?: Height }> = ({ pose, look }) => {
  const gaze = look ? GAZE[look] : null;
  const sad = pose === 'sad';
  const rad = gaze ? (gaze.angle * Math.PI) / 180 : 0;

  return (
    <g data-thrower={pose} data-look={look}>
      <Limb d="M-12-60-28-4" color={THROWER_SKIN} />
      <Limb d="M12-60 24-4" color={THROWER_SKIN} />
      <Limb d="M14-112 34-76" color={THROWER_SKIN} width={9} />
      <path d="M-22-122q22-10 44 0l5 66h-54Z" fill="#e63946" stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />
      <path d="M-27-70h54v17h-54Z" fill="#1d2330" stroke={INK} strokeWidth={2.5} />
      <g transform={`rotate(${sad ? -18 : (gaze?.tilt ?? 0)} 0 -128)`} stroke={INK} strokeWidth={2.8}>
        <circle cy="-154" r="30" fill={THROWER_SKIN} />
        <path d="M30-156q4-34-30-34-26 0-30 22l-14 2q10 10 22 4 20-2 28-12 4 22 24 18Z" fill="#1d2330" />
        <circle cx="-17" cy="-156" r="8" fill="#ffffff" />
        <circle cx="2" cy="-156" r="7" fill="#ffffff" />
        <circle cx={-17 + (gaze?.x ?? -2)} cy={-156 + (gaze?.y ?? (sad ? 3 : 0))} r="4" fill={INK} stroke="none" />
        <circle cx={2 + (gaze?.x ?? -2)} cy={-156 + (gaze?.y ?? (sad ? 3 : 0))} r="3.6" fill={INK} stroke="none" />
        <path d={sad ? 'M-20-134q9-8 18 0' : 'M-20-138q9 7 18 0'} fill="none" strokeLinecap="round" />
      </g>
      <Limb d={ARM[pose]} color={THROWER_SKIN} width={9} />
      {gaze && (
        // La mirada: puntos que salen de los ojos
        <g data-gaze={look}>
          {[40, 56, 72].map((reach) => (
            <circle
              key={reach}
              cx={-14 + reach * Math.cos(rad)}
              cy={-157 + reach * Math.sin(rad)}
              r={reach / 14}
              fill="#ffffff"
              stroke={INK}
              strokeWidth={2}
            />
          ))}
        </g>
      )}
    </g>
  );
};

/** Quienes miran desde la acera. */
export const Mate: React.FC<{ x: number; shirt: string; cheer: boolean }> = ({ x, shirt, cheer }) => (
  <g transform={`translate(${x} 318) scale(0.8)`}>
    <g data-mate={cheer || undefined}>
      <Limb d="M-8-44-12-2" color={SKIN} width={8} />
      <Limb d="M8-44 12-2" color={SKIN} width={8} />
      <Limb d={cheer ? 'M-14-80-30-116' : 'M-14-80-24-48'} color={SKIN} width={7} />
      <Limb d={cheer ? 'M14-80 30-116' : 'M14-80 24-48'} color={SKIN} width={7} />
      <path d="M-16-90h32l5 48h-42Z" fill={shirt} stroke={INK} strokeWidth={2.8} />
      <g stroke={INK} strokeWidth={2.8}>
        <circle cy="-108" r="20" fill="#c98a60" />
        <path d="M-20-110q-2-26 20-23 22-3 20 23-10-4-14-12-10 12-26 12Z" fill="#3a2314" />
        <circle cx="-7" cy="-107" r="2.4" fill={INK} stroke="none" />
        <circle cx="7" cy="-107" r="2.4" fill={INK} stroke="none" />
        <path d={cheer ? 'M-8-99q8 13 16 0Z' : 'M-6-97q6 4 12 0'} fill={cheer ? '#ffffff' : 'none'} />
      </g>
    </g>
  </g>
);
