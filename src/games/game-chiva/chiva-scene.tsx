import { useId } from 'react';

import { PassengerShape } from './chiva-passenger';

import css from './game-chiva.module.css';

/** Cielo de cada tramo: mañana, mediodía y atardecer. */
const SKIES = [
  ['#a9dcff', '#fff2cf', '#ffe066'],
  ['#6fc3f5', '#d9f3ff', '#fff4a8'],
  ['#ff9a6b', '#ffe0a3', '#ffd23f']
];

/** Zona de los puestos dentro de la chiva. */
const BAYS = { from: 86, to: 430, top: 80, bottom: 152 };

const INK = '#1a1a1a';

/** Una tira de 640 de ancho que se repite: al desplazarse un ancho completo queda igual. */
const Tile: React.FC<{ children: React.ReactNode; layer: string; width?: number }> = ({
  children,
  layer,
  width = 640
}) => (
  <g data-layer={layer}>
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${i * width} 0)`}>
        {children}
      </g>
    ))}
  </g>
);

/** Palma de cera */
const Palm: React.FC<{ x: number; y: number; h: number }> = ({ x, y, h }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M0 0V${-h}`} stroke="#d8d2bd" strokeWidth="4" />
    <path
      d={`M0 ${-h}q-20-12-28 6M0 ${-h}q20-12 28 6M0 ${-h}q-14-18-26-12M0 ${-h}q14-18 26-12M0 ${-h}q0-14 4-22`}
      stroke="#2f7d45"
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
    />
  </g>
);

const Wheel: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 210)`}>
    <circle r="30" fill="#1f1f24" />
    <g data-wheel>
      <circle r="18" fill="#ffd23f" stroke={INK} strokeWidth="2" />
      <path d="M-18 0h36M0-18v36M-13-13l26 26M13-13l-26 26" stroke="#d62828" strokeWidth="3.500" />
      <circle r="6" fill="#e8e8ee" stroke={INK} strokeWidth="2" />
    </g>
  </g>
);

export interface SceneSeat {
  /** Aspecto del pasajero sentado; `null` si el puesto está libre. */
  look: number | null;
  state?: 'ok' | 'ko';
}

interface Props {
  seats: SceneSeat[];
  /** Cambia el cielo. */
  sky?: number;
  /** Texto pintado en la chiva. */
  banner: string;
  /** Letrero del pueblo: solo al llegar. */
  sign?: { top: string; town: string };
  horn?: string;
}

/**
 * La carretera de montaña con la chiva: cordillera, cafetales y palmas de cera. En cada ventana va el pasajero de ese
 * puesto. Es decorativa (aria-hidden): los puestos se leen en la lista que acompaña al juego. Las capas, las ruedas,
 * el humo y el pito llevan atributos `data-*` para que el juego las anime.
 */
export const ChivaScene: React.FC<Props> = ({ seats, sky = 0, banner, sign, horn }) => {
  const skyId = `chiva-sky-${useId().replace(/:/g, '')}`;
  const [top, bottom, sun] = SKIES[sky % SKIES.length];
  const width = (BAYS.to - BAYS.from) / Math.max(seats.length, 1);
  const scale = Math.min(1.1, (width - 5) / 38);

  return (
    <svg
      className={css.art}
      viewBox="0 0 640 250"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>

      <rect width="640" height="250" fill={`url(#${skyId})`} />
      <circle cx="566" cy="52" r="24" fill={sun} />

      <Tile layer="far">
        <path d="M0 170 70 92l62 54 78-96 92 100 66-62 88 80 74-76 56 58 54-30v100H0Z" fill="#6f9fae" />
        <path d="M210 50l22 24-20-6-18 12ZM444 88l20 20-20-5-16 9Z" fill="#ffffff" opacity="0.8" />
      </Tile>

      <Tile layer="mid">
        <path d="M0 190q50-46 110-26t120-8 120 6 130-18 160 26v70H0Z" fill="#4c9a4a" />
        <Palm x={44} y={176} h={92} />
        <Palm x={300} y={164} h={70} />
        <Palm x={590} y={176} h={104} />
        {[96, 128, 160, 380, 412, 444, 476].map((x) => (
          <g key={x}>
            <circle cx={x} cy="186" r="14" fill="#2f7d45" />
            <path
              d={`M${x - 6} 182h.100M${x + 5} 188h.100M${x - 2} 193h.100`}
              stroke="#d62828"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        ))}
      </Tile>

      {/* Carretera */}
      <path d="M0 214h640v36H0Z" fill="#8b6f52" />
      <path d="M0 214h640" stroke="#6b5238" strokeWidth="4" />
      <Tile layer="road">
        <path d="M0 238h640" stroke="#f3e3b5" strokeWidth="5" strokeDasharray="34 46" />
        <circle cx="90" cy="226" r="3" fill="#6b5238" />
        <circle cx="340" cy="246" r="4" fill="#6b5238" />
        <circle cx="530" cy="224" r="3" fill="#6b5238" />
      </Tile>

      {sign && (
        <g data-sign>
          <path d="M590 214V54" stroke="#6b4a2c" strokeWidth="7" />
          <rect x="464" y="10" width="146" height="48" rx="8" fill="#1f6f43" stroke="#ffffff" strokeWidth="3" />
          <text x="537" y="28" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">
            {sign.top}
          </text>
          <text
            x="537"
            y="48"
            textAnchor="middle"
            fontSize="18"
            fontWeight="900"
            fill="#ffffff"
            textLength={sign.town.length > 12 ? 130 : undefined}
            lengthAdjust="spacingAndGlyphs"
          >
            {sign.town}
          </text>
        </g>
      )}

      {[0, 1, 2].map((i) => (
        <circle key={i} data-smoke cx="52" cy="200" r="9" fill="#ffffff" opacity="0" />
      ))}

      <ellipse cx="310" cy="236" rx="258" ry="7" fill="#000000" opacity="0.22" />

      <g data-bus>
        {/* Parrilla con la carga */}
        <path
          d="M84 58V42h340v16M130 42v16M200 42v16M310 42v16M380 42v16"
          stroke="#5a5f6b"
          strokeWidth="4"
          fill="none"
        />
        <path d="M96 56q-6-26 18-26t18 26Z" fill="#d9b779" stroke={INK} strokeWidth="2" />
        <path d="M108 32l6-8 6 8" stroke={INK} strokeWidth="2" fill="none" />
        <rect x="146" y="30" width="46" height="26" rx="4" fill="#d62828" stroke={INK} strokeWidth="2" />
        <path d="M160 30v-5h18v5M146 43h46" stroke={INK} strokeWidth="2" fill="none" />
        <path
          d="M214 54q6-22 30-26-4 20-30 26ZM226 56q14-18 36-16-12 16-36 16Z"
          fill="#f4c430"
          stroke={INK}
          strokeWidth="2"
        />
        <path d="M244 28l4-7" stroke="#2f7d45" strokeWidth="4" />
        {/* Gallina */}
        <path
          d="M330 52q-4-18 14-18 4-12 14-8t4 14q6 20-16 20-12 0-16-8Z"
          fill="#ffffff"
          stroke={INK}
          strokeWidth="2"
        />
        <path d="M352 26q2-8 8-3 5-3 5 5Z" fill="#d62828" />
        <path d="M362 36l9 2-8 5Z" fill="#f4a300" />
        <circle cx="356" cy="33" r="1.800" fill={INK} />
        <path d="M388 56q-4-22 16-22t16 22Z" fill="#7a9e4a" stroke={INK} strokeWidth="2" />

        {/* Escalera trasera */}
        <path
          d="M60 66v128M74 66v128M60 84h14M60 104h14M60 124h14M60 144h14M60 164h14"
          stroke="#c9ccd6"
          strokeWidth="4"
        />

        {/* Techo y cabina */}
        <path d="M74 58h404q18 0 22 22H74Z" fill="#d62828" stroke={INK} strokeWidth="3" />
        <path d="M74 68h414" stroke="#ffd23f" strokeWidth="5" />
        <rect
          x="74"
          y={BAYS.top}
          width="426"
          height={BAYS.bottom - BAYS.top}
          fill="#4a2f23"
          stroke={INK}
          strokeWidth="3"
        />

        {/* Puestos */}
        {seats.map(({ look, state }, i) => {
          const cx = BAYS.from + width * (i + 0.5);

          return (
            <g key={i} data-bay={i}>
              <rect
                x={cx - width / 2 + 2.5}
                y={BAYS.top + 4}
                width={width - 5}
                height={BAYS.bottom - BAYS.top - 4}
                rx="6"
                fill={look === null ? '#6b4836' : '#fdf0d0'}
              />
              <path d={`M${cx - width / 2 + 6} 132h${width - 12}`} stroke="#b5702f" strokeWidth="9" />
              {look !== null && (
                <g transform={`translate(${cx} ${BAYS.bottom}) scale(${scale})`}>
                  <g data-rider data-state={state}>
                    <PassengerShape look={look} />
                  </g>
                </g>
              )}
            </g>
          );
        })}

        {/* Parantes */}
        {Array.from({ length: seats.length + 1 }, (_, i) => (
          <path
            key={i}
            d={`M${BAYS.from + width * i} ${BAYS.top}V${BAYS.bottom}`}
            stroke={['#1d9bf0', '#2a9d4a', '#ffd23f'][i % 3]}
            strokeWidth="5"
          />
        ))}

        {/* Conductor */}
        <path d="M440 86h50q8 0 8 12v40h-58Z" fill="#bfe6ff" stroke={INK} strokeWidth="3" />
        <g transform="translate(464 138) scale(0.85)">
          <PassengerShape look={3} />
        </g>

        {/* Carrocería baja pintada */}
        <path d="M64 152h436v52H64Z" fill="#ffd23f" stroke={INK} strokeWidth="3" />
        <path d="M64 178h436v26H64Z" fill="#1d6fd1" stroke={INK} strokeWidth="2" />
        <path d="M64 178h436" stroke="#ffffff" strokeWidth="4" />
        {[76, 108, 404, 436, 468].map((x) => (
          <path key={x} d={`M${x} 191l12-10 12 10-12 10Z`} fill="#e63946" stroke="#ffffff" strokeWidth="2" />
        ))}
        <text
          x="256"
          y="198"
          textAnchor="middle"
          fontSize="17"
          fontWeight="900"
          fill="#ffffff"
          textLength={banner.length > 20 ? 210 : undefined}
          lengthAdjust="spacingAndGlyphs"
        >
          {banner.toUpperCase()}
        </text>

        {/* Número de cada puesto */}
        {seats.map(({ look, state }, i) => {
          const cx = BAYS.from + width * (i + 0.5);

          return (
            <g key={i} data-number>
              <circle
                cx={cx}
                cy="165"
                r="10"
                fill={state === 'ok' ? '#17803d' : state === 'ko' ? '#c1121f' : look === null ? '#ffffff' : '#1a1a1a'}
                stroke={INK}
                strokeWidth="2"
              />
              <text
                x={cx}
                y="169.500"
                textAnchor="middle"
                fontSize="13"
                fontWeight="900"
                fill={look === null && !state ? INK : '#ffffff'}
              >
                {state === 'ok' ? '✓' : state === 'ko' ? '✕' : i + 1}
              </text>
            </g>
          );
        })}

        {/* Trompa */}
        <path d="M500 128h34q30 4 32 40v36h-66Z" fill="#d62828" stroke={INK} strokeWidth="3" />
        <path d="M514 142h22M514 152h28M514 162h30" stroke="#ffd23f" strokeWidth="4" strokeLinecap="round" />
        <circle cx="556" cy="178" r="9" fill="#fff6b0" stroke={INK} strokeWidth="2.500" />
        <path d="M554 204h20v10h-24Z" fill="#c9ccd6" stroke={INK} strokeWidth="2" />
        <path d="M54 204h16v10H54Z" fill="#c9ccd6" stroke={INK} strokeWidth="2" />

        <Wheel x={144} />
        <Wheel x={470} />
      </g>

      {horn && (
        <g transform="translate(-16 0)">
          <g data-horn opacity="0">
            <path
              d="M516 76h104q10 0 10 10v22q0 10-10 10h-76l-14 14 2-14h-16q-10 0-10-10V86q0-10 10-10Z"
              fill="#ffffff"
              stroke={INK}
              strokeWidth="2.500"
            />
            <text x="568" y="103" textAnchor="middle" fontSize="16" fontWeight="900" fill="#c1121f">
              {horn}
            </text>
          </g>
        </g>
      )}
    </svg>
  );
};
