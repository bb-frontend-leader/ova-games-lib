import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { Crate, Rocket, Sky, Smoke, Tower } from './cohete-pieces';
import { i18n } from './lib/constant';
import { arrivedPose, metricsOf, type Pose, restPose, SCENES } from './lib/geometry';
import { statsOf } from './lib/rocket';

import type { Destination, Flight, Part, Phase, Placement } from './types/types';

import css from './game-cohete.module.css';

const DESTINATIONS: Destination[] = [5, 4, 3, 2, 1];

interface Props {
  phase: Phase;
  turn: number;
  total: number;
  parts: Part[];
  booster: boolean;
  placed: Placement | null;
  fuel: number;
  flight: Flight | null;
  /** La pieza que se estaba por ganar es nueva (es la que se rechaza tras un error). */
  fine: boolean;
  /** El vuelo terminó de verse. */
  onFlown: () => void;
}

/** La escena: la plataforma con la grúa y el cohete que se va armando, y el viaje hacia arriba en cada lanzamiento. */
export const CoheteScene: React.FC<Props> = ({
  phase,
  turn,
  total,
  parts,
  booster,
  placed,
  fuel,
  flight,
  fine,
  onFlown
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const [narrow, setNarrow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const bannerRef = useRef<HTMLParagraphElement>(null);
  const flownRef = useRef(onFlown);
  flownRef.current = onFlown;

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
  const metrics = metricsOf(scene, parts, booster, total);
  const { capacity } = statsOf(parts, booster, total);
  const flying = phase === 'flight' && flight !== null;
  /** Dónde se ve el cohete cuando no está en camino. */
  const arrived = (phase === 'landed' || phase === 'done') && flight ? flight.destination : 0;
  // Puesta la pieza, la grúa queda libre hasta la siguiente pregunta
  const working = phase === 'ask' || phase === 'wrong' || phase === 'fit';

  const grounded = phase === 'fuel' && flight !== null && !flight.lifted;

  /** Mueve la cámara, el cohete y lo que lo acompaña. Estos atributos solo se escriben aquí. */
  const draw = (pose: Pose) => {
    const stage = stageRef.current;

    if (!stage) return;

    const set = (selector: string, name: string, value: string) =>
      stage.querySelectorAll(selector).forEach((el) => el.setAttribute(name, value));

    set('[data-world]', 'transform', `translate(0 ${pose.camera * scene.height})`);
    set('[data-rocket]', 'transform', `translate(${scene.cx + pose.shake} ${pose.y}) scale(${pose.scale})`);
    set('[data-flame]', 'transform', `scale(1 ${pose.flame})`);
    set('[data-smoke]', 'opacity', String(pose.smoke));
    stage.querySelectorAll<SVGGElement>('[data-booster]').forEach((side) => {
      const sign = Number(side.dataset.booster);
      const x = sign * (metrics.booster?.x ?? 0);
      const y = -(metrics.booster?.height ?? 0) / 2;

      side.setAttribute(
        'transform',
        `translate(${sign * pose.apart * 80} ${pose.apart * 150}) rotate(${sign * pose.apart * 55} ${x} ${y})`
      );
      side.setAttribute('opacity', String(1 - pose.apart));
    });
    // La regla de alturas se va encendiendo a medida que se pasa por cada destino
    stage.querySelectorAll<HTMLElement>('[data-stop]').forEach((stop) => {
      stop.toggleAttribute('data-reached', pose.camera >= Number(stop.dataset.stop) - 0.3);
    });
  };

  // El lanzamiento: cuenta atrás, encendido y subida (o el cohete que no logra levantarse)
  useGSAP(
    () => {
      const banner = bannerRef.current;

      if (!flying || !flight || !banner) return;

      if (!canAnimate) {
        flownRef.current();
        return;
      }

      const pose = restPose(scene);
      const end = arrivedPose(scene, metrics, flight.destination);
      const say = (text: string) => () => {
        banner.textContent = text;
        banner.toggleAttribute('data-show', Boolean(text));
      };
      const timeline = gsap.timeline({ onUpdate: () => draw(pose), onComplete: () => flownRef.current() });

      timeline
        .call(say('3'), undefined, 0)
        .call(say('2'), undefined, 0.4)
        .call(say('1'), undefined, 0.8)
        .to(pose, { flame: flight.lifted ? 1 : 0.6, smoke: 1, duration: 0.35 }, 0.9);

      if (!flight.lifted) {
        // Ruge, tiembla y no se mueve
        timeline
          .call(say(''), undefined, 1.2)
          .fromTo(pose, { shake: -3 }, { shake: 3, duration: 0.06, repeat: 13, yoyo: true }, 1.2)
          .to(pose, { flame: 0, smoke: 0, shake: 0, duration: 0.4 }, 2.1);
      } else {
        timeline.call(say(t.fuel.go), undefined, 1.2).call(say(''), undefined, 2.2);

        if (flight.destination) {
          timeline
            .to(pose, { y: end.y, duration: 1.3, ease: 'power2.in' }, 1.3)
            .to(pose, { scale: end.scale, duration: 1.7, ease: 'sine.inOut' }, 1.5)
            .to(pose, { camera: end.camera, duration: 2.5, ease: 'sine.inOut' }, 1.75)
            .to(pose, { smoke: 0, duration: 0.8 }, 2)
            .to(pose, { apart: 1, duration: 0.9, ease: 'power1.in' }, 2.8)
            .to(pose, { flame: end.flame, duration: 0.4 }, 3.9);
        } else {
          // Un saltico y de vuelta
          timeline
            .to(pose, { y: scene.pad - 46, duration: 1, ease: 'power2.out' }, 1.3)
            .to(pose, { y: scene.pad, flame: 0.2, duration: 0.9, ease: 'power2.in' })
            .to(pose, { flame: 0, smoke: 0, duration: 0.3 });
        }
      }

      draw(pose);

      return () => say('')();
    },
    { scope: stageRef, dependencies: [flying, narrow, canAnimate], revertOnUpdate: true }
  );

  // Quieto: en la plataforma o donde haya llegado
  useLayoutEffect(() => {
    if (!flying) draw(arrivedPose(scene, metrics, arrived));
  });

  // La pieza recién puesta baja desde la caja de la grúa
  const landing =
    phase === 'result' && placed
      ? {
          part: parts.length - 1,
          booster: placed.boosted,
          from: { x: scene.crate.x - scene.cx, y: scene.crate.y - scene.pad }
        }
      : undefined;

  return (
    <div
      ref={stageRef}
      className={css.stage}
      data-scene=""
      data-narrow={narrow || undefined}
      data-flying={flying || undefined}
      data-arrived={arrived || undefined}
    >
      <svg className={css.view} viewBox={`0 0 ${scene.width} ${scene.height}`} aria-hidden="true" focusable="false">
        <g data-world="">
          <Sky scene={scene} />
          <Tower scene={scene} />
          {working && (
            <Crate
              key={`crate-${turn}`}
              scene={scene}
              fine={fine}
              state={phase === 'wrong' ? 'out' : phase === 'fit' ? 'open' : 'closed'}
            />
          )}
        </g>
        <g data-rocket="">
          <Rocket
            key={narrow ? 'narrow' : 'wide'}
            metrics={metrics}
            fill={capacity ? fuel / capacity : 0}
            landing={landing}
          />
        </g>
        <g data-world="">
          <Smoke scene={scene} />
        </g>
      </svg>

      {/* Es la leyenda de los destinos: el informe y los avisos ya dicen adónde se llegó */}
      <ol className={css.altitude} aria-label={t.altitude}>
        {DESTINATIONS.map((destination) => (
          <li key={destination} className={css.stop} data-stop={destination}>
            <span className={css['stop-name']}>{t.destinations[destination].short}</span>
            <span className={css['stop-at']}>{t.destinations[destination].at}</span>
            {arrived >= destination && <span className="u-sr-only">, {t.reached}</span>}
          </li>
        ))}
      </ol>

      <p ref={bannerRef} className={css.countdown} aria-hidden="true" />

      {(phase === 'wrong' || grounded) && (
        <p className={css.banner} aria-hidden="true">
          {grounded ? t.fuel.grounded : t.wrong.banner}
        </p>
      )}
    </div>
  );
};
