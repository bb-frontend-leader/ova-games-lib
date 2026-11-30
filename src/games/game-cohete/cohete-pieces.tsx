/* Los dibujos: el cielo con sus destinos, la torre con su grúa, la caja de piezas y el cohete */
import { useId } from 'react';

import { arrivedPose, type Metrics, type Scene, SKY } from './lib/geometry';

import type { Destination } from './types/types';

import css from './game-cohete.module.css';

/** Estrellas repartidas siempre igual (sin azar, para que el cielo no cambie al redibujar). */
const starsIn = (width: number, from: number, to: number, count: number) =>
  Array.from({ length: count }, (_, i) => ({
    x: (i * 137.5 + 23) % width,
    y: from + ((i * 89.7 + 41) % (to - from)),
    r: 0.8 + ((i * 7) % 5) / 4
  }));

const Cloud = ({ x, y, size = 1 }: { x: number; y: number; size?: number }) => (
  <path
    className={css.cloud}
    transform={`translate(${x} ${y}) scale(${size})`}
    d="M-52 12q-18 0-16-14q2-14 20-11q2-20 24-20q18 0 22 15q8-10 22-6q12 4 11 15q20-2 21 11q0 12-17 10z"
  />
);

/**
 * Todo lo que se queda atrás al subir, en coordenadas del mundo: el cielo, las montañas, la plataforma y los cinco
 * destinos. La cámara lo desplaza hacia abajo un alto de escena por destino.
 */
export const Sky = ({ scene }: { scene: Scene }) => {
  const gradient = useId();
  const { width, height, pad, cx, mark, moon } = scene;
  /** Altura en el mundo a la que está un destino. */
  const at = (destination: number) => SKY - destination * height;
  const top = at(5) - height;

  return (
    <g>
      <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="0" y1={pad} x2="0" y2={top}>
        <stop offset="0" stopColor="#ffd9a8" />
        <stop offset="0.05" stopColor="#bfe0f5" />
        <stop offset="0.16" stopColor="#6fb4ea" />
        <stop offset="0.3" stopColor="#33519f" />
        <stop offset="0.46" stopColor="#221c55" />
        <stop offset="1" stopColor="#0a0620" />
      </linearGradient>
      <rect x="0" y={top} width={width} height={height - top} fill={`url(#${gradient})`} />

      {/* Estrellas desde el borde del espacio */}
      <g className={css.stars}>
        {starsIn(width, top, at(1) - height * 0.55, 130).map(({ x, y, r }, i) => (
          <circle key={i} cx={x} cy={y} r={r} />
        ))}
      </g>

      {/* 1. Las nubes */}
      <Cloud x={mark - 20} y={at(1) + 8} size={1.15} />
      <Cloud x={width - 90} y={at(1) + 80} />
      <Cloud x={mark + 40} y={at(1) + 190} size={0.8} />

      {/* 2. El borde del espacio, con una aurora */}
      <path
        className={css.aurora}
        d={`M0 ${at(2) + 30}C${width * 0.25} ${at(2) - 26} ${width * 0.45} ${at(2) + 56} ${width * 0.7} ${at(2) + 6}S${width} ${at(2) + 26} ${width} ${at(2) + 12}`}
      />
      <path className={css.karman} d={`M0 ${at(2) + 56}H${width}`} />
      <text className={css.figure} x="14" y={at(2) + 74}>
        100 km
      </text>

      {/* 3. La Estación Espacial */}
      <g transform={`translate(${mark} ${at(3)})`}>
        <path className={css.truss} d="M-72 0H72M-14 0v-16M14 0v16" />
        {[-62, -38, 24, 48].map((x) => (
          <g key={x}>
            <rect className={css.panel} x={x} y="-34" width="16" height="30" rx="2" />
            <rect className={css.panel} x={x} y="4" width="16" height="30" rx="2" />
          </g>
        ))}
        <rect className={css.metal} x="-22" y="-9" width="44" height="18" rx="8" />
        <rect className={css.metal} x="-8" y="-26" width="16" height="20" rx="6" />
        <circle className={css.lamp} cx="0" cy="0" r="3" />
      </g>

      {/* 4. Un satélite GPS */}
      <g transform={`translate(${mark} ${at(4)}) rotate(-14)`}>
        <path className={css.truss} d="M-46 0H46" />
        <rect className={css.panel} x="-64" y="-13" width="38" height="26" rx="3" />
        <rect className={css.panel} x="26" y="-13" width="38" height="26" rx="3" />
        <rect className={css.gold} x="-17" y="-17" width="34" height="34" rx="5" />
        <path className={css.metal} d="M-12 17q12 16 24 0z" />
        <path className={css.wave} d="M-18 38q18 16 36 0M-28 48q28 24 56 0" />
      </g>

      {/* 5. La Luna */}
      <g transform={`translate(${mark - 20} ${at(5)})`}>
        <circle className={css.halo} r={moon + 14} />
        <circle className={css.moon} r={moon} />
        <circle className={css.crater} cx={-moon * 0.35} cy={-moon * 0.2} r={moon * 0.22} />
        <circle className={css.crater} cx={moon * 0.3} cy={moon * 0.35} r={moon * 0.16} />
        <circle className={css.crater} cx={moon * 0.35} cy={-moon * 0.45} r={moon * 0.1} />
        <circle className={css.crater} cx={-moon * 0.2} cy={moon * 0.5} r={moon * 0.08} />
      </g>

      {/* El punto de partida: nubes lejanas, las montañas y la plataforma */}
      <Cloud x={width * 0.72} y={96} size={0.55} />
      <Cloud x={width * 0.4} y={50} size={0.4} />
      <path
        className={css['hill-back']}
        d={`M0 ${pad - 66}L${width * 0.14} ${pad - 104}L${width * 0.3} ${pad - 52}L${width * 0.5} ${pad - 86}L${width * 0.68} ${pad - 44}L${width * 0.86} ${pad - 94}L${width} ${pad - 60}V${pad}H0z`}
      />
      <path
        className={css.hill}
        d={`M0 ${pad - 30}Q${width * 0.18} ${pad - 66} ${width * 0.34} ${pad - 22}T${width * 0.7} ${pad - 26}T${width} ${pad - 40}V${pad}H0z`}
      />
      <rect className={css.ground} x="0" y={pad} width={width} height={height - pad + 4} />
      <path className={css.slab} d={`M${cx - 70} ${pad + 14}l10-14h120l10 14z`} />
      <path className={css.stripes} d={`M${cx - 58} ${pad + 7}h116`} />
    </g>
  );
};

/** La torre de servicio, el brazo de la grúa y el cajón de las piezas rechazadas. */
export const Tower = ({ scene }: { scene: Scene }) => {
  const { tower, arm, pad, crate, bin } = scene;
  const braces: string[] = [];

  for (let y = arm; y + 30 <= pad; y += 30)
    braces.push(`M${tower} ${y}l26 30M${tower + 26} ${y}l-26 30M${tower} ${y}h26`);

  return (
    <g>
      <path className={css.tower} d={`M${tower} ${pad}V${arm}M${tower + 26} ${pad}V${arm}${braces.join('')}`} />
      <path
        className={css.tower}
        d={`M${tower} ${arm}H${crate.x + 22}M${tower + 13} ${arm - 24}L${crate.x + 22} ${arm}M${tower + 13} ${arm - 24}V${arm}`}
      />
      <rect className={css.trolley} x={crate.x - 9} y={arm - 4} width="18" height="9" rx="2" />
      <path className={css.cable} d={`M${crate.x} ${arm + 5}V${crate.y - 36}`} />
      <path className={css.hook} d={`M${crate.x} ${crate.y - 36}v6q8 2 4 9q-6 5-9-2`} />
      <path className={css.bin} d={`M${bin - 26} ${pad - 22}h52l-6 22h-40z`} />
      <path className={css['bin-mark']} d={`M${bin - 6} ${pad - 17}l12 12M${bin + 6} ${pad - 17}l-12 12`} />
    </g>
  );
};

/** La caja de la pieza que cuelga de la grúa. */
export const Crate = ({ scene, fine, state }: { scene: Scene; fine: boolean; state: 'closed' | 'open' | 'out' }) => {
  const { crate, bin, pad } = scene;
  const style = { '--dx': `${bin - crate.x}px`, '--dy': `${pad - 26 - crate.y}px` } as React.CSSProperties;

  return (
    <g transform={`translate(${crate.x} ${crate.y})`}>
      <g className={css.crate} data-crate={state} data-fine={fine || undefined} style={style}>
        <path className={css.strap} d="M-22-14L0-32L22-14" />
        <rect className={css.box} x="-26" y="-14" width="52" height="40" rx="4" />
        <path className={css['box-lines']} d="M-26 0h52M-13-14v40M13-14v40" />
        <circle className={css.seal} cx="0" cy="6" r="12" />
        {state === 'out' ? (
          <path className={css['seal-cross']} d="M-5 1l10 10M5 1l-10 10" />
        ) : (
          <text className={css['seal-mark']} x="0" y="11">
            {state === 'open' ? '!' : '?'}
          </text>
        )}
      </g>
    </g>
  );
};

const Flame = ({ x, width, length }: { x: number; width: number; length: number }) => (
  <g transform={`translate(${x} 0)`}>
    <path
      className={css['flame-out']}
      d={`M${-width / 2} 0Q${-width * 0.75} ${length * 0.45} 0 ${length}Q${width * 0.75} ${length * 0.45} ${width / 2} 0z`}
    />
    <path
      className={css['flame-in']}
      d={`M${-width / 4} 0Q${-width * 0.35} ${length * 0.28} 0 ${length * 0.6}Q${width * 0.35} ${length * 0.28} ${width / 4} 0z`}
    />
  </g>
);

interface RocketProps {
  metrics: Metrics;
  /** Cuánto están llenos los tanques, de 0 a 1. */
  fill?: number;
  /** Largo de la llama en un dibujo quieto (en la escena la mueve el lanzamiento). */
  flame?: number;
  /** La pieza que acaba de bajar de la grúa (y si con ella llegan los propulsores), y desde dónde. */
  landing?: { part: number; booster: boolean; from: { x: number; y: number } };
}

/** El cohete, con el origen en la base de sus motores. Se redibuja según las piezas que tenga. */
export const Rocket = ({ metrics, fill = 0, flame = 0, landing }: RocketProps) => {
  const { body, skirt, segments, nozzles, shoulder, booster } = metrics;
  const half = body / 2;
  const bottom = -skirt;
  const nose = shoulder - 50;
  const liquid = (bottom - shoulder) * Math.max(0, Math.min(1, fill));
  /** La pieza nueva parte desde la grúa. */
  const from = (x: number, y: number) =>
    ({ '--dx': `${landing!.from.x - x}px`, '--dy': `${landing!.from.y - y}px` }) as React.CSSProperties;
  const lands = (part: number) => landing?.part === part;

  return (
    <g>
      {/* Las llamas quedan detrás de las toberas */}
      <g data-flame="" transform={`scale(1 ${flame})`}>
        <g className={css.flicker}>
          <Flame x={0} width={body * 0.7} length={74} />
          {booster && [-1, 1].map((side) => <Flame key={side} x={side * booster.x} width={14} length={52} />)}
        </g>
      </g>

      {booster &&
        [-1, 1].map((side) => {
          const x = side * booster.x;
          const top = -booster.height;

          return (
            <g key={side} data-booster={side}>
              <g
                className={css.booster}
                data-landing={landing?.booster || undefined}
                style={landing?.booster ? from(x, top / 2) : undefined}
              >
                <path className={css.nozzle} d={`M${x - 5}-12h10l3 12h-16z`} />
                <rect className={css.shell} x={x - 9} y={top} width="18" height={booster.height - 11} rx="3" />
                <path
                  className={css.trim}
                  d={`M${x - 9} ${top}Q${x - 8} ${top - 15} ${x} ${top - 20}Q${x + 8} ${top - 15} ${x + 9} ${top}z`}
                />
                <path
                  className={css.strut}
                  d={`M${x - side * 9} ${top + 16}h${-side * 5}M${x - side * 9}-24h${-side * 5}`}
                />
              </g>
            </g>
          );
        })}

      {/* Aletas */}
      {[-1, 1].map((side) => (
        <path
          key={side}
          className={css.trim}
          d={`M${side * half} ${bottom - 36}Q${side * (half + 18)} ${bottom - 18} ${side * (half + 18)} ${bottom + 8}L${side * half} ${bottom - 4}z`}
        />
      ))}

      {nozzles.map(({ part, fine, x, y, width }, i) => (
        <g key={part} data-nozzle={part} data-order={i}>
          <path
            className={css.nozzle}
            data-fine={fine}
            data-landing={lands(part) || undefined}
            style={lands(part) ? from(x, y + 8) : undefined}
            d={`M${x - width * 0.22} ${y}h${width * 0.44}l${width * 0.24} 15h${-width * 0.92}z`}
          />
        </g>
      ))}
      <rect className={css.collar} x={-half - 3} y={bottom - 5} width={body + 6} height="7" rx="2" />

      {segments.map(({ part, fine, y, height }) => (
        <g
          key={part}
          className={css.tank}
          data-tank={part}
          data-fine={fine}
          data-landing={lands(part) || undefined}
          style={lands(part) ? from(0, y + height / 2) : undefined}
        >
          <rect className={css.shell} x={-half} y={y} width={body} height={height} />
          <rect className={css.band} x={-half} y={y} width={body} height={Math.min(5, height * 0.3)} />
          {!fine && (
            <>
              <path className={css.patch} d={`M${-half + 4} ${y + height * 0.35}h13v${height * 0.45}h-13z`} />
              <path className={css.rivets} d={`M${half - 15} ${y + height * 0.6}h12`} />
            </>
          )}
        </g>
      ))}

      {/* La mirilla con el combustible que se ha cargado */}
      <rect
        className={css.channel}
        x="-6"
        y={shoulder + 3}
        width="12"
        height={Math.max(0, bottom - shoulder - 9)}
        rx="5"
      />
      {liquid > 0 && (
        <rect
          className={css.liquid}
          data-liquid=""
          x="-4"
          y={bottom - 8 - Math.max(0, liquid - 13)}
          width="8"
          height={Math.max(3, liquid - 13)}
          rx="3"
        />
      )}

      {/* La cápsula sube un puesto cada vez que se agrega un tanque */}
      <g data-nose="">
        <path
          className={css.shell}
          d={`M${-half} ${shoulder}Q${-half + 2} ${nose + 14} 0 ${nose}Q${half - 2} ${nose + 14} ${half} ${shoulder}z`}
        />
        <path className={css.trim} d={`M-11 ${nose + 9}Q-6 ${nose + 2} 0 ${nose}Q6 ${nose + 2} 11 ${nose + 9}z`} />
        <circle className={css.porthole} cx="0" cy={shoulder - 19} r="10" />
        <path className={css.glint} d={`M-5 ${shoulder - 21}q2-5 7-5`} />
        <rect className={css.collar} x={-half - 2} y={shoulder - 3} width={body + 4} height="5" rx="2" />
      </g>
    </g>
  );
};

/** Un dibujo quieto: el cohete en la plataforma o en el destino al que llegó. */
export const Postcard = ({ scene, metrics, destination, fill }: PostcardProps) => {
  const pose = arrivedPose(scene, metrics, destination);

  return (
    <>
      <g transform={`translate(0 ${pose.camera * scene.height})`}>
        <Sky scene={scene} />
        {!destination && <Tower scene={scene} />}
      </g>
      <g transform={`translate(${scene.cx} ${pose.y}) scale(${pose.scale})`}>
        {/* Ya en vuelo, los propulsores laterales se soltaron */}
        <Rocket metrics={destination ? { ...metrics, booster: null } : metrics} fill={fill} flame={pose.flame} />
      </g>
    </>
  );
};

interface PostcardProps {
  scene: Scene;
  metrics: Metrics;
  destination: Destination;
  fill?: number;
}

/** El humo del encendido, a ras de la plataforma (en coordenadas del mundo). */
export const Smoke = ({ scene }: { scene: Scene }) => (
  <g data-smoke="" className={css.smoke} opacity="0">
    {[
      [-82, -8, 17],
      [-58, -14, 22],
      [-30, -6, 18],
      [30, -6, 18],
      [58, -14, 22],
      [84, -8, 16],
      [0, 2, 15]
    ].map(([dx, dy, r]) => (
      <circle key={dx} cx={scene.cx + dx} cy={scene.pad + dy} r={r} />
    ))}
  </g>
);

/** El dibujo pequeño de cada pieza en los botones. */
export const PartPicture = ({ kind }: { kind: 'engine' | 'tank' }) => (
  <svg className={css.picture} viewBox="-30 -34 60 68" aria-hidden="true" focusable="false">
    {kind === 'engine' ? (
      <>
        <rect className={css.collar} x="-12" y="-28" width="24" height="12" rx="3" />
        <path className={css.nozzle} data-fine="true" d="M-8-16h16l12 28h-40z" />
        <path className={css['flame-out']} d="M-14 12Q-12 24 0 32Q12 24 14 12z" />
        <path className={css['flame-in']} d="M-7 12Q-6 18 0 23Q6 18 7 12z" />
      </>
    ) : (
      <>
        <rect className={css.shell} x="-18" y="-30" width="36" height="60" rx="10" />
        <rect className={css.band} x="-18" y="-17" width="36" height="7" />
        <rect className={css.channel} x="-5" y="-4" width="10" height="28" rx="4" />
        <rect className={css.liquid} x="-3" y="6" width="6" height="16" rx="2" />
      </>
    )}
  </svg>
);
