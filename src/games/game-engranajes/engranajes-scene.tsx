import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { Board, Gear, type GearKind, MachineArt, Panel, Pin, Pulley, SpinArrow, Tag } from './engranajes-pieces';
import { i18n } from './lib/constant';
import { fitOf, outputSpin, speedOf, spinOf } from './lib/gears';
import { beltPath, chainOf, rotationOf, RUN_ANGLE, SCENES } from './lib/geometry';

import type { Machine, Phase } from './types/types';

import css from './game-engranajes.module.css';

/** Lo que dura la máquina encendida (s). */
const RUN_S = 3.4;
/** Cuánto se menea la cadena al probar un tamaño (grados del motor). */
const NUDGE = 26;
const MACHINE_PULLEY = 15;

interface Props {
  phase: Phase;
  turn: number;
  machine: Machine;
  /** Engranajes puestos en esta máquina, en orden. */
  placed: GearKind[];
  /** El material del engranaje que está en juego. */
  reward: GearKind;
  /** Tamaño puesto que no encaja. */
  misfit: number | null;
  /** La máquina terminó de verse funcionando. */
  onRan: () => void;
}

/** La escena: el tablero con la cadena entre el motor y la máquina. */
export const EngranajesScene: React.FC<Props> = ({ phase, turn, machine, placed, reward, misfit, onRan }) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const [narrow, setNarrow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const ranRef = useRef(onRan);
  ranRef.current = onRan;

  useLayoutEffect(() => {
    // Se mide el marco, no la escena: en pantallas bajas la escena se achica sin que haga falta cambiar el dibujo
    const frame = stageRef.current?.parentElement;

    if (!frame) return;

    // Una sección oculta mide cero
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width) setNarrow(contentRect.width < 460);
    });

    observer.observe(frame);

    return () => observer.disconnect();
  }, []);

  const scene = SCENES[narrow ? 'narrow' : 'wide'];
  const { unit, gears } = chainOf(scene, machine.radii);
  const total = machine.trays.length;
  const installed = placed.length;
  const output = gears.length - 1;
  const motor = machine.radii[0];
  const running = phase === 'run';
  const stopped = phase === 'ran' || phase === 'done';
  /** El eje que se está llenando. */
  const open = installed < total ? installed + 1 : null;
  const measuring = phase === 'fit' && open !== null;
  const wrongSize = measuring && misfit !== null ? misfit : null;
  const fit = wrongSize !== null && open !== null ? fitOf(wrongSize, machine.radii[open]) : null;
  const shaftPulley = Math.max(7, unit * 0.62);
  const text = scene.text;

  /** Gira la cadena y mueve la máquina. Estos atributos solo se escriben aquí. */
  const draw = (angle: number) => {
    const stage = stageRef.current;

    if (!stage) return;

    const each = (selector: string, apply: (el: SVGElement, value: number) => void, key: string) =>
      stage.querySelectorAll<SVGElement>(selector).forEach((el) => apply(el, Number(el.dataset[key])));
    const turned = angle * speedOf(machine) * outputSpin(machine);
    const progress = angle / RUN_ANGLE;

    each(
      '[data-gear]',
      (el, i) => {
        const gear = gears[i];

        if (gear) el.setAttribute('transform', `rotate(${rotationOf(gear, motor, spinOf(machine, i), angle)})`);
      },
      'gear'
    );
    each(
      '[data-spin]',
      (el, ratio) => el.setAttribute('transform', `rotate(${(turned * ratio * 180) / Math.PI})`),
      'spin'
    );
    each('[data-bob]', (el, at) => el.setAttribute('transform', `translate(0 ${Math.sin(angle * 2 + at) * 5})`), 'bob');
    each(
      '[data-fall]',
      (el, at) => {
        const fall = (progress * 7 + at) % 1;

        el.setAttribute('transform', `translate(0 ${fall * 28})`);
        el.setAttribute('opacity', progress > 0 && progress < 1 ? '1' : '0');
      },
      'fall'
    );
    each('[data-grow]', (el) => el.setAttribute('transform', `scale(${progress})`), 'grow');
    stage
      .querySelectorAll<SVGElement>('[data-belt]')
      .forEach((el) => el.setAttribute('stroke-dashoffset', String(-turned * shaftPulley)));
  };

  // Al encender: el motor arranca, la cadena gira y la máquina trabaja
  useGSAP(
    () => {
      if (!running) return;

      if (!canAnimate) {
        ranRef.current();
        return;
      }

      const motion = { angle: 0 };

      draw(0);
      gsap.to(motion, {
        angle: RUN_ANGLE,
        duration: RUN_S,
        delay: 0.3,
        ease: 'power1.inOut',
        onUpdate: () => draw(motion.angle),
        onComplete: () => ranRef.current()
      });
    },
    { scope: stageRef, dependencies: [running, narrow, canAnimate], revertOnUpdate: true }
  );

  // Quieta: antes de encender o como quedó
  useLayoutEffect(() => {
    if (!running) draw(stopped ? RUN_ANGLE : 0);
  });

  /** Medida entre dos ejes: dirección y punto a una distancia del primero. */
  const along = (from: number, to: number) => {
    const a = gears[from];
    const b = gears[to];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    const dx = (b.x - a.x) / length;
    const dy = (b.y - a.y) / length;
    // La perpendicular que apunta hacia arriba (o hacia la izquierda)
    const flip = (scene.vertical ? dy : -dx) > 0 ? -1 : 1;

    return {
      a,
      b,
      dx,
      dy,
      nx: -dy * flip,
      ny: dx * flip,
      at: (distance: number) => ({ x: a.x + dx * distance, y: a.y + dy * distance })
    };
  };

  const measure = measuring && open !== null ? along(open - 1, open) : null;
  const bad =
    measure && wrongSize !== null && open !== null
      ? {
          from: measure.at(gears[open - 1].cm * unit),
          to: measure.at((gears[open - 1].cm + machine.radii[open] - wrongSize) * unit),
          cm: Math.abs(wrongSize - machine.radii[open])
        }
      : null;

  /** Un engranaje de la cadena: posición, meneo (CSS) y giro (lo escribe `draw`). */
  const link = (i: number, kind: GearKind, landing = false) => (
    <g key={i} transform={`translate(${gears[i].x} ${gears[i].y})`} data-chain={i}>
      <g className={css.drop} data-landing={landing || undefined}>
        <g
          className={css.turning}
          data-linked={i <= installed || installed === total || undefined}
          style={{ '--turn': `${(NUDGE * spinOf(machine, i) * motor) / gears[i].cm}deg` } as React.CSSProperties}
        >
          <g data-gear={i}>
            <Gear cm={gears[i].cm} unit={unit} kind={kind} />
          </g>
        </g>
      </g>
    </g>
  );

  /** Dónde va una etiqueta junto a la línea de medida: apartada lo justo según su tamaño, a un lado o al otro. */
  const beside = (line: NonNullable<typeof measure>, label: string, size: number, side: 1 | -1) => {
    const reach = ((label.length * size * 0.6 + size) / 2) * Math.abs(line.nx) + size * 0.82 * Math.abs(line.ny) + 7;

    return `translate(${(line.a.x + line.b.x) / 2 + line.nx * reach * side} ${(line.a.y + line.b.y) / 2 + line.ny * reach * side})`;
  };

  const banner =
    phase === 'wrong' ? t.scene.wrong : fit && fit !== 'ok' ? t.scene[fit] : phase === 'ran' ? t.scene.works : null;
  const showArrows = running || stopped;
  const motorGear = gears[0];

  return (
    <div
      ref={stageRef}
      className={css.stage}
      data-scene=""
      data-narrow={narrow || undefined}
      data-phase={phase}
      data-misfit={fit ?? undefined}
      data-banner={banner ? '' : undefined}
    >
      <svg className={css.view} viewBox={`0 0 ${scene.width} ${scene.height}`} aria-hidden="true" focusable="false">
        <Board width={scene.width} height={scene.height} />
        <Panel scene={scene} />

        {/* Los pernos que faltan */}
        {open !== null &&
          Array.from({ length: total - installed }, (_, n) => installed + 1 + n).map((i) => (
            <g key={i} transform={`translate(${gears[i].x} ${gears[i].y})`}>
              <Pin unit={unit} current={i === open && wrongSize === null} />
            </g>
          ))}

        {link(0, 'motor')}
        {placed.map((kind, n) => link(n + 1, kind, phase === 'placed' && n === installed - 1))}
        {link(output, 'output')}

        {wrongSize !== null && open !== null && (
          <g key={`misfit-${turn}`} transform={`translate(${gears[open].x} ${gears[open].y})`} data-misfit-gear="">
            <g className={css.drop} data-landing="">
              <g className={css.misfit}>
                <g transform={`rotate(${rotationOf(gears[open], motor, spinOf(machine, open), 0)})`}>
                  <Gear cm={wrongSize} unit={unit} kind={reward} />
                </g>
              </g>
            </g>
          </g>
        )}

        {phase === 'wrong' && open !== null && (
          <g key={`rust-${turn}`} transform={`translate(${gears[open].x} ${gears[open].y})`}>
            <g className={css.rust} data-rust="">
              <Gear cm={2} unit={unit} kind="rust" />
            </g>
          </g>
        )}

        {/* La correa hasta la máquina */}
        <path className={css['belt-back']} d={beltPath(gears[output], shaftPulley, scene.pulley, MACHINE_PULLEY)} />
        <path
          className={css.belt}
          data-belt=""
          d={beltPath(gears[output], shaftPulley, scene.pulley, MACHINE_PULLEY)}
        />
        <g transform={`translate(${gears[output].x} ${gears[output].y})`}>
          <g data-spin="1">
            <Pulley radius={shaftPulley} />
          </g>
        </g>

        <g transform={`translate(${scene.art.x} ${scene.art.y}) scale(${scene.art.scale})`}>
          <MachineArt key={machine.theme} theme={machine.theme} />
        </g>
        <g transform={`translate(${scene.pulley.x} ${scene.pulley.y})`}>
          <g data-spin="1">
            <Pulley radius={MACHINE_PULLEY} />
          </g>
        </g>

        {showArrows &&
          gears.map((gear, i) => (
            <g key={i} transform={`translate(${gear.x} ${gear.y})`}>
              <SpinArrow radius={gear.cm * unit * 0.64} spin={spinOf(machine, i)} />
            </g>
          ))}

        {!showArrows && !measuring && (
          <g transform={`translate(${motorGear.x} ${motorGear.y})`}>
            <SpinArrow radius={motorGear.cm * unit * 0.64} spin={machine.motor} />
          </g>
        )}

        {/* En angosto la cadena sube: debajo del motor queda libre */}
        {!measuring && (
          <g
            transform={`translate(${motorGear.x} ${motorGear.y + motorGear.cm * unit * (scene.vertical ? 1 : 0.66) + (scene.vertical ? 6 : 0)})`}
          >
            <Tag text={t.motor} size={text} tone="motor" />
          </g>
        )}

        {phase === 'predict' && (
          <g
            transform={`translate(${gears[output].x} ${gears[output].y - Math.max(gears[output].cm * unit * 0.68, shaftPulley + text * 1.35)})`}
          >
            <Tag text="?" size={text * 1.3} tone="ask" />
          </g>
        )}

        {/* La medida entre ejes y el radio del anterior */}
        {measure && open !== null && (
          <g data-measure="">
            <path className={css['measure-halo']} d={`M${measure.a.x} ${measure.a.y}L${measure.b.x} ${measure.b.y}`} />
            <path className={css.measure} d={`M${measure.a.x} ${measure.a.y}L${measure.b.x} ${measure.b.y}`} />
            {[measure.a, measure.b].map(({ x, y }) => (
              <circle key={`${x}-${y}`} className={css['measure-end']} cx={x} cy={y} r="4" />
            ))}
            {bad && <path className={css['bad-line']} d={`M${bad.from.x} ${bad.from.y}L${bad.to.x} ${bad.to.y}`} />}
            <g transform={beside(measure, t.cm(gears[open - 1].cm + machine.radii[open]), text * 1.1, 1)}>
              <Tag text={t.cm(gears[open - 1].cm + machine.radii[open])} size={text * 1.1} />
            </g>
            <g
              transform={`translate(${measure.a.x - measure.dx * measure.a.cm * unit * 0.55} ${measure.a.y - measure.dy * measure.a.cm * unit * 0.55})`}
            >
              <Tag text={t.radiusShort(measure.a.cm)} size={text} tone="motor" />
            </g>
            {bad && fit && fit !== 'ok' && (
              <g transform={beside(measure, t.scene[fit === 'big' ? 'over' : 'short'](bad.cm), text, -1)}>
                <Tag text={t.scene[fit === 'big' ? 'over' : 'short'](bad.cm)} size={text} tone="bad" />
              </g>
            )}
          </g>
        )}
      </svg>

      {/* El nombre ya está en el texto bajo la escena */}
      <p
        className={css.nameplate}
        style={{
          left: `${(scene.label.x / scene.width) * 100}%`,
          top: `${(scene.label.y / scene.height) * 100}%`,
          width: `${(scene.label.width / scene.width) * 100}%`
        }}
        aria-hidden="true"
      >
        {t.machines[machine.theme].name}
      </p>

      {banner && (
        <p
          key={`${phase}-${turn}`}
          className={css.banner}
          data-tone={phase === 'ran' ? 'good' : 'bad'}
          aria-hidden="true"
        >
          {banner}
        </p>
      )}
    </div>
  );
};
