/** Los ciclistas y el paisaje de la carretera. Todo es decorativo: la carrera va escrita en la clasificación. */
import { JERSEY } from './lib/constant';
import { SLOPE } from './lib/road';

import type { MoveId, RiderId, Terrain } from './types/types';

const INK = '#14233b';
const SKIN: Record<RiderId, string> = { me: '#b9784c', gacela: '#8d5a38', puma: '#d49a6a', flecha: '#a86b44' };

const Wheel: React.FC<{ x: number; flat?: boolean }> = ({ x, flat }) => (
  <g transform={`translate(${x} ${flat ? -13 : -17})`}>
    <ellipse
      rx={flat ? 17 : 16}
      ry={flat ? 11 : 16}
      fill="#ffffff"
      fillOpacity="0.35"
      stroke={flat ? '#9c2014' : INK}
      strokeWidth="5"
    />
    <g data-wheel="">
      <path d="M-13 0h26M0-13v26M-9-9 9 9M-9 9 9-9" stroke="#51627f" strokeWidth="1.500" />
    </g>
    <circle r="2.500" fill={INK} />
  </g>
);

interface CyclistProps {
  rider: RiderId;
  tag: string;
  move?: MoveId;
  /** Llanta pinchada. */
  flat?: boolean;
  cheer?: boolean;
}

/** Un ciclista mirando a la derecha; el origen está en el suelo, entre las dos ruedas. */
export const Cyclist: React.FC<CyclistProps> = ({ rider, tag, move, flat, cheer }) => {
  const jersey = JERSEY[rider];
  const skin = SKIN[rider];

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="2" cy="0" rx="44" ry="5" fill="#000000" opacity="0.25" />
      {move === 'attack' && (
        <path data-speed="" d="M-52-56h-26M-56-40h-34M-50-24h-22" stroke="#ffffff" strokeWidth="4" fill="none" />
      )}
      <Wheel x={-25} flat={flat} />
      <Wheel x={27} />
      {flat && (
        <g data-puff="">
          <path
            d="m-52-30-6 8-12-3 6 10-11 8 14 1-2 13 10-9 8 9 1-13-8-3 7-9Z"
            fill="#ffffff"
            stroke="#9c2014"
            strokeWidth="2.500"
          />
          <path d="M-72-34-80-42M-76-12h-12M-60-42l-3-11" stroke="#9c2014" strokeWidth="4" fill="none" />
        </g>
      )}
      {/* Pierna de atrás */}
      <g data-leg="b" fill="none" stroke="#0c1628" strokeWidth="7">
        <path d="M-9-43 9-32 5-13" />
      </g>
      <path
        d="M-25-17-3-18-11-40M-3-18 19-39-11-37-25-17M27-17 19-39 18-45h8"
        fill="none"
        stroke={jersey}
        strokeWidth="4.500"
      />
      <path d="M-25-17-3-18-11-40M-3-18 19-39-11-37" fill="none" stroke={INK} strokeWidth="1.500" />
      <path d="M-16-41h11" stroke={INK} strokeWidth="5" />
      <circle cx="-3" cy="-18" r="5" fill={INK} />
      {/* Pierna de adelante */}
      <g data-leg="a" fill="none">
        <path d="M-9-43 3-27-9-19" stroke={INK} strokeWidth="10" />
        <path d="M-9-43 3-27-9-19" stroke="#24344f" strokeWidth="7" />
      </g>
      {cheer ? (
        <g fill="none">
          <path d="M-9-44-1-70" stroke={INK} strokeWidth="18" />
          <path d="M-9-44-1-70" stroke={jersey} strokeWidth="14" />
          <path d="M-3-68-22-90M0-68 20-90" stroke={INK} strokeWidth="9" />
          <path d="M-3-68-22-90M0-68 20-90" stroke={skin} strokeWidth="5" />
          <circle cx="1" cy="-82" r="10" fill={skin} stroke={INK} strokeWidth="2" />
          <path d="M-9-84q1-12 12-11t9 9q-11-3-21 2Z" fill={jersey} stroke={INK} strokeWidth="2" />
          <path d="M-2-79q4 4 8 0" stroke={INK} strokeWidth="2" />
        </g>
      ) : (
        <g fill="none">
          <path d="M-9-44 10-59" stroke={INK} strokeWidth="18" />
          <path d="M-9-44 10-59" stroke={jersey} strokeWidth="14" />
          <path d="M8-58 17-48 23-45" stroke={INK} strokeWidth="9" />
          <path d="M8-58 17-48 23-45" stroke={skin} strokeWidth="5" />
          <circle cx="19" cy="-68" r="10" fill={skin} stroke={INK} strokeWidth="2" />
          <path d="M8-69q0-12 12-12t11 10q-11-4-23 2Z" fill={jersey} stroke={INK} strokeWidth="2" />
          <path d="M24-68h.100" stroke={INK} strokeWidth="3.500" />
        </g>
      )}
      {/* La etiqueta distingue a cada quien sin depender del color */}
      <g transform="translate(4 -106)">
        <rect
          x={tag.length > 1 ? -17 : -12}
          y="-11"
          width={tag.length > 1 ? 34 : 24}
          height="22"
          rx="7"
          fill={rider === 'me' ? INK : '#ffffff'}
          stroke={rider === 'me' ? '#ffd400' : jersey}
          strokeWidth="3"
        />
        <text y="5" textAnchor="middle" fontSize="14" fontWeight="900" fill={rider === 'me' ? '#ffd400' : INK}>
          {tag}
        </text>
      </g>
    </g>
  );
};

/** Un frailejón, la planta de las montañas altas. */
const Frailejon: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`} stroke="#1f4a2a" strokeWidth="2" strokeLinejoin="round">
    <path d="M-5 0V-22h10V0Z" fill="#8a6a45" />
    <path d="M0-22-22-30-12-33-20-46-6-39-4-54 2-40 12-52 9-37 24-40 13-29 22-24Z" fill="#a9c98a" />
    <circle cx="-3" cy="-47" r="3" fill="#ffd400" />
    <circle cx="10" cy="-45" r="3" fill="#ffd400" />
  </g>
);

/** Largo (en unidades de la escena) con el que se repiten las plantas de la orilla. */
const PERIOD = 200;

/** El cielo, las montañas, la calzada inclinada y las plantas de la orilla. */
export const Scenery: React.FC<{ terrain: Terrain }> = ({ terrain }) => {
  const [left, right] = SLOPE[terrain];
  const tilt = (Math.atan2(right - left, 600) * 180) / Math.PI;

  return (
    <g>
      <path d="M-10-60h620v370H-10Z" fill="#9fd8f5" />
      <circle cx="92" cy="52" r="26" fill="#ffe27a" />
      <path d="M-10 170 80 66l62 62 76-98 98 112 64-66 94 96 62-58 84 66v130H-10Z" fill="#6f9fbe" />
      <path d="m218 30-24 31 15-6 10 12 12-12 14 5Z" fill="#ffffff" />
      <path d="M-10 210Q70 120 170 172Q270 110 360 176Q470 110 610 180V310H-10Z" fill="#4d9a5b" />
      <path d={`M-10 ${left - 26}L610 ${right - 26}V310H-10Z`} fill="#2f7b43" />
      {/* Plantas de la orilla: siguen la pendiente y pasan al pedalear */}
      <g transform={`translate(0 ${left - 28}) rotate(${tilt})`}>
        <g data-roadside="">
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={`translate(${(i - 1) * PERIOD} 0)`}>
              <Frailejon x={40} y={0} size={0.8} />
              <Frailejon x={78} y={-2} size={0.5} />
              <path d="M140 0v-26" stroke="#ffffff" strokeWidth="5" />
              <path d="M140-14v-6" stroke="#e5392d" strokeWidth="5" />
            </g>
          ))}
        </g>
      </g>
      {/* Calzada */}
      <path d={`M-10 ${left - 28}L610 ${right - 28}V${right + 46}L-10 ${left + 46}Z`} fill="#55606f" />
      <path
        d={`M-10 ${left - 25}L610 ${right - 25}M-10 ${left + 43}L610 ${right + 43}`}
        stroke="#f4f6f8"
        strokeWidth="4"
      />
      <path
        data-lane=""
        d={`M-10 ${left + 9}L610 ${right + 9}`}
        stroke="#ffd400"
        strokeWidth="4"
        strokeDasharray="26 24"
      />
      <path d={`M-10 ${left + 48}L610 ${right + 48}V310H-10Z`} fill="#256635" />
    </g>
  );
};
