import { CENTER, FLOOR, SIDES } from './lib/geometry';

const SKIN = '#c68642';
const HAIR = '#3b2218';

/** El parque a media mañana, en recortes planos. */
export const Park: React.FC = () => (
  <g>
    <path d="M-80-80h760v400H-80Z" fill="#a8e0ff" />
    <path d="M-80 190h760v130H-80Z" fill="#cdeeff" />
    <circle cx="505" cy="70" r="34" fill="#ffd54a" />
    <g fill="#ffffff">
      <path d="M52 78a20 20 0 0 1 34-14 26 26 0 0 1 48 6 18 18 0 0 1 8 34H62a14 14 0 0 1-10-26Z" />
      <path d="M365 122a16 16 0 0 1 28-10 20 20 0 0 1 38 6 13 13 0 0 1 4 25h-62a12 12 0 0 1-8-21Z" />
    </g>
    <path d="M-80 292q130-96 270-30 90 40 200-8 120-52 290 18v60H-80Z" fill="#8fd17f" />
    {/* El palo de mango */}
    <path d="M18 300q8-60 2-118l26 4q-6 60 8 114Z" fill="#8d5a34" />
    <g fill="#3f9b52">
      <circle cx="-6" cy="150" r="52" />
      <circle cx="52" cy="128" r="56" />
      <circle cx="92" cy="170" r="38" />
    </g>
    <path
      d="M10 140a9 11 0 1 0 .1 0M62 108a9 11 0 1 0 .1 0M76 170a9 11 0 1 0 .1 0M34 176a8 10 0 1 0 .1 0"
      fill="#ffb21e"
    />
    {/* Cerca */}
    <g fill="#ffffff">
      {Array.from({ length: 19 }, (_, i) => (
        <path key={i} d={`M${-70 + i * 40} 308v-34l8-9 8 9v34Z`} />
      ))}
      <path d="M-80 282h760v7H-80Z" />
    </g>
    <path d="M-80 302h760v180H-80Z" fill="#6cbf59" />
    <ellipse cx={CENTER} cy={FLOOR + 8} rx="190" ry="34" fill="#e8c58f" />
    <g fill="#ffffff">
      <circle cx="60" cy="372" r="4" />
      <circle cx="96" cy="388" r="3" />
      <circle cx="530" cy="378" r="4" />
      <circle cx="566" cy="362" r="3" />
    </g>
    <g fill="#ff6fa5">
      <circle cx="74" cy="384" r="3.5" />
      <circle cx="510" cy="390" r="3.5" />
    </g>
  </g>
);

/** Una cara plana: contenta, normal o sorprendida. */
const Face: React.FC<{ mood: 'smile' | 'happy' | 'oh' }> = ({ mood }) => (
  <g fill="#2b1810">
    {mood === 'happy' ? (
      <path d="M-13-2q5-8 10 0M3-2q5-8 10 0" fill="none" stroke="#2b1810" strokeWidth={3} strokeLinecap="round" />
    ) : (
      <>
        <circle cx="-8" cy="-2" r="3.4" />
        <circle cx="8" cy="-2" r="3.4" />
      </>
    )}
    {mood === 'oh' ? (
      <ellipse cy="12" rx="5" ry="6.5" fill="#7a2e1f" />
    ) : (
      <path
        d={mood === 'happy' ? 'M-11 7q11 19 22 0Z' : 'M-8 9q8 7 16 0'}
        fill={mood === 'happy' ? '#ffffff' : 'none'}
        stroke="#2b1810"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    )}
    <circle cx="-17" cy="8" r="4.5" fill="#e8785f" opacity={0.55} />
    <circle cx="17" cy="8" r="4.5" fill="#e8785f" opacity={0.55} />
  </g>
);

/** Quien da cuerda desde un lado. El brazo va aparte: se mueve con el lazo. */
export const Turner: React.FC<{ side: 'left' | 'right'; mood: 'smile' | 'happy' | 'oh' }> = ({ side, mood }) => {
  const left = side === 'left';
  const x = SIDES[side].shoulder + (left ? -14 : 14);

  return (
    <g data-turner={side} transform={`translate(${x} ${FLOOR})`}>
      <ellipse cy="2" rx="34" ry="7" fill="#000000" opacity={0.16} />
      <path d="M-12-60h9L-6-6h-12ZM3-60h9l6 54H6Z" fill={SKIN} />
      <path d="M-20-8h16v10h-16ZM4-8h16v10H4Z" fill="#37474f" />
      <path d="M-22-76h44l4 34H4l-4-16-4 16h-22Z" fill={left ? '#3556c4' : '#455a64'} />
      <path d="M-18-134q18-10 36 0l6 62h-48Z" fill={left ? '#ff8a3d' : '#8c5bd6'} />
      <g transform="translate(0 -160)">
        <circle r="28" fill={SKIN} />
        <path
          d={
            left
              ? 'M-28-2q-4-34 28-32t28 32q-12-4-18-16-12 14-38 16Z'
              : 'M-30 10q-10-48 30-46t30 46l-10-6q0-18-8-26-12 14-34 16l-2 12Z'
          }
          fill={HAIR}
        />
        <Face mood={mood} />
      </g>
    </g>
  );
};

export type Pose = 'stand' | 'trip' | 'cheer' | 'oops';

const LIMB = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/**
 * Quien salta, con los pies en el origen. Las piernas recogidas del salto se ven cuando el grupo de afuera lleva
 * `data-air`.
 */
export const Jumper: React.FC<{ pose: Pose }> = ({ pose }) => {
  const cheer = pose === 'cheer';

  return (
    <g data-jumper={pose} transform={pose === 'trip' ? 'rotate(14)' : undefined}>
      <g data-legs="down" stroke={SKIN} strokeWidth={12} {...LIMB}>
        <path d={pose === 'trip' ? 'M-10-62-30-10M10-62 34-30 22-6' : 'M-10-62-14-8M10-62 14-8'} />
        <path d={pose === 'trip' ? 'M-34-5h10M22-3h10' : 'M-20-4h8M12-4h8'} stroke="#ffffff" strokeWidth={11} />
      </g>
      <g data-legs="up" stroke={SKIN} strokeWidth={12} {...LIMB}>
        <path d="M-10-62-34-40-18-26M10-62 34-40 18-26" />
        <path d="M-20-24h6M14-24h6" stroke="#ffffff" strokeWidth={11} />
      </g>
      <path d="M-24-82h48l8 28q-32 8-64 0Z" fill="#00897b" />
      <path d="M-18-134q18-10 36 0l7 54h-50Z" fill="#ec407a" />
      <path
        d={
          cheer
            ? 'M-16-124-40-148-34-178M16-124 40-148 34-178'
            : pose === 'trip'
              ? 'M-16-124-48-130-62-152M16-124 48-112 66-124'
              : pose === 'oops'
                ? 'M-16-124-30-96-26-72M16-124 42-140 26-164'
                : 'M-16-124-36-104-44-84M16-124 36-104 44-84'
        }
        stroke={SKIN}
        strokeWidth={10}
        {...LIMB}
      />
      <g transform="translate(0 -160)">
        {/* La cola de caballo */}
        <path data-tail="" d="M18-20q34-14 34 14 0 20-14 30 4-22-6-28-6-4-16-2Z" fill={HAIR} />
        <circle r="30" fill={SKIN} />
        <path d="M-30 0q-6-38 30-36t30 36q-8-6-12-16-16 14-48 16Z" fill={HAIR} />
        <path d="M16-30 32-34l-4 14Z" fill="#ffd54a" />
        <Face mood={cheer ? 'happy' : pose === 'stand' ? 'smile' : 'oh'} />
      </g>
    </g>
  );
};

/** El lazo: de rayas, para que se vea girar. Los trazos se actualizan desde la escena. */
export const Cord: React.FC<{ d?: string }> = ({ d }) => (
  <>
    <path d={d} fill="none" stroke="#c2185b" strokeWidth={8} strokeLinecap="round" />
    <path d={d} fill="none" stroke="#ffffff" strokeWidth={4} strokeDasharray="10 14" strokeLinecap="round" />
  </>
);

/** El brazo de quien da cuerda, con el mango del lazo en la mano. */
export const Arm: React.FC<{ d?: string }> = ({ d }) => <path d={d} stroke={SKIN} strokeWidth={10} {...LIMB} />;
