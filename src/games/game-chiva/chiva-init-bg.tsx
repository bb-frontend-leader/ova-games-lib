import { useId } from 'react';

import css from './game-chiva.module.css';

const FLAGS = ['#ffd23f', '#1d6fd1', '#e63946', '#2a9d4a'];

/** Banderines colgados en curva a la altura `y`. */
const bunting = (y: number, sag: number, offset: number) =>
  Array.from({ length: 11 }, (_, i) => {
    const x = i * 40 - 4;
    const drop = Math.sin((i / 10) * Math.PI) * sag;

    return <path key={`${y}-${i}`} d={`M${x} ${y + drop}h30l-15 28Z`} fill={FLAGS[(i + offset) % FLAGS.length]} />;
  });

/**
 * Fondo de la pantalla de inicio: fiesta de pueblo al atardecer, con banderines y la cordillera. Es decorativo
 * (aria-hidden) y se recorta con `slice` para cubrir cualquier proporción.
 */
export const ChivaInitBg: React.FC = () => {
  const skyId = `chiva-dusk-${useId().replace(/:/g, '')}`;

  return (
    <svg
      className={css['init-bg']}
      viewBox="0 0 400 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#062f3c" />
          <stop offset="0.6" stopColor="#0b5563" />
          <stop offset="1" stopColor="#12706f" />
        </linearGradient>
      </defs>

      <rect width="400" height="600" fill={`url(#${skyId})`} />
      <path d="M0 470 60 410l52 38 70-76 74 82 52-44 92 70v120H0Z" fill="#0a4650" />
      <path d="M0 530q70-44 150-18t130-14 120 12v90H0Z" fill="#12623f" />

      <path d="M-4 20q204 60 408 0" stroke="#f3e3b5" strokeWidth="2" fill="none" />
      {bunting(20, 29, 0)}

      {[40, 118, 330, 366, 210].map((x, i) => (
        <circle key={x} cx={x} cy={96 + (i % 3) * 36} r="2.500" fill="#ffe9a8" />
      ))}
    </svg>
  );
};
