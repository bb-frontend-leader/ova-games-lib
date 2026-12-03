import { useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { i18n } from './lib/constant';
import { draftOf, ISLANDS } from './lib/river';
import { RiverIcon } from './river-icons';
import { Art, Crate, Palm, Sand, Steamboat, Tugboat } from './river-pieces';

import type { Island, Phase, Report, Side } from './types/types';

import css from './game-magdalena.module.css';

/* El dibujo mide 700 × 440: el barco sale a la izquierda, rodea tres islas y llega al muelle de la derecha. */
const WIDTH = 700;
const HEIGHT = 440;
const MIDDLE = 220;
/** Altura del centro de cada brazo: norte y sur. */
const ARM_Y = [112, 328];
/** Centro de cada isla, y la distancia del centro a donde se juntan los brazos. */
const ISLAND_X = [190, 360, 530];
const HALF = 85;
const START = 55;
const END = 645;
/** Largo de los tramos rectos antes de la primera isla y después de la última. */
const LEAD = ISLAND_X[0] - HALF - START;
const TAIL = END - ISLAND_X[ISLANDS - 1] - HALF;
const SIDES: Side[] = [0, 1];
/** Color del agua según los metros de profundidad. */
const WATER = ['#caa45c', '#7a9c6c', '#35837e', '#175a6b'];

/** El rodeo de una isla por uno de sus brazos, desde donde se separan hasta donde se juntan. */
const bend = (i: number, side: Side) => {
  const x = ISLAND_X[i];
  const y = ARM_Y[side];

  return `C${x - 45} ${MIDDLE} ${x - 55} ${y} ${x} ${y}C${x + 55} ${y} ${x + 45} ${MIDDLE} ${x + HALF} ${MIDDLE}`;
};

/** El trazo de la ruta; las islas sin escoger quedan sin dibujar. */
const traceOf = (route: (Side | null)[]) => {
  const bends = route.map((side, i) => (side === null ? '' : `M${ISLAND_X[i] - HALF} ${MIDDLE}${bend(i, side)}`));

  return `${route[0] === null ? '' : `M${START} ${MIDDLE}H${ISLAND_X[0] - HALF}`}${bends.join('')}${
    route[ISLANDS - 1] === null ? '' : `M${END - TAIL} ${MIDDLE}H${END}`
  }`;
};

/** El mismo recorrido sin cortes: por ahí navega el barco. */
const trackOf = (route: Side[]) =>
  `M${START} ${MIDDLE}H${ISLAND_X[0] - HALF}${route.map((side, i) => bend(i, side)).join('')}H${END}`;

interface Progress {
  load: number;
  /** Islas cuya caja ya subió. */
  taken: number[];
  event: 'ground' | 'tow' | 'load' | null;
}

const CAST_OFF: Progress = { load: 0, taken: [], event: null };

interface Props {
  phase: Phase;
  turn: number;
  /** Puerto al que va el tramo. */
  port: string;
  /** Las islas del tramo; `null` mientras sigue bajo la niebla. */
  islands: Island[] | null;
  route: (Side | null)[];
  report: Report | null;
  onPick: (island: number, side: Side) => void;
  /** El barco llegó al puerto. */
  onDone: () => void;
}

/** El río visto desde arriba: las islas, los brazos con su profundidad y el vapor. */
export const RiverScene: React.FC<Props> = ({ phase, turn, port, islands, route, report, onPick, onDone }) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const ref = useRef<HTMLDivElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  const [progress, setProgress] = useState(CAST_OFF);

  const planning = phase === 'plan';
  const running = phase === 'sail';
  const arrived = (phase === 'port' || phase === 'done') && report !== null;
  const open = islands !== null && (planning || running || arrived);
  const load = running ? progress.load : arrived ? report.delivered : 0;

  // El recorrido se calculó antes de zarpar y aquí solo se muestra
  useGSAP(
    () => {
      if (!running || !report) return;

      if (!canAnimate) {
        doneRef.current();
        return;
      }

      const root = ref.current;
      const track = root?.querySelector<SVGPathElement>('[data-track]');
      const boat = root?.querySelector<SVGGElement>('[data-boat]');
      const hull = root?.querySelector<SVGGElement>('[data-hull]');

      if (!track || !boat || !hull) return;

      const total = track.getTotalLength();
      const span = (total - LEAD - TAIL) / ISLANDS;
      const trip = { at: 0, jolt: 1 };

      const paint = () => {
        const here = track.getPointAtLength(trip.at);
        const back = track.getPointAtLength(Math.max(0, trip.at - 6));
        const ahead = track.getPointAtLength(Math.min(total, trip.at + 6));
        const angle = (Math.atan2(ahead.y - back.y, ahead.x - back.x) * 180) / Math.PI;
        // El golpe contra la arena
        const shake = trip.jolt < 1 ? Math.sin(trip.jolt * Math.PI * 10) * 7 : 0;

        boat.setAttribute('transform', `translate(${here.x + shake} ${here.y})`);
        hull.setAttribute('transform', `rotate(${angle})`);
      };

      setProgress(CAST_OFF);
      paint();

      const timeline = gsap.timeline({ delay: 0.35, onComplete: () => doneRef.current() });

      report.legs.forEach((leg, i) => {
        timeline.to(trip, { at: LEAD + span * (i + 0.5), duration: 0.8, ease: 'none', onUpdate: paint });

        if (leg.grounded) {
          timeline
            .call(() => setProgress((now) => ({ ...now, event: leg.towed ? 'tow' : 'ground' })))
            .fromTo(
              trip,
              { jolt: 0 },
              { jolt: 1, duration: 0.6, ease: 'none', immediateRender: false, onUpdate: paint }
            )
            .call(() => setProgress((now) => ({ ...now, load: leg.load })), undefined, '+=0.15')
            .to({}, { duration: 0.65 });
        } else if (leg.loaded) {
          timeline
            .call(() => setProgress((now) => ({ load: leg.load, taken: [...now.taken, i], event: 'load' })))
            .to({}, { duration: 0.25 });
        }

        // Al salir del brazo, el aviso vuelve a decir hacia dónde va
        timeline
          .to(trip, { at: LEAD + span * (i + 1), duration: 0.65, ease: 'none', onUpdate: paint })
          .call(() => setProgress((now) => ({ ...now, event: null })));
      });

      timeline.to(trip, { at: total, duration: 0.35, ease: 'power1.out', onUpdate: paint });
    },
    { scope: ref, dependencies: [running, canAnimate], revertOnUpdate: true }
  );

  const describe = (i: number, side: Side) => {
    const arm = islands![i][side];

    return `${t.arm.name(i + 1, t.side[side])}: ${arm.hidden ? t.arm.murky : t.arm.depth(arm.depth)}, ${
      arm.cargo ? t.arm.cargo : t.arm.empty
    }`;
  };

  const arrows = (event: React.KeyboardEvent, island: number, side: Side) => {
    if (!event.key.startsWith('Arrow') || event.ctrlKey || event.metaKey || event.altKey) return;

    event.preventDefault(); // Las flechas escogen el brazo, no mueven la página

    const next: Side = event.key === 'ArrowUp' ? 0 : event.key === 'ArrowDown' ? 1 : side === 0 ? 1 : 0;

    onPick(island, next);
    ref.current?.querySelector<HTMLElement>(`[data-arm="${island}-${next}"]`)?.focus();
  };

  const banner = (): { text: string; tone?: string } => {
    if (phase === 'wrong') return { text: t.scene.wrong, tone: 'bad' };
    if (phase === 'right') return { text: t.scene.ready, tone: 'good' };

    if (running) {
      if (progress.event === 'ground') return { text: t.scene.ground, tone: 'bad' };
      if (progress.event === 'tow') return { text: t.scene.towed, tone: 'alert' };
      if (progress.event === 'load') return { text: t.scene.loaded, tone: 'good' };
    }

    if (arrived) {
      if (report.perfect) return { text: t.scene.full, tone: 'good' };

      return report.grounded
        ? { text: t.report.grounded(report.port), tone: 'bad' }
        : { text: t.scene.arrived, tone: 'alert' };
    }

    return { text: t.scene.heading(port) };
  };

  const { text, tone } = banner();
  // En el puerto, si se pudo hacer mejor, se enseña cómo
  const better = arrived && !report.perfect ? report.bestRoute : null;
  const shown = arrived ? report.legs.map(({ side }) => side) : route;
  const taken = (i: number) =>
    running ? progress.taken.includes(i) : arrived ? Boolean(report.legs[i].loaded) : false;

  return (
    <div ref={ref} className={css.stage} data-scene="" data-phase={phase}>
      <p className="u-sr-only">{t.scene.board(port)}</p>

      <p key={`${turn}-${phase}-${text}`} className={css.alert} data-tone={tone}>
        <RiverIcon name={tone === 'bad' ? 'warn' : tone === 'good' ? 'check' : 'wheel'} className={css['alert-icon']} />
        <strong>{text}</strong>
      </p>

      <div className={css.frame}>
        <div className={css.board}>
          <svg className={css.layer} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" focusable="false">
            <rect width={WIDTH} height={HEIGHT} fill="#2f6b2c" />
            <path
              d="M-12 42H0Q90 20 175 40T350 36T525 42T700 34H712V404H700Q610 426 525 402T350 406T175 400T0 408H-12Z"
              fill="#276f75"
              stroke="#e8c46a"
              strokeWidth="7"
            />
            <g
              className={css.ripples}
              data-ripples=""
              fill="none"
              stroke="#a9dcd2"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="22 30"
              opacity="0.55"
            >
              <path d="M10 76H690M10 168H105M10 272H105M620 168H690M620 272H690M10 366H690" />
            </g>
            {[
              [34, 20],
              [128, 14],
              [268, 18],
              [452, 14],
              [610, 18],
              [76, 424],
              [262, 428],
              [438, 422],
              [650, 426]
            ].map(([x, y]) => (
              <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
                <Palm />
              </g>
            ))}

            {open &&
              islands.map((island, i) =>
                SIDES.map((side) => {
                  const arm = island[side];

                  return (
                    <g key={`${i}-${side}`} transform={`translate(${ISLAND_X[i]} ${ARM_Y[side]})`}>
                      <rect
                        x="-68"
                        y="-58"
                        width="136"
                        height="116"
                        rx="46"
                        fill={arm.hidden && !arrived ? '#8c6a3f' : WATER[arm.depth - 1]}
                      />
                      {(!arm.hidden || arrived) && <Sand depth={arm.depth} />}
                    </g>
                  );
                })
              )}

            {ISLAND_X.map((x, i) => (
              <g key={x} transform={`translate(${x} ${MIDDLE})`}>
                <ellipse rx="64" ry="37" fill="#e8c46a" />
                <ellipse rx="53" ry="29" fill="#4d8f35" />
                <g transform="translate(-27 -3)">
                  <Palm />
                </g>
                <circle cx="17" r="18" fill="#fff3cf" stroke="#2b1a10" strokeWidth="3" />
                <text x="17" y="9" textAnchor="middle" fontSize="25" fontWeight="900" fill="#2b1a10">
                  {i + 1}
                </text>
              </g>
            ))}

            {/* Los muelles de salida y de llegada */}
            <g fill="#8a5526" stroke="#2b1a10" strokeWidth="3">
              <rect x="0" y="244" width="62" height="18" rx="3" />
              <rect x="648" y="244" width="52" height="18" rx="3" />
              <path d="M672 244V158" />
              <path d="M672 160H634L646 174L634 188H672Z" fill="#c8432b" />
            </g>

            {open && (
              <>
                {better && (
                  <path
                    d={traceOf(better)}
                    fill="none"
                    stroke="#ffd23f"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray="1 20"
                  />
                )}
                <path
                  d={traceOf(shown)}
                  data-route=""
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray="14 14"
                />
                {running && report && (
                  <path data-track="" d={trackOf(report.legs.map(({ side }) => side))} fill="none" />
                )}
              </>
            )}
          </svg>

          {open &&
            islands.map((island, i) => (
              <div
                key={ISLAND_X[i]}
                className={css.column}
                style={{ left: `${((ISLAND_X[i] - 70) / WIDTH) * 100}%` }}
                role={planning ? 'radiogroup' : undefined}
                aria-label={planning ? t.arm.island(i + 1) : undefined}
                aria-hidden={planning ? undefined : true}
              >
                {SIDES.map((side) => {
                  const arm = island[side];
                  const chosen = shown[i] === side;
                  const murky = arm.hidden && !arrived;

                  return (
                    <button
                      key={side}
                      type="button"
                      className={css.arm}
                      data-arm={`${i}-${side}`}
                      data-side={side}
                      data-on={chosen || undefined}
                      data-murky={murky || undefined}
                      data-grounded={(arrived && chosen && report.legs[i].grounded) || undefined}
                      role={planning ? 'radio' : undefined}
                      aria-checked={planning ? chosen : undefined}
                      aria-label={planning ? describe(i, side) : undefined}
                      tabIndex={planning && (route[i] ?? 0) === side ? 0 : -1}
                      disabled={!planning}
                      onClick={() => onPick(i, side)}
                      onKeyDown={(event) => {
                        if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
                        else arrows(event, i, side);
                      }}
                    >
                      <span className={css.depth}>{murky ? '?' : t.scene.draft(arm.depth)}</span>
                      {arm.cargo && !(chosen && taken(i)) && (
                        <Art className={css.dock} box="-18 -18 36 36">
                          <Crate />
                        </Art>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}

          <svg
            className={`${css.layer} ${css.over}`}
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            aria-hidden="true"
            focusable="false"
          >
            {/* Durante el recorrido el barco se mueve a mano, así que lleva su propio nodo */}
            <g
              key={running ? 'live' : 'still'}
              data-boat=""
              transform={`translate(${arrived ? END : START} ${MIDDLE})`}
            >
              <g className={css.boat}>
                <g data-hull="">
                  <g transform="scale(0.86)">
                    <Steamboat load={load} />
                  </g>
                </g>
                {running && progress.event === 'tow' && (
                  <g className={css.tow} transform="translate(30 -42) rotate(24)">
                    <Tugboat />
                  </g>
                )}
                {/* El calado: el agua que necesita ahora */}
                <g transform="translate(0 34)">
                  <g className={css.draft}>
                    <rect
                      x="-29"
                      y="-13"
                      width="58"
                      height="27"
                      rx="13"
                      fill="#2b1a10"
                      stroke="#fff3cf"
                      strokeWidth="2"
                    />
                    <text data-draft="" y="8" textAnchor="middle" fontSize="21" fontWeight="900" fill="#fff3cf">
                      {t.scene.draft(draftOf(load))}
                    </text>
                  </g>
                </g>
              </g>
            </g>

            {!open && (
              <g className={css.fog} data-fog="">
                <g fill="#f4ecd8" opacity="0.93">
                  {[
                    [170, 120, 92],
                    [300, 96, 80],
                    [440, 118, 98],
                    [575, 132, 78],
                    [215, 232, 96],
                    [360, 214, 110],
                    [505, 238, 96],
                    [172, 330, 82],
                    [305, 342, 84],
                    [440, 322, 94],
                    [580, 318, 80]
                  ].map(([x, y, r]) => (
                    <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
                  ))}
                </g>
              </g>
            )}
          </svg>

          {!open && <p className={css['fog-note']}>{t.scene.fog}</p>}
        </div>
      </div>
    </div>
  );
};
