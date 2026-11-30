import { useId, useLayoutEffect, useRef, useState } from 'react';

import { useCanAnimate, useLang } from '@/hooks';

import { Ground, Hand, MarbleDefs, MarbleShape, Player, ShooterShape } from './canicas-pieces';
import { i18n } from './lib/constant';
import { valueOf } from './lib/match';
import { aimedAt, angleTo, FIELD, SHOOTER_ID, START } from './lib/physics';

import type { Haul, Marble, Mood, Phase, Shot } from './types/types';

import css from './game-canicas.module.css';

const HEIGHT = 400;
/** En pantallas angostas se recortan los lados para que el ruedo se vea grande. */
const VIEW = { wide: { x: 0, width: 600 }, narrow: { x: 100, width: 400 } };

const place = (x: number, y: number) => `translate(${x} ${y})`;

interface Props {
  phase: Phase;
  marbles: Marble[];
  shot: Shot | null;
  haul: Haul | null;
  big: boolean;
  angle: number;
  power: number;
  onAim: (angle: number) => void;
}

/** El patio visto desde arriba. Al apuntar, un toque en la tierra cambia la dirección. */
export const CanicasBoard: React.FC<Props> = ({ phase, marbles, shot, haul, big, angle, power, onAim }) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const id = useId().replace(/:/g, '');
  const [narrow, setNarrow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const nodes = useRef(new Map<string, SVGGElement>());
  /** La última rodada que ya se mostró completa: no se repite. */
  const played = useRef(0);

  const view = narrow ? VIEW.narrow : VIEW.wide;
  const aiming = phase === 'aim';
  const target = aiming ? aimedAt(marbles, angle, big) : null;
  const mood: Mood = aiming || phase === 'roll' ? 'focus' : phaseMood(phase, haul);
  // El largo de la flecha muestra la fuerza, no hasta dónde llega la bola
  const length = 34 + power * 0.9;

  /** Guarda cada bola para moverla sin volver a dibujar. */
  const keep = (key: string) => (node: SVGGElement | null) => {
    if (node) nodes.current.set(key, node);
    else nodes.current.delete(key);
  };

  useLayoutEffect(() => {
    const stage = stageRef.current;

    if (!stage) return;

    // Una sección oculta mide cero
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width) setNarrow(contentRect.width < 460);
    });

    observer.observe(stage);

    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const move = (key: string, x: number, y: number) => nodes.current.get(key)?.setAttribute('transform', place(x, y));
    const drawFrame = (frame: number[]) => shot?.ids.forEach((key, i) => move(key, frame[i * 2], frame[i * 2 + 1]));

    if (phase === 'roll' && shot && canAnimate && played.current !== shot.id) {
      let start = 0;
      let request = requestAnimationFrame(function step(now) {
        start ||= now;

        const at = Math.min(shot.frames.length - 1, Math.floor(((now - start) / 1000) * 60));

        drawFrame(shot.frames[at]);

        if (at < shot.frames.length - 1) request = requestAnimationFrame(step);
        else played.current = shot.id;
      });

      drawFrame(shot.frames[0]);

      return () => cancelAnimationFrame(request);
    }

    // Quieto: las canicas donde quedaron y la tiradora en la salida (o donde paró)
    marbles.forEach((marble) => move(marble.id, marble.x, marble.y));

    if (shot && (phase === 'result' || phase === 'roll')) drawFrame(shot.frames[shot.frames.length - 1]);
    else move(SHOOTER_ID, START.x, START.y);
  }, [phase, shot, marbles, canAnimate]);

  const onClick = (event: React.MouseEvent) => {
    const matrix = svgRef.current?.getScreenCTM();

    if (!aiming || !matrix) return;

    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());

    onAim(angleTo(point.x, point.y));
  };

  return (
    // El toque es un atajo: la dirección también se cambia con el control deslizante
    <div
      ref={stageRef}
      className={css.stage}
      data-scene=""
      data-narrow={narrow || undefined}
      data-aiming={aiming || undefined}
      onClick={onClick}
    >
      <svg
        ref={svgRef}
        className={css.patio}
        viewBox={`${view.x} 0 ${view.width} ${HEIGHT}`}
        aria-hidden="true"
        focusable="false"
      >
        <MarbleDefs id={id} />
        <Ground cx={FIELD.cx} cy={FIELD.cy} r={FIELD.r} />

        <g transform={place(150, 346)}>
          <Player mood={mood} />
        </g>

        {aiming && (
          <g transform={`${place(START.x, START.y)} rotate(${angle})`} data-aim="">
            <path
              d={`M0 -24V${-length - 18}`}
              stroke="#33150b"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray="1 13"
            />
            <path
              d={`M0 -24V${-length - 18}`}
              stroke="#ffffff"
              strokeWidth="3.500"
              strokeLinecap="round"
              strokeDasharray="1 13"
            />
            <path
              d={`m-9 ${-length - 20} 9-14 9 14Z`}
              fill="#ffffff"
              stroke="#33150b"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* La mano acompaña la dirección y suelta el pulgar al tirar */}
        <g
          transform={`${place(START.x, START.y)} rotate(${shot && phase !== 'aim' ? 0 : angle})`}
          data-flick={phase === 'roll' || phase === 'result' || undefined}
          data-slip={phase === 'wrong' || undefined}
        >
          <Hand />
        </g>

        {marbles.map((marble) => (
          <g
            key={marble.id}
            ref={keep(marble.id)}
            data-marble={marble.color}
            data-out={(phase === 'result' && marble.out) || undefined}
          >
            <MarbleShape id={id} color={marble.color} />
          </g>
        ))}

        {target && (
          <circle className={css.target} cx={target.x} cy={target.y} r="19" fill="none" data-target={target.color} />
        )}

        <g ref={keep(SHOOTER_ID)} data-shooter="" data-slip={phase === 'wrong' || undefined}>
          <g>
            <ShooterShape id={id} big={big} />
          </g>
        </g>

        {phase === 'result' &&
          marbles
            .filter((marble) => marble.out)
            .map((marble) => (
              <g key={marble.id} transform={place(marble.x, Math.max(36, marble.y - 20))}>
                <text className={css.prize} textAnchor="middle">
                  +{valueOf(marble.color)}
                </text>
              </g>
            ))}
      </svg>

      {(phase === 'result' || phase === 'wrong') && (
        <p
          className={css.banner}
          data-outcome={phase === 'wrong' ? 'slip' : haul?.count ? 'out' : 'miss'}
          aria-hidden="true"
        >
          {phase === 'wrong' ? t.wrong.banner : t.result.banner(haul?.count ?? 0)}
        </p>
      )}
    </div>
  );
};

const phaseMood = (phase: Phase, haul: Haul | null): Mood => {
  if (phase === 'wrong') return 'sad';
  if (phase === 'result') return haul?.count ? 'cheer' : 'sad';

  return phase === 'done' ? 'cheer' : 'idle';
};
