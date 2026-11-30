import { useId } from 'react';

import { gearPath, ROOT_CM, type Scene, TIP_CM } from './lib/geometry';

import type { Theme } from './types/types';

import css from './game-engranajes.module.css';

export type GearKind = 'motor' | 'output' | 'brass' | 'iron' | 'rust';

const times = <T,>(count: number, of: (i: number) => T) => Array.from({ length: count }, (_, i) => of(i));

const polar = (radius: number, degrees: number) => {
  const angle = (degrees * Math.PI) / 180;

  return [Math.cos(angle) * radius, Math.sin(angle) * radius].map((value) => Math.round(value * 100) / 100);
};

/** El tablero perforado del taller. */
export const Board = ({ width, height }: { width: number; height: number }) => {
  const holes = `holes-${useId().replace(/:/g, '')}`;

  return (
    <>
      <defs>
        <pattern id={holes} width="24" height="24" patternUnits="userSpaceOnUse">
          <circle className={css['hole-light']} cx="12" cy="13" r="3.4" />
          <circle className={css.hole} cx="12" cy="12" r="3" />
        </pattern>
      </defs>
      <rect className={css.board} width={width} height={height} />
      <rect fill={`url(#${holes})`} width={width} height={height} />
    </>
  );
};

/** Un engranaje centrado en (0, 0). Quien lo usa lo mueve y lo gira. */
export const Gear = ({ cm, unit, kind }: { cm: number; unit: number; kind: GearKind }) => {
  const root = (cm - ROOT_CM) * unit;
  const hub = Math.min(0.62 * unit, root * 0.6);
  /** Los huecos entre radios, solo donde caben. */
  const holes = cm >= 2 ? cm + 2 : 0;

  return (
    <g className={css.gear} data-kind={kind}>
      <path className={css.teeth} d={gearPath(cm, unit)} />
      <circle className={css.rim} r={root * 0.8} />
      {times(holes, (i) => {
        const [x, y] = polar((root * 0.8 + hub) / 2, (360 / holes) * i);

        return (
          <circle
            key={i}
            className={css.cut}
            cx={x}
            cy={y}
            r={Math.min((root * 0.8 - hub) * 0.34, (Math.PI * (root * 0.8 + hub)) / holes / 3)}
          />
        );
      })}
      <circle className={css.hub} r={hub} />
      <circle className={css.axle} r={hub * 0.45} />
      {/* La chaveta: deja ver que está girando */}
      <rect className={css.axle} x={-hub * 0.14} y={-hub * 0.82} width={hub * 0.28} height={hub * 0.5} />
    </g>
  );
};

/** El perno donde va un engranaje que todavía no está. */
export const Pin = ({ unit, current }: { unit: number; current: boolean }) => (
  <g className={css.pin} data-current={current || undefined}>
    {current && <circle className={css['pin-halo']} r={unit * 0.95} />}
    <circle className={css['pin-base']} r={unit * 0.45} />
    <circle className={css['pin-top']} r={unit * 0.18} />
  </g>
);

/** Flecha curva con el sentido del giro. La punta mide lo mismo en cualquier engranaje. */
export const SpinArrow = ({ radius, spin }: { radius: number; spin: 1 | -1 }) => {
  const from = polar(radius, 150);
  const to = polar(radius, 40);
  const head = Math.min(9, radius * 0.5);
  /** Hacia donde avanza la flecha al llegar al final, y hacia afuera. */
  const ahead = polar(head * 1.3, 130);
  const out = polar(head * 0.85, 40);
  const point = (sign: number) => [to[0] + out[0] * sign, to[1] + out[1] * sign];
  const tip = [to[0] + ahead[0], to[1] + ahead[1]];

  return (
    <g className={css.arrow} transform={`scale(${spin} 1)`}>
      <path className={css['arrow-halo']} d={`M${from}A${radius} ${radius} 0 1 1 ${to}`} />
      <path className={css['arrow-line']} d={`M${from}A${radius} ${radius} 0 1 1 ${to}`} />
      <path className={css['arrow-head']} d={`M${point(1)}L${tip}L${point(-1)}Z`} />
    </g>
  );
};

/** Una etiqueta sobre el tablero. */
export const Tag = ({ text, size, tone }: { text: string; size: number; tone?: 'bad' | 'motor' | 'ask' }) => {
  const width = text.length * size * 0.6 + size;

  return (
    <g className={css.chip} data-tone={tone}>
      <rect x={-width / 2} y={-size * 0.82} width={width} height={size * 1.64} rx={size * 0.82} />
      <text y={size * 0.35} fontSize={size}>
        {text}
      </text>
    </g>
  );
};

/** La polea grande de la máquina. */
export const Pulley = ({ radius }: { radius: number }) => (
  <>
    <circle className={css.pulley} r={radius} />
    <path className={css.spoke} d={`M${-radius * 0.7} 0H${radius * 0.7}M0 ${-radius * 0.7}V${radius * 0.7}`} />
  </>
);

/**
 * Las máquinas, en un recuadro de 120 × 110 centrado en (0, 0). Lo que se mueve lleva `data-spin` (gira, en
 * proporción a la polea), `data-bob` (sube y baja), `data-fall` (cae) o `data-grow` (se va llenando).
 */
export const MachineArt = ({ theme }: { theme: Theme }) => {
  if (theme === 'pulper') {
    return (
      <g className={css.art}>
        <path className={css.wood} d="M-34 50L-24 6H20L30 50H20L14 22H-18L-24 50Z" />
        <path className={css.steel} d="M-34-48H26L12-22H-20Z" />
        {[
          [-22, -50],
          [-10, -53],
          [3, -50],
          [15, -52],
          [-4, -47],
          [9, -46]
        ].map(([x, y]) => (
          <circle key={`${x},${y}`} className={css.cherry} cx={x} cy={y} r="6" />
        ))}
        <g transform="translate(-4 -2)">
          <g data-spin="1">
            <circle className={css.copper} r="21" />
            {times(8, (i) => (
              <circle key={i} className={css.knob} cx={polar(14, i * 45)[0]} cy={polar(14, i * 45)[1]} r="2.8" />
            ))}
            <circle className={css.steel} r="5" />
          </g>
        </g>
        <path className={css.sack} d="M24 52C18 40 24 30 32 30H44C52 30 58 40 52 52Z" />
        <g transform="translate(38 32)">
          <g data-grow="">
            <path className={css.bean} d="M-13 0C-10-12 10-12 13 0Z" />
          </g>
        </g>
        {[0, 0.34, 0.67].map((at) => (
          <g key={at} transform="translate(26 6)">
            <ellipse className={css.bean} data-fall={at} rx="3.2" ry="4.2" />
          </g>
        ))}
      </g>
    );
  }

  if (theme === 'trapiche') {
    return (
      <g className={css.art}>
        <path className={css.wood} d="M-40-40H44V-30H-40ZM-34-30H-24V50H-34ZM28-30H38V50H28Z" />
        {[-8, 2, 12].map((y) => (
          <g key={y}>
            <rect className={css.cane} x="-58" y={y - 3.5} width="52" height="7" rx="3" />
            <path className={css.node} d={`M-44 ${y - 4}V${y + 4}M-26 ${y - 4}V${y + 4}`} />
          </g>
        ))}
        {[
          [-8, -1],
          [16, 1]
        ].map(([x, way]) => (
          <g key={x} transform={`translate(${x + 2} 2)`}>
            <g data-spin={-way}>
              <circle className={css.steel} r="12.5" />
              <path className={css.spoke} d="M-12 0H12M0-12V12M-9-9L9 9M-9 9L9-9" />
              <circle className={css.copper} r="4" />
            </g>
          </g>
        ))}
        {[0.1, 0.45, 0.8].map((at) => (
          <g key={at} transform="translate(6 17)">
            <circle className={css.juice} data-fall={at} r="3" />
          </g>
        ))}
        <path className={css.copper} d="M-12 34H26L20 52H-6Z" />
        <g transform="translate(7 36)">
          <g data-grow="">
            <ellipse className={css.juice} cy="-1" rx="16" ry="4" />
          </g>
        </g>
      </g>
    );
  }

  if (theme === 'corn') {
    return (
      <g className={css.art}>
        <path className={css.wood} d="M-30 20H30V28H22L28 52H18L12 28H-12L-18 52H-28L-22 28H-30Z" />
        <path className={css.steel} d="M-44-46H-4L-16-22H-32Z" />
        {[
          [-36, -48],
          [-27, -51],
          [-18, -48],
          [-10, -50],
          [-23, -45]
        ].map(([x, y]) => (
          <ellipse key={`${x},${y}`} className={css.kernel} cx={x} cy={y} rx="4.5" ry="5.5" />
        ))}
        <path className={css.steel} d="M-30-22H-14V-6H-30Z" />
        <g transform="translate(0 0)">
          <g data-spin="1">
            <circle className={css.copper} r="22" />
            <circle className={css.steel} r="15" />
            <path className={css.spoke} d="M-14 0H14M0-14V14M-10-10L10 10M-10 10L10-10" />
            <circle className={css.copper} r="4.5" />
          </g>
        </g>
        {[0.2, 0.55, 0.85].map((at) => (
          <g key={at} transform="translate(30 4)">
            <circle className={css.flour} data-fall={at} r="2.8" />
          </g>
        ))}
        <path className={css.sack} d="M24 40H56L50 53H30Z" />
        <g transform="translate(40 41)">
          <g data-grow="">
            <path className={css.flour} d="M-14 0C-8-16 8-16 14 0Z" />
          </g>
        </g>
      </g>
    );
  }

  if (theme === 'clock') {
    return (
      <g className={css.art}>
        <path className={css.brick} d="M-34-26H34V52H-34Z" />
        <path className={css.roof} d="M-42-26L0-55L42-26Z" />
        <circle className={css.dial} cy="4" r="26" />
        {times(12, (i) => {
          const [x1, y1] = polar(22, i * 30);
          const [x2, y2] = polar(i % 3 ? 20 : 17.5, i * 30);

          return <path key={i} className={css.mark} d={`M${x1} ${y1 + 4}L${x2} ${y2 + 4}`} />;
        })}
        <g transform="translate(0 4)">
          <g data-spin="0.083">
            <path className={css['hand-hour']} d="M0 3V-12" />
          </g>
          <g data-spin="1">
            <path className={css['hand-minute']} d="M0 4V-19" />
          </g>
          <circle className={css.copper} r="3.2" />
        </g>
        <path className={css.door} d="M-9 52V42A9 9 0 0 1 9 42V52Z" />
      </g>
    );
  }

  return (
    <g className={css.art}>
      <path className={css.steel} d="M-3-30H3V40H-3Z" />
      {[
        [-32, 0],
        [0, 2.1],
        [32, 4.2]
      ].map(([x, at]) => (
        <g key={x} transform={`translate(${x} 14)`}>
          <path className={css.spoke} d="M0-34V22" />
          <g data-bob={at}>
            <path
              className={css.horse}
              d="M-13 2C-13-6-4-6 2-4L5-14C9-17 13-13 14-9L9-8L9 2C9 7 5 8 2 7L4 15H0L-3 7H-6L-9 15H-13L-10 5C-12 5-13 4-13 2Z"
            />
          </g>
        </g>
      ))}
      <path className={css.roof} d="M-50-22L0-50L50-22Z" />
      <path className={css.awning} d="M-50-22Q-37.5-12-25-22Q-12.5-12 0-22Q12.5-12 25-22Q37.5-12 50-22Z" />
      <path className={css.spoke} d="M0-50V-56" />
      <path className={css.awning} d="M0-56L14-53L0-49Z" />
      <path className={css.wood} d="M-50 38H50L44 50H-44Z" />
    </g>
  );
};

/** El recuadro donde está la máquina, con su polea. */
export const Panel = ({ scene }: { scene: Scene }) => (
  <rect
    className={css.panel}
    x={scene.panel.x}
    y={scene.panel.y}
    width={scene.panel.width}
    height={scene.panel.height}
    rx="14"
  />
);

/** Un engranaje suelto para la bandeja: todos en la misma escala, así se comparan a simple vista. */
export const TrayGear = ({ cm, kind }: { cm: number; kind: GearKind }) => {
  const unit = 10;
  const half = (5 + TIP_CM) * unit + 1;

  return (
    <svg
      className={css.picture}
      viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`}
      aria-hidden="true"
      focusable="false"
    >
      <Gear cm={cm} unit={unit} kind={kind} />
    </svg>
  );
};

/** La portada y las fotos del informe: la máquina sola, sobre el tablero. */
export const MachinePhoto = ({ theme }: { theme: Theme }) => (
  <svg className={css.photo} viewBox="-70 -66 140 128" aria-hidden="true" focusable="false">
    <rect className={css.panel} x="-68" y="-64" width="136" height="124" rx="14" />
    <MachineArt theme={theme} />
  </svg>
);
