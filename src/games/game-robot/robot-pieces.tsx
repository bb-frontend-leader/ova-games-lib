// Los dibujos del tablero: el robot, los obstáculos y las metas. Cada casilla mide 100 y se dibuja desde su centro.

import { useId } from 'react';

import { center, COLS, ROWS, TILE } from './lib/robot';

import type { Cell, Mission, Theme } from './types/types';

import css from './game-robot.module.css';

const INK = '#1e1640';

export const Floor = () => {
  const id = useId();

  return (
    <g>
      <defs>
        <pattern id={id} width={TILE * 2} height={TILE * 2} patternUnits="userSpaceOnUse">
          <rect width={TILE * 2} height={TILE * 2} fill="#ece8fd" />
          <path d={`M${TILE} 0h${TILE}v${TILE}H${TILE}zM0 ${TILE}h${TILE}v${TILE}H0z`} fill="#dcd5f8" />
        </pattern>
      </defs>
      <rect width={COLS * TILE} height={ROWS * TILE} fill={`url(#${id})`} />
      <path
        className={css.grid}
        d={[
          ...Array.from({ length: COLS + 1 }, (_, i) => `M${i * TILE} 0v${ROWS * TILE}`),
          ...Array.from({ length: ROWS + 1 }, (_, i) => `M0 ${i * TILE}h${COLS * TILE}`)
        ].join('')}
      />
    </g>
  );
};

/** Lo que carga el robot según la misión. */
const Cargo = ({ theme }: { theme: Theme }) => {
  if (theme === 'coffee')
    return (
      <g stroke={INK} strokeWidth="2.5">
        <path d="M-12 -9q12-7 24 0q5 14-2 20h-20q-7-6-2-20z" fill="#b9813f" />
        <ellipse cy="3" rx="4" ry="6" fill="#5a3113" />
      </g>
    );
  if (theme === 'flowers')
    return (
      <path d="M0-13C7-3 11 2 11 7a11 11 0 1 1-22 0c0-5 4-10 11-20z" fill="#2f8fe0" stroke={INK} strokeWidth="2.5" />
    );
  if (theme === 'library')
    return (
      <g stroke={INK} strokeWidth="2.5">
        <rect x="-13" y="-10" width="26" height="22" rx="2" fill="#d8465f" />
        <path d="M-6-10v22" />
      </g>
    );
  if (theme === 'hospital')
    return (
      <g stroke={INK} strokeWidth="2.5">
        <rect x="-13" y="-11" width="26" height="23" rx="4" fill="#ffffff" />
        <path d="M-3-6h6v5h5v6h-5v5h-6v-5h-5v-6h5z" fill="#14935c" stroke="none" />
      </g>
    );

  return (
    <g stroke={INK} strokeWidth="2.5">
      <rect x="-10" y="-9" width="20" height="21" rx="3" fill="#ffd23f" />
      <rect x="-4" y="-14" width="8" height="5" fill="#ffd23f" />
      <path d="M2-5l-7 9h5l-2 6 7-9H0z" fill={INK} stroke="none" />
    </g>
  );
};

/** El robot visto desde arriba, mirando hacia arriba. El pico amarillo marca el frente. */
export const Robot = ({ theme }: { theme: Theme }) => (
  <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
    <ellipse cy="5" rx="40" ry="36" fill="rgb(30 22 64 / 0.22)" stroke="none" />
    {/* Orugas */}
    <rect x="-39" y="-24" width="15" height="56" rx="6" fill="#3a2f6e" />
    <rect x="24" y="-24" width="15" height="56" rx="6" fill="#3a2f6e" />
    <path d="M-38-12h13M-38 2h13M-38 16h13M25-12h13M25 2h13M25 16h13" stroke="#8f82cf" strokeWidth="3" />
    {/* Frente */}
    <path d="M-13-31L0-46l13 15z" fill="#ffd23f" />
    <rect x="-29" y="-32" width="58" height="66" rx="18" fill="#ffffff" />
    <rect x="-21" y="-25" width="42" height="21" rx="9" fill="#231a4d" />
    <circle cx="-9" cy="-15" r="5" fill="#5ee6b5" stroke="none" />
    <circle cx="9" cy="-15" r="5" fill="#5ee6b5" stroke="none" />
    <g transform="translate(0 14) scale(0.92)">
      <Cargo theme={theme} />
    </g>
  </g>
);

/** Un obstáculo. */
export const Wall = ({ theme }: { theme: Theme }) => {
  const art = () => {
    if (theme === 'coffee')
      return (
        <>
          <path d="M-36 2q18-14 36 0q8 22-3 34h-30q-11-12-3-34z" fill="#a8702f" />
          <path d="M2 2q18-14 36 0q8 22-3 34H5Q-6 24 2 2z" fill="#b9813f" />
          <path d="M-18-34q18-14 36 0q8 22-3 34h-30q-11-12-3-34z" fill="#cb9450" />
          <ellipse cy="-18" rx="7" ry="10" fill="#5a3113" />
          <path d="M0-27q-5 9 0 18" fill="none" stroke="#e8c08a" />
        </>
      );
    if (theme === 'flowers')
      return (
        <>
          <rect x="-36" y="-6" width="72" height="40" rx="4" fill="#a96b35" />
          <path d="M-36 8h72M-36 21h72" fill="none" />
          {[
            [-22, -16, '#e6407a'],
            [0, -24, '#ffd23f'],
            [22, -15, '#8d6bff']
          ].map(([x, y, fill]) => (
            <g key={String(x)} transform={`translate(${x} ${y})`}>
              <circle r="14" fill={String(fill)} />
              <circle r="5" fill="#fff4c9" />
            </g>
          ))}
        </>
      );
    if (theme === 'library')
      return (
        <>
          <rect x="-34" y="14" width="66" height="20" rx="3" fill="#2f6fe4" />
          <rect x="-28" y="-6" width="64" height="20" rx="3" fill="#d8465f" />
          <rect x="-34" y="-26" width="60" height="20" rx="3" fill="#14935c" />
          <path d="M-22 14v20M24-6v20M-22-26v20" fill="none" stroke="#fff4c9" />
        </>
      );
    if (theme === 'hospital')
      return (
        <>
          <rect x="-32" y="-30" width="64" height="52" rx="7" fill="#c9d6e4" />
          <path d="M-32-12h64M-32 6h64" fill="none" />
          <circle cx="-20" cy="30" r="8" fill="#3a2f6e" />
          <circle cx="20" cy="30" r="8" fill="#3a2f6e" />
          <path d="M-4-27h8v6h6v6H4v-1h-8v1h-6v-6h6z" fill="#14935c" stroke="none" />
        </>
      );

    return (
      <>
        <rect x="-34" y="-28" width="68" height="60" rx="5" fill="#d39a58" />
        <path d="M-9-28h18v22H-9z" fill="#f2d59b" />
        <path d="M-24 16h20M-24 24h13" fill="none" />
      </>
    );
  };

  return (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <ellipse cy="33" rx="40" ry="9" fill="rgb(30 22 64 / 0.2)" stroke="none" />
      {art()}
    </g>
  );
};

/** La meta: antes de llegar y ya cumplida. */
export const Goal = ({ theme, done = false }: { theme: Theme; done?: boolean }) => {
  const art = () => {
    if (theme === 'coffee')
      return (
        <>
          <rect x="-30" y="8" width="60" height="24" rx="5" fill="#8b97ad" />
          <rect x="-36" y="-2" width="72" height="11" rx="4" fill="#c9d6e4" />
          <circle cy="20" r="8" fill="#ffffff" />
          <path d={done ? 'M0 20l6-4' : 'M0 20l-6-4'} fill="none" />
          {done && <path d="M-18-26q18-12 36 0q7 18-3 25h-30q-10-7-3-25z" fill="#b9813f" />}
        </>
      );
    if (theme === 'flowers')
      return (
        <>
          <path d="M-22 6h44l-7 28h-30z" fill="#d5653a" />
          <rect x="-26" y="0" width="52" height="9" rx="3" fill="#e2774b" />
          {done ? (
            <>
              <path d="M0 0v-24M0-8q-18 0-20-14q18-2 20 14M0-12q18 0 20-14q-18-2-20 14" fill="#2fb36a" />
              <circle cy="-28" r="11" fill="#e6407a" />
              <circle cy="-28" r="4" fill="#fff4c9" />
            </>
          ) : (
            <path d="M0 0q-2-22 16-22M10-20q10-2 12 10q-12 2-12-10M0-6q-14-2-18 6q12 8 18-6" fill="#a98d4f" />
          )}
        </>
      );
    if (theme === 'library')
      return (
        <>
          <rect x="-36" y="-30" width="72" height="62" rx="4" fill="#8a5428" />
          <rect x="-28" y="-22" width="56" height="46" fill="#4d2c12" />
          <rect x="-25" y="-16" width="11" height="40" fill="#14935c" />
          <rect x="-13" y="-10" width="10" height="34" fill="#ffd23f" />
          <rect x="14" y="-14" width="11" height="38" fill="#2f6fe4" />
          {done ? (
            <rect x="-1" y="-18" width="13" height="42" fill="#d8465f" />
          ) : (
            <rect x="-1" y="-18" width="13" height="42" fill="none" stroke="#fff4c9" strokeDasharray="5 5" />
          )}
        </>
      );
    if (theme === 'hospital')
      return (
        <>
          <rect x="-34" y="-30" width="68" height="62" rx="8" fill="#ffffff" />
          <path d="M-9-22h18v14h14V8H9v14H-9V8h-14V-8h14z" fill={done ? '#14935c' : '#9fb4c9'} />
        </>
      );

    return (
      <>
        <rect x="-20" y="-24" width="40" height="54" rx="7" fill="#ffffff" />
        <rect x="-9" y="-33" width="18" height="9" rx="2" fill="#ffffff" />
        <rect x="-13" y={done ? -17 : 13} width="26" height={done ? 40 : 10} rx="3" fill="#2fb36a" />
        <path d="M5-14l-16 21h10l-4 15 17-22H2z" fill="#ffd23f" />
      </>
    );
  };

  return (
    <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
      {art()}
    </g>
  );
};

/** El suelo marcado de la meta. */
export const Pad = ({ done }: { done?: boolean }) => (
  <g className={css.pad} data-done={done || undefined}>
    <rect x="-44" y="-44" width="88" height="88" rx="20" />
  </g>
);

/** El recorrido en miniatura, para el informe. */
export const MiniMap = ({ mission, route }: { mission: Mission; route: Cell[] }) => {
  const start = center(mission.start);
  const goal = center(mission.goal);

  return (
    <svg className={css.minimap} viewBox={`-6 -6 ${COLS * TILE + 12} ${ROWS * TILE + 12}`} aria-hidden="true">
      <rect
        x="-3"
        y="-3"
        width={COLS * TILE + 6}
        height={ROWS * TILE + 6}
        rx="18"
        fill="#ece8fd"
        stroke={INK}
        strokeWidth="6"
      />
      {mission.walls.map((wall) => {
        const { x, y } = center(wall);

        return <rect key={`${x}-${y}`} x={x - 32} y={y - 32} width="64" height="64" rx="12" fill="#8a7fc4" />;
      })}
      <polyline
        points={route.map((cell) => `${center(cell).x},${center(cell).y}`).join(' ')}
        fill="none"
        stroke="#5b2bd1"
        strokeWidth="20"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={start.x} cy={start.y} r="22" fill="#ffffff" stroke={INK} strokeWidth="8" />
      <g transform={`translate(${goal.x} ${goal.y})`}>
        <Goal theme={mission.theme} done />
      </g>
    </svg>
  );
};
