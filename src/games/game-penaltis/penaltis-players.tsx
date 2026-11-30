import { KEEPER_IDLE, KICKER } from './lib/scene';

const INK = '#101c2c';
const SKIN = '#c98a5c';

/** Un miembro del cuerpo: trazo oscuro con el color encima. */
const Limb = ({ d, color, width = 8 }: { d: string; color: string; width?: number }) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth={width + 3.5} strokeLinecap="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
  </>
);

const Gloves = ({ at }: { at: [number, number][] }) => (
  <>
    {at.map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="8.500" fill="#e9ffb0" stroke={INK} strokeWidth="2" />
    ))}
  </>
);

const ARMS: Record<string, { paths: string[]; hands: [number, number][] }> = {
  ready: {
    paths: ['M-16 -84Q-38 -76 -44 -58', 'M16 -84Q38 -76 44 -58'],
    hands: [
      [-46, -54],
      [46, -54]
    ]
  },
  wide: {
    paths: ['M-16 -84Q-38 -92 -56 -86', 'M16 -84Q38 -92 56 -86'],
    hands: [
      [-61, -85],
      [61, -85]
    ]
  },
  up: {
    paths: ['M-15 -86Q-28 -108 -10 -126', 'M15 -86Q28 -108 10 -126'],
    hands: [
      [-8, -131],
      [8, -131]
    ]
  },
  catch: {
    paths: ['M-16 -84Q-34 -62 -9 -66', 'M16 -84Q34 -62 9 -66'],
    hands: [
      [-8, -67],
      [8, -67]
    ]
  }
};

/**
 * El arquero, de frente, con el origen entre los pies. Los brazos de cada postura van todos dibujados y `data-arms`
 * elige cuál se ve: así la animación los cambia sin volver a renderizar.
 */
export const Keeper: React.FC<{ groupRef?: React.Ref<SVGGElement> }> = ({ groupRef }) => (
  <g ref={groupRef} transform={KEEPER_IDLE} data-keeper="" data-arms="ready">
    <Limb d="M-10 -42 -17 -3" color={SKIN} />
    <Limb d="M10 -42 17 -3" color={SKIN} />
    <path d="M-23 -4h13M10 -4h13" stroke={INK} strokeWidth="7" strokeLinecap="round" />
    <path d="M-18 -52h36l4 19h-16l-6 -9l-6 9h-16Z" fill={INK} />
    <path d="M-18 -92h36l3 42h-42Z" fill="#ff7a1a" stroke={INK} strokeWidth="2.500" strokeLinejoin="round" />
    <path d="M-19 -72h38" stroke="#ffffff" strokeWidth="4" />
    <circle cx="0" cy="-107" r="15" fill={SKIN} stroke={INK} strokeWidth="2.500" />
    <path d="M-15 -110Q-14 -127 1 -124T15 -110Q4 -116 -15 -110Z" fill={INK} />
    <path d="M-6 -106h.100M6 -106h.100" stroke={INK} strokeWidth="3.600" strokeLinecap="round" />
    <path d="M-6 -99q6 4 12 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    {Object.entries(ARMS).map(([name, { paths, hands }]) => (
      <g key={name} data-for={name}>
        {paths.map((d) => (
          <Limb key={d} d={d} color="#ff7a1a" />
        ))}
        <Gloves at={hands} />
      </g>
    ))}
  </g>
);

const KICKER_LEGS: Record<string, string[]> = {
  idle: ['M-8 -40 -15 -3', 'M8 -40 15 -3'],
  kick: ['M-8 -40 -17 -3', 'M8 -40Q28 -36 24 -56'],
  cheer: ['M-8 -40 -19 -3', 'M8 -40 19 -3'],
  sad: ['M-7 -40 -9 -3', 'M7 -40 9 -3']
};

const KICKER_ARMS: Record<string, string[]> = {
  idle: ['M-15 -78Q-28 -62 -27 -48', 'M15 -78Q28 -62 27 -48'],
  kick: ['M-15 -78Q-34 -78 -44 -64', 'M15 -78Q32 -86 38 -100'],
  cheer: ['M-15 -80Q-34 -92 -32 -114', 'M15 -80Q34 -92 32 -114'],
  sad: ['M-14 -76Q-19 -60 -15 -46', 'M14 -76Q19 -60 15 -46']
};

/** Quien cobra, de espaldas y con el 10, con el origen entre los pies. `data-pose` elige la postura. */
export const Kicker: React.FC<{ groupRef?: React.Ref<SVGGElement> }> = ({ groupRef }) => (
  <g ref={groupRef} transform={KICKER.idle} data-kicker="" data-pose="idle">
    {Object.entries(KICKER_LEGS).map(([name, paths]) => (
      <g key={name} data-for={name}>
        {paths.map((d) => (
          <g key={d}>
            <Limb d={d} color="#d92d36" />
          </g>
        ))}
      </g>
    ))}
    <path d="M-17 -48h34l3 18h-15l-5 -8l-5 8h-15Z" fill="#1f4fb5" stroke={INK} strokeWidth="2" />
    {Object.entries(KICKER_ARMS).map(([name, paths]) => (
      <g key={name} data-for={name}>
        {paths.map((d) => (
          <Limb key={d} d={d} color={SKIN} width={7} />
        ))}
      </g>
    ))}
    <path d="M-19 -84q19 -7 38 0l-3 38h-32Z" fill="#ffd21f" stroke={INK} strokeWidth="2.500" strokeLinejoin="round" />
    <text x="0" y="-57" textAnchor="middle" fontSize="20" fontWeight="900" fill="#1f4fb5">
      10
    </text>
    <g data-head="">
      <circle cx="0" cy="-98" r="14" fill="#3a2314" stroke={INK} strokeWidth="2.500" />
      <path d="M-13 -94q2 7 6 8M13 -94q-2 7 -6 8" stroke={SKIN} strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  </g>
);

/** El balón, centrado en su origen. */
export const Ball: React.FC<{ groupRef?: React.Ref<SVGGElement>; transform: string }> = ({ groupRef, transform }) => (
  <g ref={groupRef} transform={transform} data-ball="">
    <circle r="13" fill="#ffffff" stroke={INK} strokeWidth="2.500" />
    <path d="M0 -5.500 5.200 -1.700 3.200 4.500h-6.400L-5.200 -1.700Z" fill={INK} />
    <path
      d="M0 -5.500V-12M5.200 -1.700 11.500 -4M3.200 4.500 7 10M-3.200 4.500 -7 10M-5.200 -1.700 -11.500 -4"
      stroke={INK}
      strokeWidth="1.600"
    />
  </g>
);
