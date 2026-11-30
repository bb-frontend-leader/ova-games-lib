import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate } from '@/hooks';

import { Rider } from './argolla-rider';
import { Arch, Plaza } from './argolla-world';
import { APPROACH_MS, END, LEAD_MS, RIBBONS, ZONE } from './lib/constant';
import { BEAM, HEIGHT, hop, horseAt, LANCE, lanceAt, rear, ringsX, ringY, STAGES, swing, targetX } from './lib/layout';

import type { Phase, Press } from './types/types';

import css from './game-argollas.module.css';

/** Por debajo de este ancho (px) se usa la pista angosta. */
const NARROW = 460;
const INK = '#24160c';
/** Con este avance la lanza sube sola, aunque no se haya pulsado. */
const AUTO_RAISE = 0.86;

interface Props {
  phase: Phase;
  /** Cambia con cada pregunta: las argollas vuelven a colgarse. */
  turn: number;
  /** Una entrada por argolla: `true` si el pregonero la retiró. */
  rings: boolean[];
  /** Argolla elegida. */
  aim: number | null;
  press: Press | null;
  smooth: boolean;
  /** Argollas ganadas en la ronda y cuántas son. */
  caught: number;
  total: number;
  /** El avance de la carrera, para juzgar el pulso en el momento del toque. */
  progress: React.MutableRefObject<number>;
  /** Un toque en el escenario: elige una argolla o, en plena carrera, ensarta. */
  onPick: (slot: number) => void;
  onStrike: () => void;
  /** El caballo entra o sale del tramo de buen pulso. */
  onZone: (inside: boolean) => void;
  onArrive: () => void;
}

/**
 * La plaza: el arco con las argollas, el jinete y las argollas ganadas. Es decorativa: las respuestas se leen y se
 * eligen en la consola. Se monta de nuevo en cada ronda.
 */
export const ArgollaScene: React.FC<Props> = (props) => {
  const { phase, turn, rings, aim, press, smooth, caught, total, progress, onPick, onStrike } = props;
  const canAnimate = useCanAnimate();
  const rootRef = useRef<SVGSVGElement>(null);
  const shown = useRef<Phase | null>(null);
  const [narrow, setNarrow] = useState(false);
  const stage = STAGES[narrow ? 'narrow' : 'wide'];
  const places = ringsX(rings.length, stage);
  const height = ringY(stage);
  const aimX = aim === null ? null : places[aim];
  const goal = aimX === null ? stage.start : targetX(aimX, stage);
  const running = phase === 'run';
  const taken = phase === 'hit' || phase === 'won' || phase === 'done';

  // Los avisos de la animación llaman siempre a la versión actual
  const calls = useRef(props);
  calls.current = props;

  useLayoutEffect(() => {
    const el = rootRef.current;

    if (!el) return;

    // Una sección oculta mide cero: se espera a que se vea
    const measure = () => {
      const size = el.getBoundingClientRect().width;

      if (size) setNarrow(size < NARROW);
    };
    const observer = new ResizeObserver(measure);

    measure();
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  // La carrera: el avance mueve el caballo y cierra el aro de luz
  useLayoutEffect(() => {
    const root = rootRef.current;

    if (!root || !running || !canAnimate) return;

    const horse = root.querySelector('[data-horse]');
    const lance = root.querySelector('[data-lance]');
    const halo = root.querySelector('[data-halo]');
    const pace = smooth ? 'smooth' : 'normal';
    const state = { p: progress.current };
    let inside = false;
    let raised = false;

    gsap.killTweensOf([horse, lance]);
    gsap.set(root.querySelectorAll('[data-rear], [data-hop]'), { clearProps: 'all' });
    root.querySelector('[data-rear]')?.setAttribute('transform', rear(0));
    root.querySelector('[data-hop]')?.setAttribute('transform', hop(0));
    lance?.setAttribute('transform', lanceAt(calls.current.press ? LANCE.aim : LANCE.rest));
    calls.current.onZone(false);

    const draw = () => {
      const p = state.p;
      // Pasada la argolla el caballo apenas avanza, para que la lanza no la deje atrás
      const advance = p <= 1 ? p : 1 + (p - 1) * 0.2;

      progress.current = p;
      horse?.setAttribute('transform', horseAt(stage.start + (goal - stage.start) * advance, stage));
      halo?.setAttribute('r', String(stage.radius + 5 + 62 * Math.max(0, 1 - p)));

      if (!inside && p >= ZONE[pace]) {
        inside = true;
        halo?.setAttribute('data-zone', '');
        calls.current.onZone(true);
      }

      if (!raised && p >= AUTO_RAISE && lance) {
        raised = true;
        gsap.to(lance, { attr: { transform: lanceAt(LANCE.aim) }, duration: 0.16, overwrite: true });
      }
    };

    draw();

    const tween = gsap.to(state, {
      p: END,
      duration: (APPROACH_MS[pace] * (END - state.p)) / 1000,
      delay: state.p ? 0 : LEAD_MS / 1000,
      ease: 'none',
      onUpdate: draw,
      onComplete: () => calls.current.onArrive()
    });

    return () => {
      tween.kill();
      if (lance) gsap.killTweensOf(lance);
    };
  }, [running, canAnimate, stage, goal, smooth, progress]);

  // Al pulsar, la lanza sube de inmediato
  useLayoutEffect(() => {
    const lance = rootRef.current?.querySelector('[data-lance]');

    if (!lance || !running || !press || !canAnimate) return;

    gsap.to(lance, { attr: { transform: lanceAt(LANCE.aim) }, duration: 0.16, overwrite: true });
  }, [press, running, canAnimate]);

  // Las demás posturas: salida, argolla ganada, fallo y celebración
  useLayoutEffect(() => {
    const root = rootRef.current;
    const came = shown.current;

    shown.current = phase;

    if (!root || (running && canAnimate)) return;

    const q = gsap.utils.selector(root);
    const horse = q('[data-horse]');
    const lance = q('[data-lance]');
    const rearer = q('[data-rear]');
    const jumper = q('[data-hop]');
    const fans = q('[data-fan] > g');
    const hanging = aim === null ? [] : q(`[data-ring="${aim}"] [data-swing]`);
    const animate = canAnimate && came !== null && came !== phase;
    const timeline = gsap.timeline();
    const at = (x: number) => ({ transform: horseAt(x, stage) });
    const spear = (angle: number) => ({ transform: lanceAt(angle) });

    gsap.killTweensOf([...horse, ...lance, ...rearer, ...jumper, ...fans, ...hanging]);
    gsap.set(rearer, { attr: { transform: rear(0) } });
    gsap.set(jumper, { attr: { transform: hop(0) } });
    if (fans.length) gsap.set(fans, { y: 0 });

    if (running || phase === 'ask') {
      gsap.set(lance, { attr: spear(LANCE.rest) });

      if (animate) timeline.fromTo(horse, { attr: at(-130) }, { attr: at(stage.start), duration: 0.6 });
      else gsap.set(horse, { attr: at(stage.start) });
    } else if (phase === 'miss') {
      if (!animate) {
        gsap.set(horse, { attr: at(goal) });
        gsap.set(lance, { attr: spear(LANCE.down) });
      } else {
        // La argolla se bambolea, la lanza cae y el caballo corcovea
        timeline.to(lance, { attr: spear(LANCE.down), duration: 0.3, ease: 'bounce.out' }, 0);
        timeline.to(rearer, { attr: { transform: rear(-17) }, duration: 0.28, repeat: 1, yoyo: true }, 0.1);

        if (hanging.length && aimX !== null) {
          [22, -15, 8, -4, 0].forEach((angle, i) =>
            timeline.to(
              hanging,
              { attr: { transform: swing(angle, aimX) }, duration: 0.2, ease: 'sine.inOut' },
              i * 0.2
            )
          );
        }
      }
    } else if (!animate) {
      gsap.set(horse, { attr: at(goal + stage.creep) });
      gsap.set(lance, { attr: spear(LANCE.up) });
    } else if (phase === 'hit') {
      timeline.to(horse, { attr: at(goal + stage.creep), duration: 0.6, ease: 'power2.out' }, 0);
      timeline.to(lance, { attr: spear(LANCE.up), duration: 0.4, ease: 'back.out(2)' }, 0);
      timeline.to(jumper, { attr: { transform: hop(-14) }, duration: 0.16, repeat: 3, yoyo: true }, 0.1);
    } else if (phase === 'won') {
      timeline.to(horse, { attr: at(goal + stage.creep), duration: 0.5, ease: 'power2.out' }, 0);
      timeline.to(lance, { attr: spear(LANCE.up), duration: 0.4, ease: 'back.out(2)' }, 0);
      timeline.to(rearer, { attr: { transform: rear(-20) }, duration: 0.35, repeat: 3, yoyo: true }, 0.4);
      timeline.to(lance, { attr: spear(LANCE.up - 14), duration: 0.18, repeat: 7, yoyo: true }, 0.5);
      if (fans.length) timeline.to(fans, { y: -12, duration: 0.2, repeat: 7, yoyo: true, stagger: 0.03 }, 0.2);
    }

    return () => {
      timeline.kill();
    };
    // La argolla elegida y su sitio solo cambian junto con la fase o el turno
  }, [phase, turn, canAnimate, stage, running, aim, aimX, goal]);

  const prize = taken && aim !== null ? RIBBONS[aim] : undefined;
  const mood = taken ? 'happy' : phase === 'miss' ? 'sad' : 'ready';

  return (
    <svg
      ref={rootRef}
      className={css.scene}
      viewBox={`0 0 ${stage.width} ${HEIGHT}`}
      data-narrow={narrow || undefined}
      data-gait={running ? 'gallop' : undefined}
      aria-hidden="true"
      focusable="false"
      onClick={running ? onStrike : undefined}
    >
      <Plaza width={stage.width} />
      <Arch from={stage.rings[0] - (narrow ? 34 : 52)} to={stage.rings[1] + (narrow ? 27 : 48)} width={stage.width} />

      {rings.map((out, slot) => {
        const x = places[slot];
        const y = out ? BEAM + 68 : height;
        const gone = taken && slot === aim;
        const choose = phase === 'ask' && !out;

        return (
          <g
            key={`${turn}-${slot}`}
            className={css.target}
            data-ring={slot}
            data-choose={choose || undefined}
            data-ruled={out || undefined}
            onClick={choose ? () => onPick(slot) : undefined}
          >
            <rect x={x - 25} y={BEAM} width="50" height={height - BEAM + 28} fill="transparent" />
            <g data-swing="" transform={swing(0, x)}>
              <g className={css.sway} style={{ transformOrigin: `${x}px ${BEAM}px` }}>
                <path
                  d={`M${x - 4} ${BEAM}h8v${(gone ? BEAM + 74 : y - stage.radius) - BEAM}l-4-5-4 5Z`}
                  fill={RIBBONS[slot]}
                  stroke={INK}
                  strokeWidth="1.500"
                  strokeLinejoin="round"
                />
                {!gone && (
                  <g className={css.hoop}>
                    <circle cx={x} cy={y} r={stage.radius} fill="none" stroke={INK} strokeWidth="9" />
                    <circle cx={x} cy={y} r={stage.radius} fill="none" stroke="#ffd23f" strokeWidth="5" />
                  </g>
                )}
                <circle cx={x} cy={BEAM + 32} r="15" fill={RIBBONS[slot]} stroke="#ffffff" strokeWidth="3" />
                <text className={css.mark} x={x} y={BEAM + 38.5}>
                  {out ? '✕' : slot + 1}
                </text>
              </g>
            </g>
          </g>
        );
      })}

      {running && aimX !== null && canAnimate && (
        <circle key={turn} className={css.halo} data-halo="" cx={aimX} cy={height} r={stage.radius + 67} />
      )}

      <g data-horse="" transform="translate(-240 366) scale(1)">
        <ellipse cx="-4" cy="3" rx="82" ry="9" fill={INK} opacity="0.22" />
        <g className={css.dust} fill="#f3d6a6">
          <circle cx="-86" cy="-6" r="11" />
          <circle cx="-108" cy="-14" r="8" />
          <circle cx="-126" cy="-5" r="6" />
        </g>
        <Rider mood={mood} prize={prize} />
      </g>

      {/* Las argollas ganadas en la ronda */}
      <g>
        <rect
          x="8"
          y="10"
          width={total * 26 + 12}
          height="46"
          rx="10"
          fill="#fff7e2"
          stroke={INK}
          strokeWidth="2.500"
        />
        {Array.from({ length: total }, (_, i) => (
          <g key={i} transform={`translate(${27 + i * 26} 29)`}>
            {i < caught ? (
              <g className={css.won} data-new={i === caught - 1 || undefined}>
                <path d="M-5 6v21l5-6 5 6V6Z" fill={RIBBONS[i % RIBBONS.length]} stroke={INK} strokeWidth="1.500" />
                <circle r="8" fill="none" stroke={INK} strokeWidth="6" />
                <circle r="8" fill="none" stroke="#ffd23f" strokeWidth="3" />
              </g>
            ) : (
              <circle cy="4" r="8" fill="none" stroke="#8a7650" strokeWidth="2" strokeDasharray="4 4" />
            )}
          </g>
        ))}
      </g>
    </svg>
  );
};
