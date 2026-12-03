import type { Species } from './types/types';

const INK = '#082338';

/** Un ojo, centrado donde se le diga. */
const Eye = ({ x, y }: { x: number; y: number }) => (
  <>
    <circle cx={x} cy={y} r="3.4" fill="#ffffff" stroke={INK} strokeWidth="1" />
    <circle cx={x - 0.8} cy={y} r="1.8" fill={INK} />
  </>
);

/* Cada especie mide unos 70 × 44, centrada en el origen y mirando a la izquierda */
const CREATURES: Record<Species, JSX.Element> = {
  sergeant: (
    <>
      <path d="M16 0L33-13V13Z" fill="#f4d94a" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <ellipse cx="-3" rx="23" ry="15" fill="#e8f1f4" stroke={INK} strokeWidth="1.5" />
      <path d="M-18-11C-8-18 8-17 17-8C6-9-8-8-18-11Z" fill="#f4d94a" />
      <path d="M-11-13V13M-2-14V14M7-13V13M14-9V9" stroke="#1d2b3a" strokeWidth="3.5" fill="none" />
      <Eye x={-17} y={-3} />
    </>
  ),
  star: (
    <>
      <path
        d="M0-22L6.500-7.500L22-6L10.500 4.500L14 20L0 12L-14 20L-10.500 4.500L-22-6L-6.500-7.500Z"
        fill="#ff8a3d"
        stroke="#7a2e05"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M0-12v.1M-10-2v.1M10-2v.1M-6 10v.1M6 10v.1M0 0v.1"
        stroke="#ffe3c2"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </>
  ),
  turtle: (
    <g stroke="#123d22" strokeWidth="1.5" strokeLinejoin="round">
      <path
        d="M-12-8C-20-26-34-24-38-20C-30-18-24-10-20-3ZM-12 8C-20 26-34 24-38 20C-30 18-24 10-20 3Z"
        fill="#8fd08a"
      />
      <path d="M14-9L28-18L24-6ZM14 9L28 18L24 6Z" fill="#8fd08a" />
      <circle cx="-26" r="9" fill="#a4dc9c" />
      <ellipse cx="1" rx="22" ry="15" fill="#3f8f55" />
      <path d="M-9-6L2-8L11 0L2 8L-9 6ZM2-8V-15M11 0H23M2 8V15M-9-6L-17-10M-9 6L-17 10" fill="none" stroke="#c9ef9a" />
      <circle cx="-29" cy="-3" r="1.8" fill={INK} stroke="none" />
    </g>
  ),
  conch: (
    <g stroke="#7a3320" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M-30 8L-14-6L-12-18L-3-10L5-20L10-8L22-13L20 0C30 4 28 14 18 16C0 22-18 18-30 8Z" fill="#f2b189" />
      <path d="M-22 9C-8 0 8 0 20 6C20 14 6 18-6 16C-12 15-18 12-22 9Z" fill="#ff8c94" />
      <path d="M-8-4C0-8 10-8 16-3M-4-9C2-12 9-11 14-8" fill="none" />
    </g>
  ),
  parrot: (
    <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
      <path d="M18 0L34-14C30-5 30 5 34 14Z" fill="#ff7fb0" />
      <path d="M-14-13C-2-23 14-18 18-9Z" fill="#ff7fb0" />
      <path d="M-28 1C-24-14-6-18 8-13C18-9 22-4 22 0C20 10 6 17-8 15C-20 13-27 8-28 1Z" fill="#1fb8a6" />
      <path d="M-28 1C-34 2-33 8-24 9C-26 6-27 4-28 1Z" fill="#ffd166" />
      <path d="M-2-3C6-7 14-4 17 1C10 6 2 7-2-3Z" fill="#8fe8c8" stroke="none" />
      <Eye x={-17} y={-4} />
    </g>
  ),
  angel: (
    <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
      <path d="M14-4L30-15V15L14 4Z" fill="#2f3446" />
      <path d="M-22 1C-16-18-4-23 8-21L24-25L13-12C20-5 20 7 13 13L24 25L7 21C-6 23-18 16-22 1Z" fill="#2f3446" />
      <path
        d="M-8-12v.1M2-14v.1M-2-4v.1M8-5v.1M-8 5v.1M3 5v.1M-2 14v.1M8 12v.1"
        stroke="#ffd94a"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path d="M-22 1l-5 2l6 3" fill="#cfd8e3" />
      <circle cx="-15" cy="-3" r="5" fill="#ffd94a" />
      <circle cx="-15" cy="-3" r="2.2" fill={INK} stroke="none" />
    </g>
  ),
  ray: (
    <g stroke="#0c1a33" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M16 0C28 2 34 8 44 6" fill="none" stroke="#31466f" strokeWidth="3" strokeLinecap="round" />
      <path d="M-30 0C-18-4-8-8 0-24C6-12 12-6 20 0C12 6 6 12 0 24C-8 8-18 4-30 0Z" fill="#37507f" />
      <path
        d="M-4-12v.1M2-5v.1M-11-3v.1M8 2v.1M-4 5v.1M-1 13v.1M-14 3v.1"
        stroke="#dff4ff"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="-22" cy="-1.500" r="1.8" fill="#ffffff" stroke="none" />
    </g>
  ),
  moray: (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M-16-3C-2-18 4 14 18 3C25-3 29 3 34 9" fill="none" stroke="#2f4a12" strokeWidth="17" />
      <path d="M-16-3C-2-18 4 14 18 3C25-3 29 3 34 9" fill="none" stroke="#79a832" strokeWidth="14" />
      <path
        d="M-14-12C-24-16-33-10-32-5L-20-3L-31 3C-28 9-18 8-12 3Z"
        fill="#8dbd3f"
        stroke="#2f4a12"
        strokeWidth="1.5"
      />
      <path d="M-27-4l2 3l2-3M-27 2l2-3l2 3" fill="none" stroke="#ffffff" strokeWidth="1" />
      <Eye x={-20} y={-9} />
    </g>
  ),
  shark: (
    <g stroke="#3d2c1c" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M-6-9L6-23L12-7ZM14-4L24-13L26-2Z" fill="#a98a68" />
      <path d="M-36 1C-34-10-16-13 2-10C14-8 22-4 28-1L42-13L36 2L40 9L24 5C8 12-22 13-36 1Z" fill="#bd9c77" />
      <path d="M-12 6L-2 20L2 7Z" fill="#a98a68" />
      <path d="M-33 5l-2 7M-29 7v7M-20-4v9M-15-5v10M-10-5v9" fill="none" strokeLinecap="round" />
      <circle cx="-27" cy="-3" r="2" fill={INK} stroke="none" />
    </g>
  ),
  grouper: (
    <g stroke="#41240d" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M18-3L34-13C32-4 32 4 34 13L18 5Z" fill="#a86f3d" />
      <path d="M-12-15L-6-23L0-17L6-22L10-14Z" fill="#a86f3d" />
      <path d="M-30-2C-26-16-8-19 6-15C18-11 22-5 22 1C18 12 4 18-10 17C-22 16-30 8-30-2Z" fill="#c98f55" />
      <path d="M-6-17C-1-6-6 5-1 16M7-14C12-5 8 5 12 11" fill="none" stroke="#7d4b22" strokeWidth="5" />
      <path d="M-30 3C-24 5-19 4-16 1" fill="none" strokeWidth="2.5" strokeLinecap="round" />
      <Eye x={-19} y={-7} />
    </g>
  )
};

export const Creature = ({ species }: { species: Species }) => CREATURES[species];

/** Una especie en su recuadro, para la bitácora; sin descubrir se ve como un signo de interrogación. */
export const Portrait = ({
  species,
  hidden,
  className
}: {
  species: Species;
  hidden?: boolean;
  className?: string;
}) => (
  <svg className={className} viewBox="-44 -30 88 60" aria-hidden="true" focusable="false">
    {hidden ? (
      <text y="11" fontSize="32" fontWeight="900" textAnchor="middle" fill="currentColor">
        ?
      </text>
    ) : (
      <Creature species={species} />
    )}
  </svg>
);

/** El buzo nadando hacia la derecha, centrado en el origen. */
export const Diver = ({ buddy }: { buddy?: boolean }) => {
  const suit = buddy ? '#0f6b5c' : '#16263d';
  const stripe = buddy ? '#ffd166' : '#ff6f59';

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* Aletas y piernas */}
      <path d="M-33-6L-52-13L-47-2ZM-33 6L-52 13L-47 3Z" fill={stripe} stroke={INK} strokeWidth="1.5" />
      <path d="M-35-4L-12-1M-35 5L-12 3" fill="none" stroke={suit} strokeWidth="8" />
      {/* Tanque en la espalda */}
      <rect x="-17" y="-18" width="29" height="11" rx="5.500" fill="#ffd166" stroke={INK} strokeWidth="1.5" />
      <path d="M12-12.500C18-13 22-8 28 2" fill="none" stroke={INK} strokeWidth="2" />
      <rect x="-18" y="-9" width="32" height="17" rx="8" fill={suit} stroke={INK} strokeWidth="1.5" />
      <path d="M-10-1H8" stroke={stripe} strokeWidth="4" fill="none" />
      {/* Cabeza, careta y regulador */}
      <circle cx="20" cy="-3" r="10" fill="#c58a61" stroke={INK} strokeWidth="1.5" />
      <path d="M11-8C15-15 26-15 29-8Z" fill={suit} />
      <rect x="21" y="-9" width="12" height="9" rx="3" fill="#9ff0ff" stroke={INK} strokeWidth="2" />
      <circle cx="28" cy="4" r="3.500" fill="#51606f" stroke={INK} strokeWidth="1.5" />
      {/* Brazo con la cámara */}
      <path d="M4 3C10 12 17 14 24 13" fill="none" stroke={suit} strokeWidth="6" />
      <rect x="22" y="9" width="14" height="10" rx="2.500" fill="#2f3b4a" stroke={INK} strokeWidth="1.5" />
      <circle cx="32" cy="14" r="2.800" fill="#9ff0ff" />
    </g>
  );
};

/** El bote con la bandera de buceo; `aboard` dibuja al buzo sentado a bordo. La línea de flotación está en y = 0. */
export const Boat = ({ aboard }: { aboard?: boolean }) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M-34-4V-44" stroke={INK} strokeWidth="2.500" fill="none" />
    <path d="M-34-44H-10V-28H-34Z" fill="#d7261e" stroke={INK} strokeWidth="1.5" />
    <path d="M-34-44L-10-28" stroke="#ffffff" strokeWidth="4" fill="none" />
    {aboard && (
      <g>
        <rect x="-1" y="-22" width="9" height="19" rx="4" fill="#ffd166" stroke={INK} strokeWidth="1.5" />
        <rect x="6" y="-19" width="15" height="17" rx="6" fill="#16263d" stroke={INK} strokeWidth="1.5" />
        <circle cx="16" cy="-27" r="8" fill="#c58a61" stroke={INK} strokeWidth="1.5" />
        <rect x="15" y="-31" width="11" height="7" rx="2.500" fill="#9ff0ff" stroke={INK} strokeWidth="1.5" />
      </g>
    )}
    <path d="M-54-6H58L42 12H-40Z" fill="#ffffff" stroke={INK} strokeWidth="2" />
    <path d="M-49 0H52" stroke="#ff6f59" strokeWidth="5" fill="none" />
  </g>
);

/** Un delfín saltando, mirando a la derecha. */
export const Dolphin = () => (
  <path
    d="M-24 5C-18-10 2-15 14-7L26-4L15 0C8 7-6 8-14 4L-24 12L-22 5L-28 1ZM-4-10L-8-20L5-11Z"
    fill="#6f9fc4"
    stroke={INK}
    strokeWidth="1.500"
    strokeLinejoin="round"
  />
);
