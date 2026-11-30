import { PAN } from './lib/geometry';

import type { Stage } from './types/types';

/* Cocina de diciembre: baldosas, la ventana con la noche, luces de navidad, el fogón, la paila y la abuela */

const LIGHTS = ['#e0412f', '#f2b83b', '#2f9e6a', '#4aa8e0'];

/** La pared de baldosas, la ventana y las luces. */
export const Wall = () => (
  <g>
    <rect x="-20" y="-40" width="640" height="320" fill="#f3d9a8" />
    <path
      d={[
        ...Array.from({ length: 5 }, (_, i) => `M-20 ${28 + i * 48}h640`),
        ...Array.from({ length: 13 }, (_, i) => `M${4 + i * 50} -20v260`)
      ].join('')}
      stroke="#e6c48a"
      strokeWidth="2"
      fill="none"
    />

    {/* La ventana con la noche de diciembre */}
    <rect x="428" y="46" width="132" height="108" rx="6" fill="#14315a" />
    <circle cx="522" cy="78" r="15" fill="#fff1b8" />
    <g fill="#ffffff">
      <circle cx="448" cy="68" r="2" />
      <circle cx="474" cy="96" r="2" />
      <circle cx="458" cy="130" r="1.6" />
      <circle cx="544" cy="122" r="2" />
      <circle cx="498" cy="60" r="1.4" />
    </g>
    <path d="M428 46h132v108H428ZM494 46v108M428 100h132" fill="none" stroke="#7a4a21" strokeWidth="7" />

    {/* La guirnalda de luces */}
    <path d="M-20 14q80 34 160 0t160 0 160 0 160 0" fill="none" stroke="#2c5a3d" strokeWidth="3" />
    <g data-lights="">
      {Array.from({ length: 15 }, (_, i) => {
        const x = -4 + i * 42;
        const k = ((x + 20) % 160) / 160;

        return (
          <ellipse
            key={i}
            cx={x}
            cy={20 + 64 * k * (1 - k)}
            rx="5"
            ry="8"
            fill={LIGHTS[i % LIGHTS.length]}
            style={{ '--i': i % 4 } as React.CSSProperties}
          />
        );
      })}
    </g>
  </g>
);

/** El mesón, las llamas y la paila. Va delante de la abuela. */
export const Stove = () => (
  <g>
    <rect x="-20" y="236" width="640" height="184" fill="#8a5426" />
    <rect x="-20" y="236" width="640" height="12" fill="#a96b33" />
    <path d="M-20 300h640M-20 358h640" stroke="#76451d" strokeWidth="3" fill="none" />
    <ellipse cx={PAN.x} cy={PAN.y + 96} rx={PAN.rx - 14} ry="30" fill="#33201a" />
    <g data-flames="">
      {[-150, -104, -54, 0, 54, 104, 150].map((dx) => (
        <path
          key={dx}
          d={`M${PAN.x + dx - 13} ${PAN.y + 138 - Math.abs(dx) / 6}q-4-18 13-30 2 12 10 16 8 10-1 16Z`}
          fill="#ff9d2e"
          stroke="#e0412f"
          strokeWidth="3"
        />
      ))}
    </g>

    {/* La paila */}
    <path
      d={`M${PAN.x - PAN.rx - 34} ${PAN.y - 6}h30M${PAN.x + PAN.rx + 4} ${PAN.y - 6}h30`}
      stroke="#3a3f45"
      strokeWidth="14"
      strokeLinecap="round"
    />
    <ellipse cx={PAN.x} cy={PAN.y + 14} rx={PAN.rx + 8} ry={PAN.ry + 6} fill="#2b2f35" />
    <ellipse cx={PAN.x} cy={PAN.y} rx={PAN.rx + 8} ry={PAN.ry + 6} fill="#565d66" />
    <ellipse cx={PAN.x} cy={PAN.y} rx={PAN.rx - 6} ry={PAN.ry - 6} fill="#e59a1f" />
    <ellipse cx={PAN.x} cy={PAN.y + 5} rx={PAN.rx - 20} ry={PAN.ry - 18} fill="#f4b433" />
  </g>
);

/** Las burbujas del aceite. */
export const Bubbles = () => (
  <g data-bubbles="" fill="#ffe08a" stroke="#c97f12" strokeWidth="1.5">
    {[
      [190, 262, 6],
      [236, 332, 4],
      [330, 180, 5],
      [332, 344, 6],
      [468, 258, 5],
      [424, 336, 4],
      [330, 262, 7],
      [214, 196, 4],
      [450, 198, 5]
    ].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} style={{ '--i': i } as React.CSSProperties} />
    ))}
  </g>
);

const CRUST: Record<Stage, [string, string]> = {
  raw: ['#f6e7c1', '#e3cd98'],
  almost: ['#efc878', '#d7a54c'],
  golden: ['#e0972b', '#b96f12'],
  last: ['#bd691b', '#8f470c'],
  burnt: ['#46291a', '#22130b']
};

/** Un buñuelo redondo, con el color del punto en que va. */
export const Bun = ({ stage, r = 36 }: { stage: Stage; r?: number }) => {
  const [base, shade] = CRUST[stage];
  const k = r / 36;

  return (
    <g data-bun={stage}>
      <circle r={r} fill={shade} />
      <circle cx={-3 * k} cy={-4 * k} r={r * 0.88} fill={base} />
      <ellipse
        cx={-13 * k}
        cy={-16 * k}
        rx={10 * k}
        ry={6 * k}
        fill="#ffffff"
        opacity={stage === 'burnt' ? 0.12 : 0.45}
      />
      <g fill={shade}>
        <circle cx={8 * k} cy={-2 * k} r={2.6 * k} />
        <circle cx={-8 * k} cy={10 * k} r={2.2 * k} />
        <circle cx={14 * k} cy={14 * k} r={2.8 * k} />
        <circle cx={-18 * k} cy={-1 * k} r={1.8 * k} />
      </g>
    </g>
  );
};

/** Los sitios de la bandeja: filas que se van montando unas sobre otras. */
const PILE = [6, 5, 4, 3, 2, 1].flatMap((count, row) =>
  Array.from({ length: count }, (_, i): [number, number] => [(i - (count - 1) / 2) * 17, -row * 13])
);

/** La bandeja donde se juntan los que salieron en su punto. Se ven hasta que la pila está llena. */
export const Tray = ({ count }: { count: number }) => (
  <g data-tray={count}>
    <ellipse cx="0" cy="8" rx="62" ry="14" fill="#c9ced4" />
    <ellipse cx="0" cy="5" rx="54" ry="10" fill="#e9ecef" />
    {PILE.slice(0, count).map(([x, y]) => (
      <g key={`${x},${y}`} data-piece="" transform={`translate(${x} ${y})`}>
        <Bun stage="golden" r={10} />
      </g>
    ))}
  </g>
);

/** El tazón de la masa; volcado cuando se responde mal. */
export const Bowl = ({ spilled }: { spilled: boolean }) =>
  spilled ? (
    <g transform="translate(26 4)">
      <path d="M0 6q30-18 62-4t46 14q-30 12-62 6T0 6Z" fill="#f6e7c1" stroke="#d7bd84" strokeWidth="3" />
      <path d="M-34-26 8-6C0 22-30 24-46 6Z" fill="#2f9e6a" />
      <ellipse cx="-13" cy="-16" rx="24" ry="7" transform="rotate(26 -13 -16)" fill="#f6e7c1" />
    </g>
  ) : (
    <g>
      <path d="M-36-12h72C34 18 18 24 0 24s-34-6-36-36Z" fill="#2f9e6a" />
      <ellipse cx="0" cy="-12" rx="36" ry="9" fill="#f6e7c1" stroke="#22794f" strokeWidth="3" />
      <path d="M-24 6h48" stroke="#fdf6e6" strokeWidth="4" strokeDasharray="6 6" />
    </g>
  );

export type CookPose = 'idle' | 'fry' | 'happy' | 'worried' | 'oops';

const SKIN = '#c98a5c';

/** La manga: el comienzo del brazo, del color de la blusa. */
const sleeve = (arm: string) => {
  const [x, y, toX, toY] = (arm.match(/-?\d+/g) ?? []).map(Number);
  const k = 20 / Math.hypot(toX - x, toY - y);

  return `M${x} ${y}l${(toX - x) * k} ${(toY - y) * k}`;
};

/** Los brazos de cada postura (el origen está en la cintura). */
const ARMS: Record<CookPose, [string, string]> = {
  idle: ['M-30-62-48-28-36 2', 'M30-62 52-34 68-52'],
  fry: ['M-30-62-48-28-36 2', 'M30-62 62-46 92-34'],
  happy: ['M-30-62-54-84-56-122', 'M30-62 54-84 56-122'],
  worried: ['M-30-62-46-42-24-86', 'M30-62 46-42 24-86'],
  oops: ['M-30-62-52-40-40-96', 'M30-62 50-30 40 0']
};

/** La abuela: moño, gafas, delantal de cuadros y la espumadera. El origen está en la cintura. */
export const Cook = ({ pose }: { pose: CookPose }) => (
  <g data-cook={pose}>
    {/* Cuerpo y delantal */}
    <path d="M-34-72q34-18 68 0l14 112h-96Z" fill="#2f7a55" />
    <path d="M-22-52h44l12 92h-68Z" fill="#b3261e" />
    <path d="M-25-30h50M-28-8h56M-31 14h62M-10-52v92M10-52v92" stroke="#fdf6e6" strokeWidth="2.5" opacity="0.8" />
    <path d="M-22-52-14-76M22-52 14-76" stroke="#b3261e" strokeWidth="6" />

    {/* Cabeza */}
    <circle cx="0" cy="-142" r="14" fill="#cfd4da" />
    <circle cx="0" cy="-104" r="32" fill={SKIN} />
    <path d="M-33-104c-4-28 14-42 33-42s37 14 33 42c-8-6-12-14-13-22-10 10-30 13-44 8-2 7-5 11-9 14Z" fill="#e3e7ec" />
    <g fill="none" stroke="#5a3a22" strokeWidth="2.5">
      <circle cx="-11" cy="-102" r="9" />
      <circle cx="13" cy="-102" r="9" />
      <path d="M-2-102h6" />
    </g>
    {pose === 'happy' ? (
      <path d="M-15-102q4-5 8 0M9-102q4-5 8 0" fill="none" stroke="#2c1a10" strokeWidth="2.6" />
    ) : (
      <g fill="#2c1a10">
        <circle cx="-11" cy="-102" r="2.8" />
        <circle cx="13" cy="-102" r="2.8" />
      </g>
    )}
    <g fill="#e07a6a" opacity="0.5">
      <circle cx="-20" cy="-90" r="5" />
      <circle cx="22" cy="-90" r="5" />
    </g>
    {pose === 'oops' || pose === 'worried' ? (
      <ellipse cx="1" cy="-86" rx="5" ry="6" fill="#6b2418" />
    ) : pose === 'happy' ? (
      <path d="M-10-89q11 14 22 0Z" fill="#6b2418" />
    ) : (
      <path d="M-8-87q9 7 18 0" fill="none" stroke="#6b2418" strokeWidth="3" strokeLinecap="round" />
    )}

    {/* La espumadera, en la mano derecha */}
    {(pose === 'idle' || pose === 'fry') && (
      <g transform={pose === 'idle' ? 'translate(68 -52) rotate(-52)' : 'translate(92 -34) rotate(-16)'}>
        <path d="M-6 0h52" stroke="#8d96a0" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="60" cy="0" rx="19" ry="12" fill="#c9ced4" stroke="#8d96a0" strokeWidth="3" />
        <g fill="#6d767f">
          <circle cx="52" cy="-2" r="2" />
          <circle cx="62" cy="3" r="2" />
          <circle cx="68" cy="-3" r="2" />
        </g>
      </g>
    )}

    {/* Brazos */}
    {ARMS[pose].map((d) => (
      <g key={d} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} stroke={SKIN} strokeWidth="13" />
        <path d={sleeve(d)} stroke="#2f7a55" strokeWidth="18" />
      </g>
    ))}
  </g>
);
