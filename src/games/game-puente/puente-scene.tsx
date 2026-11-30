import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { capacityOf, targetsFor, VEHICLES, weakOf } from './lib/bridge';
import { i18n } from './lib/constant';
import { exitAt, markOf, nodesOf, placeStyle, sagAt, type Scene, SCENES, waitAt } from './lib/geometry';
import { PuenteIcon } from './puente-icons';
import { Bridge, Crane, Landscape, Splash, Vehicle } from './puente-pieces';

import type { Material, Phase, Pieces, Placement, Slot } from './types/types';

import css from './game-puente.module.css';

/** Una tecla sostenida no ocupa el siguiente hueco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

/** Las tres barritas del esfuerzo de un sitio. */
export const Bars = ({ effort }: { effort: number }) => (
  <span className={css.bars} data-effort={effort} aria-hidden="true">
    {[1, 2, 3].map((bar) => (
      <span key={bar} data-on={bar <= effort || undefined} />
    ))}
  </span>
);

const sideOf = ({ left, right }: Scene, x: number) => {
  const part = (x - left) / (right - left);

  return part < 0.38 ? 'left' : part > 0.62 ? 'right' : 'middle';
};

interface Props {
  phase: Phase;
  turn: number;
  panels: number;
  slots: Slot[];
  pieces: Pieces;
  hand: Material | null;
  placed: Placement | null;
  /** La viga que se estaba por ganar (la que se ve caer tras un error). */
  falling: Material;
  passed: number;
  driving: boolean;
  failed: boolean;
  /** El primer hueco libre: ahí va el foco. */
  slotRef: React.Ref<HTMLButtonElement>;
  onPlace: (slot: number) => void;
  /** El vehículo terminó su recorrido. */
  onDriven: () => void;
}

/** La obra: el puente sobre el río, la grúa, los huecos donde poner la viga y los vehículos de la prueba. */
export const PuenteScene: React.FC<Props> = ({
  phase,
  turn,
  panels,
  slots,
  pieces,
  hand,
  placed,
  falling,
  passed,
  driving,
  failed,
  slotRef,
  onPlace,
  onDriven
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const [narrow, setNarrow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const drivenRef = useRef(onDriven);
  drivenRef.current = onDriven;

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
  const nodes = nodesOf(scene, panels);
  const targets = phase === 'place' && hand ? targetsFor(pieces, hand) : [];
  // El que va a cruzar (o el que no pudo) en la prueba de carga
  const vehicle = (phase === 'test' || phase === 'done') && passed < VEHICLES.length ? VEHICLES[passed] : null;
  const weak = vehicle && (driving || failed) ? weakOf(slots, pieces, vehicle.weight) : [];
  const testing = phase === 'test';

  // El recorrido: el vehículo cruza y el puente se dobla bajo su peso; si una viga no aguanta, devuelve
  useGSAP(
    () => {
      const stage = stageRef.current;
      const car = stage?.querySelector('[data-vehicle]');

      if (!driving || !vehicle || !stage || !car) return;

      if (!canAnimate) {
        drivenRef.current();
        return;
      }

      const holds = capacityOf(slots, pieces) >= vehicle.weight;
      const depth = 4 + (12 * vehicle.weight) / VEHICLES[VEHICLES.length - 1].weight;
      const start = waitAt(scene, vehicle.id);
      const move = { x: start, extra: 0 };

      /** Baja los nudos según dónde va la carga y redibuja las barras. */
      const draw = (x: number, extra: number) => {
        const at = (key: string) => {
          const node = nodes[key];

          return { x: node.x, y: node.y + sagAt(scene, node.x, x, depth + extra) };
        };

        stage.querySelectorAll<SVGGElement>('[data-a]').forEach((member) => {
          const a = at(member.dataset.a!);
          const b = at(member.dataset.b!);

          member.querySelectorAll('line').forEach((line) => {
            line.setAttribute('x1', String(a.x));
            line.setAttribute('y1', String(a.y));
            line.setAttribute('x2', String(b.x));
            line.setAttribute('y2', String(b.y));
          });
        });
        stage.querySelectorAll<SVGCircleElement>('[data-node]').forEach((joint) => {
          joint.setAttribute('cy', String(at(joint.dataset.node!).y));
        });
        stage.querySelectorAll<SVGPathElement>('[data-crack]').forEach((crack) => {
          const [a, b] = crack.dataset.crack!.split(' ').map(at);

          crack.setAttribute('transform', `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2})`);
        });
        car.setAttribute('transform', `translate(${x} ${scene.deck - 7 + sagAt(scene, x, x, depth + extra)})`);
      };

      const update = () => draw(move.x, move.extra);
      const timeline = gsap.timeline({
        onComplete: () => {
          draw(waitAt(scene, vehicle.id), 0);
          drivenRef.current();
        }
      });

      if (holds) {
        timeline.to(move, { x: exitAt(scene, vehicle.id), duration: 2.8, ease: 'sine.inOut', onUpdate: update });
      } else {
        timeline
          .to(move, { x: (scene.left + scene.right) / 2, duration: 1.5, ease: 'sine.out', onUpdate: update })
          .call(() => stage.setAttribute('data-giving', ''))
          .to(move, { extra: 14, duration: 0.18, ease: 'power3.in', onUpdate: update })
          .to(move, { extra: 8, duration: 0.5, ease: 'elastic.out(1, 0.4)', onUpdate: update })
          .to(move, { x: start, duration: 1.3, ease: 'sine.inOut', onUpdate: update }, '+=0.4');
      }

      return () => {
        stage.removeAttribute('data-giving');
        draw(waitAt(scene, vehicle.id), 0);
      };
    },
    { scope: stageRef, dependencies: [driving, narrow, canAnimate], revertOnUpdate: true }
  );

  return (
    <div
      ref={stageRef}
      className={css.stage}
      data-scene=""
      data-narrow={narrow || undefined}
      data-driving={driving || undefined}
    >
      <svg className={css.plan} viewBox={`0 0 ${scene.width} ${scene.height}`} aria-hidden="true" focusable="false">
        <Landscape scene={scene} />
        <Crane
          key={`crane-${turn}`}
          scene={scene}
          hand={phase === 'place' ? hand : null}
          falling={phase === 'wrong' ? falling : null}
        />
        <Bridge
          key={narrow ? 'narrow' : 'wide'}
          nodes={nodes}
          slots={slots}
          pieces={pieces}
          stateOf={({ id }) => ({
            landing:
              phase === 'result' && placed?.slot === id ? { x: scene.crane.hook, y: scene.crane.load } : undefined,
            welded: phase === 'result' && placed?.reinforced === id,
            weak: weak.includes(id),
            broken: !driving && failed && weak.includes(id)
          })}
        />
        {vehicle && (
          <g
            key={vehicle.id}
            className={css.vehicle}
            data-vehicle={vehicle.id}
            transform={`translate(${waitAt(scene, vehicle.id)} ${scene.deck - 7})`}
          >
            <Vehicle id={vehicle.id} />
          </g>
        )}
        {phase === 'wrong' && <Splash key={`splash-${turn}`} scene={scene} />}
      </svg>

      {!testing && phase !== 'done' && (
        <div
          className={css.marks}
          {...(targets.length ? { role: 'group', 'aria-label': t.place.group } : { 'aria-hidden': true })}
        >
          {slots.map((slot) => {
            const piece = pieces[slot.id];
            const target = targets.includes(slot.id);
            const point = markOf(nodes, slot);
            const style = placeStyle(scene, point);

            if (target) {
              const name = t.slots[slot.kind](slot.n);
              const label = (piece ? t.place.swap : t.place.slot)(
                name,
                t.sides[sideOf(scene, point.x)],
                t.effort(t.efforts[slot.effort])
              );

              return (
                <button
                  key={`${turn}-${slot.id}`}
                  ref={slot.id === targets[0] ? slotRef : undefined}
                  type="button"
                  className={css.slot}
                  style={style}
                  data-slot={slot.id}
                  data-effort={slot.effort}
                  aria-label={label}
                  onClick={() => onPlace(slot.id)}
                  onKeyDown={noRepeat}
                >
                  <Bars effort={slot.effort} />
                </button>
              );
            }

            if (!piece) {
              return (
                <span key={slot.id} className={css.badge} style={style} data-badge={slot.id}>
                  <Bars effort={slot.effort} />
                </span>
              );
            }

            // La madera en un sitio exigente queda señalada
            return piece.material === 'wood' && slot.effort > 1 ? (
              <span key={slot.id} className={css.alert} style={style} data-alert={slot.id}>
                <PuenteIcon name="warn" />
              </span>
            ) : null;
          })}
        </div>
      )}

      {phase === 'wrong' && (
        <p className={css.banner} aria-hidden="true">
          {t.wrong.banner}
        </p>
      )}
    </div>
  );
};
