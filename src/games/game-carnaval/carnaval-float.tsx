/** La carroza de la guacamaya, pieza por pieza. Es decorativa: el estado de cada pieza va escrito en sus botones. */
import { useId } from 'react';

import { COLORS, PAPER } from './lib/constant';
import { BRUSH, SPARKLES } from './lib/geometry';

import type { ColorId, Paint, PartId } from './types/types';

import css from './game-carnaval.module.css';

const INK = '#33163f';
const SHADE = 'rgb(40 10 50 / 0.28)';

/** Los rayos del sol: puntas largas y cortas alrededor del centro. */
const SUN = Array.from({ length: 28 }, (_, i) => {
  const angle = (i * Math.PI) / 14 - Math.PI / 2;
  const radius = i % 2 ? 92 : 118;

  return `${(300 + Math.cos(angle) * radius).toFixed(1)},${(135 + Math.sin(angle) * radius).toFixed(1)}`;
}).join(' ');

const SKIRT = `M96 268H504L492 300${Array.from({ length: 12 }, (_, i) => {
  const x = 492 - i * 32;

  return `Q${x - 16} 316 ${x - 32} 300`;
}).join('')}Z`;

const FLOWERS: [number, number][] = [
  [136, 252],
  [196, 254],
  [404, 254],
  [464, 252]
];

const WHEELS = [170, 430];

/** El contorno de cada pieza: toma el color del grupo que lo envuelve. */
const SHAPES: Record<PartId, React.ReactNode> = {
  sun: <polygon points={SUN} />,
  crest: (
    <path d="M272 78C250 58 250 40 258 26C268 44 276 48 282 52C276 34 284 18 298 8C298 30 304 40 310 46C312 28 326 18 344 14C334 30 334 44 332 56C344 46 356 44 366 48C350 58 340 70 330 82Z" />
  ),
  beak: (
    <path d="M283 106C290 96 310 96 317 106C324 126 316 146 297 154C304 140 300 132 291 130C282 126 280 116 283 106Z" />
  ),
  body: (
    <>
      <path d="M300 112C336 112 352 144 352 178C352 216 328 240 300 240S248 216 248 178C248 144 264 112 300 112Z" />
      <circle cx="300" cy="99" r="39" />
    </>
  ),
  chest: <ellipse cx="300" cy="192" rx="30" ry="38" />,
  wingL: (
    <path d="M264 138C222 98 170 90 114 94C138 110 140 118 124 130C148 134 154 144 136 158C164 160 170 168 156 186C184 180 196 188 190 206C218 194 244 196 264 208Z" />
  ),
  wingR: (
    <path d="M336 138C378 98 430 90 486 94C462 110 460 118 476 130C452 134 446 144 464 158C436 160 430 168 444 186C416 180 404 188 410 206C382 194 356 196 336 208Z" />
  ),
  tail: (
    <path d="M270 214Q250 250 220 266L254 262L260 282L282 264L300 286L318 264L340 282L346 262L380 266Q350 250 330 214Z" />
  ),
  flags: (
    <>
      <path d="M104 146L56 161L104 176ZM104 182L66 194L104 207Z" />
      <path d="M496 146L544 161L496 176ZM496 182L534 194L496 207Z" />
    </>
  ),
  flowers: (
    <>
      {FLOWERS.map(([x, y]) => (
        <g key={x}>
          {Array.from({ length: 6 }, (_, i) => (
            <circle
              key={i}
              cx={x + Math.cos((i * Math.PI) / 3) * 11}
              cy={y + Math.sin((i * Math.PI) / 3) * 11}
              r="8.500"
            />
          ))}
        </g>
      ))}
    </>
  ),
  skirt: <path d={SKIRT} />,
  wheels: (
    <>
      {WHEELS.map((x) => (
        <circle key={x} cx={x} cy="320" r="22" />
      ))}
    </>
  )
};

/** Los detalles que van encima del color de cada pieza. */
const DETAILS: Partial<Record<PartId, React.ReactNode>> = {
  sun: <circle cx="300" cy="135" r="74" fill="none" stroke={SHADE} strokeWidth="6" strokeDasharray="4 10" />,
  crest: <path d="M284 70Q268 52 262 40M300 62Q294 40 297 24M316 68Q324 42 338 28" />,
  beak: <path d="M290 108Q306 112 308 128" />,
  wingL: <path d="M258 150C222 124 188 112 142 106M258 170C224 150 196 142 156 140M258 190C228 174 206 170 176 172" />,
  wingR: <path d="M342 150C378 124 412 112 458 106M342 170C376 150 404 142 444 140M342 190C372 174 394 170 424 172" />,
  tail: <path d="M276 236L246 262M292 240L276 272M308 240L324 272M324 236L354 262" />,
  chest: <path d="M284 180q16 10 32 0M286 198q14 9 28 0M290 214q10 7 20 0" />,
  flowers: (
    <>
      {FLOWERS.map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="6" fill="#5a2a05" />
      ))}
    </>
  ),
  skirt: (
    <>
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`m${132 + i * 48} 272 10 12-10 12-10-12Z`} fill="rgb(255 255 255 / 0.5)" />
      ))}
    </>
  ),
  wheels: (
    <>
      {WHEELS.map((x) => (
        <g key={x} data-wheel="" style={{ transformOrigin: `${x}px 320px` }}>
          <path d={`M${x - 19} 320h38M${x} 301v38M${x - 13} 307l26 26M${x - 13} 333l26-26`} />
          <circle cx={x} cy="320" r="6" fill="#fff4c2" />
        </g>
      ))}
    </>
  )
};

/** Una chispa de escarcha. */
const Sparkle: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <path
    d={`M${x} ${y - 9}q2 7 9 9q-7 2-9 9q-2-7-9-9q7-2 9-9Z`}
    fill="#ffffff"
    stroke="#8a5a00"
    strokeWidth="1.200"
    data-sparkle=""
  />
);

interface Props {
  paint: Paint;
  /** La pieza que se está pintando: la pintura nueva avanza desde la brocha sobre el color anterior. */
  wiping?: { part: PartId; before?: ColorId };
  /** Las piezas que se pueden tocar. */
  open?: PartId[];
  onPick?: (part: PartId) => void;
}

export const CarnavalFloat: React.FC<Props> = ({ paint, wiping, open, onPick }) => {
  const clipId = useId();

  /** Una pieza con su color, su pintura fresca, sus detalles y su escarcha. */
  const part = (id: PartId) => {
    const coat = paint[id];
    const fresh = wiping?.part === id;
    const color = coat ? COLORS[coat.color] : PAPER;
    const base = fresh ? (wiping.before ? COLORS[wiping.before] : PAPER) : color;
    const pickable = !!open?.includes(id);
    const [x, y] = BRUSH[id].at;

    return (
      <g
        data-part={id}
        data-painted={coat ? coat.color : undefined}
        data-pickable={pickable || undefined}
        className={css.part}
        onClick={pickable ? () => onPick?.(id) : undefined}
      >
        <g fill={base} stroke={INK} strokeWidth="3" strokeLinejoin="round" data-shape="">
          {SHAPES[id]}
        </g>
        {fresh && (
          <>
            <clipPath id={`${clipId}-${id}`}>
              <circle data-wipe="" cx={x} cy={y} r={BRUSH[id].reach} />
            </clipPath>
            <g fill={color} stroke={INK} strokeWidth="3" strokeLinejoin="round" clipPath={`url(#${clipId}-${id})`}>
              {SHAPES[id]}
            </g>
          </>
        )}
        <g fill="none" stroke={SHADE} strokeWidth="3.500" strokeLinecap="round">
          {DETAILS[id]}
        </g>
        {coat?.glitter && !fresh && SPARKLES[id].map(([sx, sy]) => <Sparkle key={`${sx}-${sy}`} x={sx} y={sy} />)}
      </g>
    );
  };

  return (
    <g>
      {part('sun')}
      <path d="M104 262V140M496 262V140" stroke="#7a4a24" strokeWidth="6" strokeLinecap="round" />
      <circle cx="104" cy="138" r="6" fill="#ffd23f" />
      <circle cx="496" cy="138" r="6" fill="#ffd23f" />
      {part('flags')}
      {part('tail')}
      {part('wingL')}
      {part('wingR')}
      {part('body')}
      {part('chest')}
      {part('crest')}
      {/* Cara y patas: siempre iguales */}
      <g pointerEvents="none">
        <ellipse cx="279" cy="93" rx="14" ry="15" fill="#ffffff" stroke={INK} strokeWidth="2" />
        <ellipse cx="321" cy="93" rx="14" ry="15" fill="#ffffff" stroke={INK} strokeWidth="2" />
        <circle cx="281" cy="94" r="6" fill={INK} />
        <circle cx="319" cy="94" r="6" fill={INK} />
        <circle cx="283" cy="92" r="2" fill="#ffffff" />
        <circle cx="321" cy="92" r="2" fill="#ffffff" />
        <path d="M278 232v22m-9 4h18M322 232v22m-9 4h18" stroke="#8a7a8f" strokeWidth="7" strokeLinecap="round" />
      </g>
      {part('beak')}
      <path d="M96 256H504V268H96Z" fill="#a86a3a" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {part('flowers')}
      {part('skirt')}
      {part('wheels')}
    </g>
  );
};
