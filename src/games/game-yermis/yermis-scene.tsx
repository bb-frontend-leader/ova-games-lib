import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';

import { i18n } from './lib/constant';
import type { Point } from './lib/geometry';
import { ballAt, BOUNCED, FLOOR, HAND, liftAt, MOMENT, RUNNER_X, TARGET, THROW_MS, THROWER_X } from './lib/geometry';
import {
  Ball,
  Fallen,
  Mate,
  type Pose,
  Runner,
  Slipped,
  Street,
  Thrower,
  type ThrowerPose,
  Tower
} from './yermis-pieces';

import type { Phase, Pitch, Throw } from './types/types';

import css from './game-yermis.module.css';

/** Arriba queda cielo para el cartel; en angosto se recortan los lados. */
const VIEW = { wide: '0 0 600 380', narrow: '45 -25 495 405' };

/** En qué parte del pelotazo va: el ponchador apunta, quien juega hace su movida y se ve cómo quedó. */
type Step = 'wind' | 'move' | 'after';

interface Props {
  phase: Phase;
  /** El pelotazo que viene. */
  pitch: Pitch | null;
  /** El pelotazo en el aire o el último. */
  shot: Throw | null;
  stacked: number;
  pending: number;
  total: number;
}

const place = (node: SVGGElement | null, { x, y }: Point) => node?.setAttribute('transform', `translate(${x} ${y})`);

/** La calle con la torre, quien juega y el ponchador. */
export const YermisScene: React.FC<Props> = ({ phase, pitch, shot, stacked, pending, total }) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const [narrow, setNarrow] = useState(false);
  const [step, setStep] = useState<Step>('wind');
  const stageRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<SVGGElement>(null);
  const runnerRef = useRef<SVGGElement>(null);
  /** Cuántas tapas había: las que se suman caen desde arriba. */
  const [towers, setTowers] = useState({ now: stacked, before: stacked });

  if (towers.now !== stacked) setTowers({ now: stacked, before: towers.now });

  useLayoutEffect(() => {
    // Se mide el marco, no la escena: en pantallas bajas la escena se achica sin que haga falta recortarla
    const frame = stageRef.current?.parentElement;

    if (!frame) return;

    // Una sección oculta mide cero
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width) setNarrow(contentRect.width < 460);
    });

    observer.observe(frame);

    return () => observer.disconnect();
  }, []);

  // El pelotazo y, en los demás pasos, la pelota y quien juega en su sitio
  useLayoutEffect(() => {
    const standing = { x: RUNNER_X, y: FLOOR };

    if (phase !== 'throw') {
      let rest = BOUNCED;

      if (phase === 'dodge' && pitch) rest = HAND[pitch.arm];
      else if (phase === 'ask' || phase === 'wrong') rest = HAND.idle;
      // Atajada: la pelota se queda en las manos
      else if (phase === 'result' && shot?.safe && shot.move === 'catch') rest = TARGET[shot.look];

      place(ballRef.current, rest);
      place(runnerRef.current, standing);
      setStep('wind');
      return;
    }

    if (!shot || !canAnimate) return;

    const progress = { k: 0 };
    const move = () => {
      const { k } = progress;

      place(ballRef.current, ballAt(shot, k));
      place(runnerRef.current, { x: RUNNER_X, y: FLOOR - (shot.move === 'jump' ? liftAt(k) : 0) });
      // Quien se libra sostiene la movida hasta que la pelota termina de pasar
      setStep(k < MOMENT.move ? 'wind' : k < (shot.safe ? MOMENT.clear : MOMENT.reach) ? 'move' : 'after');
    };
    const tween = gsap.to(progress, {
      k: 1,
      duration: (THROW_MS / 1000) * 0.96,
      ease: 'none',
      onStart: move,
      onUpdate: move
    });

    return () => void tween.kill();
  }, [phase, pitch, shot, canAnimate]);

  const over = phase === 'yermis' || phase === 'done';
  const settled = phase === 'result' && shot;

  let runner: Pose = 'stand';

  if (phase === 'wrong') runner = 'oops';
  else if (over) runner = 'cheer';
  else if (settled) runner = !shot.safe ? 'hit' : shot.move === 'catch' ? 'catch' : 'cheer';
  else if (phase === 'throw' && shot && step !== 'wind') {
    if (step === 'move') runner = shot.move;
    else if (!shot.safe) runner = 'hit';
    else runner = shot.move === 'catch' ? 'catch' : 'stand';
  }

  const aiming = !!pitch && (phase === 'dodge' || (phase === 'throw' && step === 'wind'));
  let thrower: ThrowerPose = 'idle';

  if (aiming) thrower = pitch.arm;
  else if (phase === 'throw') thrower = 'follow';
  else if (over || (settled && shot.safe)) thrower = 'sad';

  // La pelota que se esquivó se fue; atajada o rebotada, queda en la calle
  const gone = (settled && shot.safe && shot.move !== 'catch') || over;
  const banner =
    phase === 'wrong'
      ? { kind: 'oops', text: t.wrong.banner }
      : settled
        ? shot.safe
          ? { kind: 'good', text: shot.move === 'catch' ? t.result.caught : t.result.safe }
          : { kind: 'hit', text: t.result.hit }
        : over
          ? { kind: 'yermis', text: t.yermis.banner }
          : null;
  const hurt = runner === 'hit';

  return (
    <div ref={stageRef} className={css.stage} data-scene="" data-narrow={narrow || undefined}>
      <svg className={css.street} viewBox={narrow ? VIEW.narrow : VIEW.wide} aria-hidden="true" focusable="false">
        <Street />
        {!narrow && (
          <>
            <Mate x={30} shirt="#ffcf33" cheer={over} />
            <Mate x={572} shirt="#e63946" cheer={!!settled && !shot.safe} />
          </>
        )}
        <Tower stacked={stacked} total={total} fresh={stacked - towers.before} />
        {!over && <Fallen count={pending} />}
        {phase === 'wrong' && <Slipped />}

        <g transform={`translate(${THROWER_X} ${FLOOR})`}>
          <Thrower pose={thrower} look={aiming ? pitch.look : undefined} />
        </g>
        <g ref={runnerRef} data-lift="">
          <Runner pose={runner} />
          {hurt && (
            <g data-stars="" fill="#ffcf33" stroke="#1f1a2e" strokeWidth={2}>
              {[
                [-46, -176],
                [-8, -200],
                [30, -178]
              ].map(([x, y]) => (
                <path key={x} transform={`translate(${x} ${y})`} d="M0-11 3-3h8L4 2l3 9-7-5-7 5 3-9-7-5h8Z" />
              ))}
            </g>
          )}
        </g>
        <g ref={ballRef} data-ball="" opacity={gone ? 0 : 1}>
          <Ball />
        </g>
      </svg>

      {banner && (
        <p className={css.banner} data-outcome={banner.kind} aria-hidden="true">
          {banner.text}
        </p>
      )}
    </div>
  );
};
