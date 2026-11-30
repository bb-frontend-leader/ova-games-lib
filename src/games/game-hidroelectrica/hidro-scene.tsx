import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { Cloud, Dam, Gauge, Plot, Powerhouse, Rain } from './hidro-pieces';
import { DISTRICTS, i18n } from './lib/constant';
import { flowOf, GATES, litHouses, passes, SCALE } from './lib/dam';
import { NARROW, PLANT, plotAt, WIDE, yOf } from './lib/geometry';

import type { Forecast, Outcome, Phase } from './types/types';

import css from './game-hidroelectrica.module.css';

/** Cuánto tarda el embalse en moverse al soltar el agua (s). */
const RUN_S = 1.7;
const WAVE = `M-48 0${'q 12 -6 24 0t 24 0'.repeat(6)}V14H-48Z`;
const STARS = [
  [150, 26],
  [232, 44],
  [286, 18],
  [352, 56],
  [412, 22]
];

interface Props {
  phase: Phase;
  turn: number;
  /** El nivel del embalse en reposo. */
  level: number;
  forecast: Forecast | null;
  open: boolean[];
  outcome: Outcome | null;
  /** Con la pista, el nivel con el que quedaría el embalse. */
  preview: number | null;
  /** Cuántas preguntas tiene cada barrio y cuántas ya lo encendieron. */
  sizes: number[];
  progress: number[];
  /** El barrio en turno. */
  current: number;
  /** Terminó de moverse el agua. */
  onFlowed: () => void;
}

/** La escena: la represa vista de lado y el pueblo que se va encendiendo. */
export const HidroScene: React.FC<Props> = ({
  phase,
  turn,
  level,
  forecast,
  open,
  outcome,
  preview,
  sizes,
  progress,
  current,
  onFlowed
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const id = useId();
  const [narrow, setNarrow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const waterRef = useRef<SVGRectElement>(null);
  const waveRef = useRef<SVGGElement>(null);
  const tagRef = useRef<SVGGElement>(null);
  const valueRef = useRef<SVGTextElement>(null);
  const spillRef = useRef<SVGPathElement>(null);
  const painted = useRef(level);
  const flowedRef = useRef(onFlowed);
  flowedRef.current = onFlowed;

  useLayoutEffect(() => {
    // Se mide el marco, no la escena: en pantallas bajas la escena se achica sin que haga falta cambiar el dibujo
    const frame = stageRef.current?.parentElement;

    if (!frame) return;

    // Una sección oculta mide cero
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width) setNarrow(contentRect.width < 560);
    });

    observer.observe(frame);

    return () => observer.disconnect();
  }, []);

  /** El agua solo se dibuja aquí: React no toca estos atributos al redibujar. */
  const paint = useCallback((value: number) => {
    const y = yOf(value);

    painted.current = value;
    waterRef.current?.setAttribute('y', String(y));
    waterRef.current?.setAttribute('height', String(PLANT.floor - y));
    waveRef.current?.setAttribute('transform', `translate(0 ${y})`);
    tagRef.current?.setAttribute('transform', `translate(0 ${y})`);
    spillRef.current?.setAttribute('visibility', value > SCALE + 0.2 ? 'visible' : 'hidden');
    if (valueRef.current) valueRef.current.textContent = String(Math.round(value));
  }, []);

  const flowing = phase === 'flow';
  /** Tras soltar el agua se ve cómo quedó; mientras tanto, el nivel en reposo. */
  const shown = phase === 'failed' && outcome ? outcome.after : level;

  useLayoutEffect(() => {
    paint(painted.current);
  }, [paint, narrow]);

  // El nivel cambia sin soltar agua: llovió, o se repite la maniobra
  useGSAP(
    () => {
      if (flowing) return;

      if (!canAnimate || painted.current === shown) {
        paint(shown);
        return;
      }

      const water = { level: painted.current };

      gsap.to(water, { level: shown, duration: 0.8, ease: 'power1.inOut', onUpdate: () => paint(water.level) });
    },
    { dependencies: [shown, flowing, canAnimate], revertOnUpdate: false }
  );

  // La maniobra: llueve, salen los chorros y el embalse llega a su nuevo nivel
  useGSAP(
    () => {
      if (!flowing || !outcome) return;

      if (!canAnimate) {
        paint(outcome.after);
        flowedRef.current();
        return;
      }

      const water = { level };

      gsap
        .timeline({ delay: 0.2 })
        .to(water, { level: outcome.after, duration: RUN_S, ease: 'power1.inOut', onUpdate: () => paint(water.level) })
        .call(() => flowedRef.current(), undefined, '+=0.4');
    },
    { dependencies: [flowing, canAnimate], revertOnUpdate: true }
  );

  const view = narrow ? NARROW : WIDE;
  const operating = phase === 'gates' || flowing || phase === 'failed' || phase === 'lit';
  const flow = flowOf(open);
  /** Sale agua: la turbina gira y los cables llevan energía. */
  const running = flowing || phase === 'lit';
  const lit = progress.filter((done, i) => done === sizes[i]).length;
  const openList = GATES.filter((_, i) => open[i]).join(', ');

  const banner =
    phase === 'wrong'
      ? t.scene.wrong
      : phase === 'lit'
        ? t.scene.lit
        : phase === 'failed' && outcome && !passes(outcome)
          ? outcome.mark === 'ok'
            ? t.scene.lack
            : t.scene[outcome.mark]
          : null;

  return (
    <div
      ref={stageRef}
      className={css.stage}
      data-scene=""
      data-narrow={narrow || undefined}
      data-phase={phase}
      data-running={running && flow > 0 ? '' : undefined}
    >
      <p className="u-sr-only">
        {t.scene.level(level)} {operating && forecast && phase === 'gates' ? `${t.scene.rain(forecast.rain)} ` : ''}
        {operating ? `${t.scene.gates(openList)} ` : ''}
        {t.scene.town(lit, sizes.length)} {phase === 'done' ? '' : t.scene.turn(DISTRICTS[current])}
      </p>

      <svg className={css.view} viewBox={`0 0 ${view.width} ${view.height}`} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#081c36" />
            <stop offset="1" stopColor="#2c6c84" />
          </linearGradient>
          <clipPath id={`${id}-lake`}>
            <rect width={PLANT.face} height={PLANT.floor} />
          </clipPath>
        </defs>

        <rect width={view.width} height={view.height} fill={`url(#${id}-sky)`} />

        {!narrow && <path className={css.hill} d="M470 384C540 190 640 40 720 24S850 70 880 100V384Z" />}

        <g transform={`translate(${view.plant.x} ${view.plant.y}) scale(${view.plant.scale})`}>
          {STARS.map(([x, y]) => (
            <circle key={x} className={css.star} cx={x} cy={y} r="2" />
          ))}
          <path className={css.mountain} d="M0 196L62 112l44 52 62-92 70 104 56-46 76 92 70-50v120H0Z" />

          <g clipPath={`url(#${id}-lake)`}>
            <rect ref={waterRef} className={css.water} data-water="" width={PLANT.face} />
            <g ref={waveRef}>
              <path className={css.wave} d={WAVE} />
            </g>
          </g>

          <Cloud />
          <Rain />

          <rect className={css.earth} y={PLANT.floor} width="292" height={PLANT.height - PLANT.floor} />
          <rect className={css.river} x="292" y={PLANT.floor} width="148" height={PLANT.height - PLANT.floor} />

          <Gauge />
          <Dam open={operating ? open : [false, false, false]} />
          <path ref={spillRef} className={css.spill} d="M196 70H240L296 292H280L228 84H196Z" />
          <Powerhouse flow={running ? flow : 0} />

          {preview !== null && (
            <g className={css.preview} data-preview={preview}>
              <path d={`M0 ${yOf(preview)}H${PLANT.gauge}`} />
              <rect x="6" y={yOf(preview) - 13} width="54" height="26" rx="13" />
              <text x="33" y={yOf(preview) + 6}>
                → {preview}
              </text>
            </g>
          )}

          <g ref={tagRef} className={css.marker}>
            <path d="M104-15h38l13 15-13 15h-38a6 6 0 0 1-6-6V-9a6 6 0 0 1 6-6Z" />
            <text ref={valueRef} data-level="" x="121" y="7" />
          </g>

          {forecast && (phase === 'gates' || flowing) && (
            <g className={css.badge}>
              <rect x="122" y="18" width="52" height="30" rx="15" />
              <text x="148" y="40">
                +{forecast.rain}
              </text>
            </g>
          )}
        </g>

        <path className={css.wire} d={view.wire} />

        {sizes.map((size, i) => {
          const at = plotAt(view.town, sizes.length, i);
          const done = progress[i];

          return (
            <g
              key={DISTRICTS[i]}
              data-district={i}
              data-lit={litHouses(done, size)}
              transform={`translate(${at.x} ${at.y})`}
            >
              <Plot
                name={DISTRICTS[i]}
                lit={litHouses(done, size)}
                progress={`${done}/${size}`}
                complete={done === size}
                current={i === current && phase !== 'done'}
              />
            </g>
          );
        })}
      </svg>

      {banner && (
        <p
          key={`banner-${turn}`}
          className={css.banner}
          data-tone={phase === 'lit' ? 'good' : 'bad'}
          aria-hidden="true"
        >
          {banner}
        </p>
      )}
    </div>
  );
};
