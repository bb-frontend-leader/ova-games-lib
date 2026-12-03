import { useCallback, useId, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { i18n, STATIONS } from './lib/constant';
import {
  CABIN,
  cableAt,
  cablePath,
  groundAt,
  meters,
  originOf,
  passes,
  profileOf,
  sagOf,
  SIZES,
  SPOTS,
  START,
  survey,
  TOWER,
  VIEW
} from './lib/line';
import { Cabin, HillHouse, Station, Thing, Tower } from './metro-pieces';

import type { Phase, Point, Segment, Span } from './types/types';

import css from './game-metrocable.module.css';

/** Dónde queda en el marco la cabina que sigue la cámara durante el recorrido. */
const EYE: Point = { x: 240, y: 190 };
/** Cada cuánto hay una casita en la ladera. */
const BLOCK = 38;
const CABINS = [0, 1, 2];
/** Un tramo de cordillera que empalma consigo mismo cada `VIEW.width`. */
const FAR = 'M0 250L70 150L120 205L185 100L265 220L320 160L390 235L432 190L480 250';

/** Dónde va la cabina cuando lleva `s` tramos recorridos (con decimales). */
const along = (line: Span[], s: number) => {
  const i = Math.max(0, Math.min(line.length - 1, Math.floor(s)));
  const { from, to } = line[i];

  return cableAt(from, to, Math.max(0, Math.min(1, s - i)));
};

const plus = (a: Point, b: Point) => ({ x: a.x + b.x, y: a.y + b.y });

interface Props {
  phase: Phase;
  turn: number;
  /** Tramo en construcción (desde 0) y cuántos son. */
  at: number;
  total: number;
  line: Span[];
  segment: Segment;
  spot: number | null;
  discarded: number[];
  measured: number[];
  onSelect: (spot: number) => void;
  /** La torre quedó levantada y la cabina de prueba terminó. */
  onBuilt: () => void;
  /** Las cabinas llegaron arriba. */
  onRode: () => void;
}

/** La ladera vista de lado: la línea ya construida, el tramo en obra y, al final, las cabinas subiendo. */
export const MetroScene: React.FC<Props> = ({
  phase,
  turn,
  at,
  total,
  line,
  segment,
  spot,
  discarded,
  measured,
  onSelect,
  onBuilt,
  onRode
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const id = useId();

  const finished = phase === 'ride' || phase === 'done';
  const origin = originOf(line);
  const camera = useRef<Point>(origin);
  const worldRef = useRef<SVGGElement>(null);
  const farRef = useRef<SVGGElement>(null);
  const towerRef = useRef<SVGGElement>(null);
  const cableRef = useRef<SVGPathElement>(null);
  const cabinRef = useRef<SVGGElement>(null);
  const trainRef = useRef<(SVGGElement | null)[]>([]);
  const builtRef = useRef(onBuilt);
  builtRef.current = onBuilt;
  const rodeRef = useRef(onRode);
  rodeRef.current = onRode;

  const picking = phase === 'ask' || phase === 'wrong' || phase === 'right' || phase === 'site';
  const raised = phase === 'build' || phase === 'failed' || phase === 'placed';
  const last = at === total - 1;
  const to = spot === null ? null : segment.spots[spot];

  /** La cámara y las montañas del fondo (que se mueven mucho menos) solo se mueven aquí. */
  const look = useCallback((point: Point) => {
    camera.current = point;
    worldRef.current?.setAttribute('transform', `translate(${-point.x} ${-point.y})`);

    const sink = Math.max(-20, Math.min(70, -point.y * 0.08));

    farRef.current?.setAttribute('transform', `translate(${-((point.x * 0.15) % VIEW.width)} ${sink})`);
  }, []);

  const hang = (el: SVGGElement | null, { x, y }: Point) => el?.setAttribute('transform', `translate(${x} ${y})`);

  /** La torre a medio levantar (`height` de 0 a 1), el cable con su flecha y la cabina de prueba. */
  const draw = (target: Point, height: number, sag: number | null, u: number, shake = 0) => {
    const foot = plus(target, origin);
    const from = plus(START, origin);
    const final = sagOf(target.x - START.x);

    towerRef.current?.setAttribute('transform', `translate(${foot.x} ${foot.y}) scale(1 ${height})`);
    cableRef.current?.setAttribute('d', sag === null ? '' : cablePath(from, foot, sag));

    const point = cableAt(from, foot, u, final);

    hang(cabinRef.current, { x: point.x + shake, y: point.y });
  };

  // Mientras se pregunta y se escoge, la cabina de prueba espera al comienzo del tramo
  useLayoutEffect(() => {
    if (!picking) return;

    const from = plus(START, originOf(line));

    cableRef.current?.setAttribute('d', '');
    hang(cabinRef.current, cableAt(from, from, 0, 0));
  }, [picking, line]);

  // La cámara sigue la obra ladera arriba
  useGSAP(
    () => {
      if (finished) return;

      if (!canAnimate) {
        look(origin);
        return;
      }

      const point = { ...camera.current };

      gsap.to(point, { ...origin, duration: 0.9, ease: 'power2.inOut', onUpdate: () => look(point) });
      look(point);
    },
    { dependencies: [line.length, finished, canAnimate], revertOnUpdate: true }
  );

  // La obra: sube la torre, se tensa el cable y pasa la cabina de prueba
  useGSAP(
    () => {
      if (phase !== 'build' || !to || spot === null) return;

      const result = survey(segment, spot);
      const sag = sagOf(to.x - START.x);
      // Al chocar se mete un poco en el estorbo: que se vea el golpe
      const end = passes(result) ? 1 : Math.min(1, result.at + 0.025);

      look(origin);

      if (!canAnimate) {
        draw(to, 1, sag, end);
        builtRef.current();
        return;
      }

      const work = { height: 0, sag: sag * 3 + 36, u: 0, shake: 0 };
      let wired = false;
      const paint = () => draw(to, work.height, wired ? work.sag : null, work.u, work.shake);

      paint();

      const timeline = gsap
        .timeline({ delay: 0.1, onUpdate: paint })
        .to(work, { height: 1, duration: 0.65, ease: 'back.out(1.3)' })
        .call(() => void (wired = true))
        .to(work, { sag, duration: 0.65, ease: 'back.out(1.7)' })
        .to(work, { u: end, duration: 0.35 + end * 0.8, ease: 'power1.inOut' });

      if (!passes(result)) timeline.to(work, { keyframes: { shake: [-7, 6, -4, 3, 0] }, duration: 0.45 });

      timeline.call(() => builtRef.current(), undefined, '+=0.25');
    },
    { dependencies: [phase === 'build', canAnimate], revertOnUpdate: true }
  );

  // El recorrido: la cámara vuelve a la salida y sigue a las cabinas hasta arriba
  useGSAP(
    () => {
      if (!finished || !line.length) return;

      const count = line.length;
      const gap = Math.min(0.85, count / 3);
      const ride = (s: number) =>
        CABINS.forEach((i) => {
          const mine = s - i * gap;

          hang(trainRef.current[i], along(line, mine));
          trainRef.current[i]?.setAttribute('visibility', mine < 0 ? 'hidden' : 'visible');
        });
      const follow = (s: number) => {
        const point = along(line, s);

        look({ x: point.x - EYE.x, y: point.y - EYE.y });
      };

      if (phase === 'done' || !canAnimate) {
        ride(count);
        follow(count);
        if (phase === 'ride') rodeRef.current();
        return;
      }

      const start = along(line, 0);
      const point = { ...camera.current };
      const travel = { s: 0 };

      ride(0);

      gsap
        .timeline()
        .to(point, {
          x: start.x - EYE.x,
          y: start.y - EYE.y,
          duration: 0.7,
          ease: 'power2.inOut',
          onUpdate: () => look(point)
        })
        .to(travel, {
          s: count,
          duration: Math.max(2.2, Math.min(3.8, 1.4 + count * 0.35)),
          ease: 'sine.inOut',
          onUpdate: () => {
            ride(travel.s);
            follow(travel.s);
          }
        })
        .call(() => rodeRef.current(), undefined, '+=0.2');
    },
    { dependencies: [phase, canAnimate], revertOnUpdate: true }
  );

  const profile = profileOf(line, finished ? null : segment);
  const floor = Math.max(...profile.map(({ y }) => y)) + 700;
  const ridge = profile.map(({ x, y }) => `${x} ${y}`).join('L');
  const start = profile[0].x;
  const end = profile[profile.length - 1].x;
  const houses: { x: number; y: number; tone: number }[] = [];

  for (let k = Math.ceil((start + 360) / BLOCK); k * BLOCK < end - 500; k++) {
    // Un desorden fijo: la misma casita queda siempre en el mismo sitio
    const seed = Math.abs((k * 7919) % 101);

    for (let row = 0; row < 3; row++) {
      if ((seed + row * 5) % 4 === 0) continue;

      const x = k * BLOCK + ((seed + row * 13) % 17) - 8;

      houses.push({ x, y: groundAt(profile, x) + 34 + row * 42 + (seed % 15), tone: (seed + row) % 4 });
    }
  }

  const things = [
    ...line.flatMap((span) => span.obstacles),
    ...(finished ? [] : segment.obstacles.map((o) => ({ ...o, ...plus(o, origin) })))
  ];

  const measure = phase === 'site' && spot !== null && measured.includes(spot) ? survey(segment, spot) : null;
  const mark = measure && to ? cableAt(START, to, measure.at) : null;

  const description = () => {
    if (finished) return t.scene.ride;

    const spots = segment.spots.map((point, i) => {
      const text = t.scene.spot(
        SPOTS[i],
        t.site.distance(meters(point.x - START.x)),
        t.site.rise(meters(START.y - point.y))
      );

      return discarded.includes(i) ? `${text.slice(0, -1)} (${t.site.discarded}).` : text;
    });
    const obstacles = [...segment.obstacles]
      .sort((a, b) => a.x - b.x)
      .map((o) => {
        const before = segment.spots.filter((point) => point.x < o.x).length;
        const after = before ? t.scene.after(SPOTS[before - 1]) : t.scene.start;

        return t.scene.obstacle(t.things[o.kind], meters(SIZES[o.kind].height), after);
      });

    return [t.scene.intro(at + 1, total), ...spots, ...obstacles].join(' ');
  };

  const banner =
    phase === 'wrong'
      ? t.scene.wrong
      : phase === 'failed'
        ? t.scene.failed
        : phase === 'placed'
          ? t.scene.placed
          : phase === 'ride'
            ? t.scene.run
            : null;

  return (
    <div className={css.stage} data-scene="" data-phase={phase}>
      <p className="u-sr-only">{description()}</p>

      <svg className={css.view} viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6cb8ea" />
            <stop offset="1" stopColor="#e4f5ff" />
          </linearGradient>
          <linearGradient id={`${id}-mist`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#eef9ff" stopOpacity="0" />
            <stop offset="0.55" stopColor="#eef9ff" stopOpacity="0.85" />
            <stop offset="1" stopColor="#eef9ff" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        <rect x="-1000" y="-500" width="2500" height="1400" fill={`url(#${id}-sky)`} />
        <circle className={css.sun} cx="424" cy="46" r="22" />

        <g ref={farRef}>
          {[-2, -1, 0, 1, 2, 3].map((k) => (
            <path key={k} className={css.far} d={`${FAR}V700H0Z`} transform={`translate(${k * VIEW.width} 0)`} />
          ))}
        </g>

        <path className={css.cloud} d="M60 66a16 16 0 0 1 6-31 24 24 0 0 1 45-2 17 17 0 0 1 22 17 11 11 0 0 1-2 16z" />
        <path className={css.cloud} d="M300 108a11 11 0 0 1 4-21 16 16 0 0 1 31-1 12 12 0 0 1 15 12 8 8 0 0 1-2 10z" />

        <g ref={worldRef}>
          <path className={css.hill} d={`M${ridge}V${floor}H${start}Z`} />
          <path className={css.grass} d={`M${ridge}`} />

          {houses.map((house) => (
            <HillHouse key={`${house.x}-${house.y}`} {...house} />
          ))}

          {things.map((o) => (
            <Thing key={`${o.x}-${o.y}`} kind={o.kind} x={o.x} y={o.y} />
          ))}

          <g transform={`translate(${START.x} ${START.y})`}>
            <Station name={STATIONS.base} />
          </g>

          {line.map((span, i) => {
            const summit = finished && i === line.length - 1;

            return (
              <g key={`${span.to.x}`} data-span={i}>
                <g transform={`translate(${span.to.x} ${span.to.y})`}>
                  {summit ? <Station name={STATIONS.top} end /> : <Tower />}
                </g>
                <path className={css.cable} d={cablePath(span.from, span.to)} />
              </g>
            );
          })}

          {picking &&
            segment.spots.map((point, i) => {
              const foot = plus(point, origin);

              return (
                <g
                  key={`${foot.x}-${i}`}
                  className={css.ghost}
                  data-spot={i}
                  data-selected={(phase === 'site' && spot === i) || undefined}
                  data-discarded={discarded.includes(i) || undefined}
                  data-active={phase === 'site' || undefined}
                  transform={`translate(${foot.x} ${foot.y})`}
                  onClick={() => onSelect(i)}
                >
                  <rect className={css.hit} x="-24" y={-TOWER - 38} width="48" height={TOWER + 42} />
                  <path
                    className={css.outline}
                    d={
                      last
                        ? `M-19 0V${-TOWER - 8}M19 0V${-TOWER - 8}M-30 ${-TOWER - 8}Q0 ${-TOWER - 24} 30 ${-TOWER - 8}ZM-19 ${CABIN.drop - TOWER}H19`
                        : `M-11 0L-4 ${-TOWER}M11 0L4 ${-TOWER}M-14 ${-TOWER}H14M-15 0H15`
                    }
                  />
                  <g className={css.flag} transform={`translate(0 ${-TOWER - 25})`}>
                    {/* Se agranda en pantallas angostas */}
                    <g className={css['flag-art']}>
                      <circle r="13" />
                      <text y="6">{discarded.includes(i) ? '✕' : SPOTS[i]}</text>
                    </g>
                  </g>
                </g>
              );
            })}

          {measure && to && mark && (
            <g
              className={css.preview}
              data-preview={passes(measure) ? 'clear' : 'crash'}
              transform={`translate(${origin.x} ${origin.y})`}
            >
              <path d={cablePath(START, to)} />
              <g transform={`translate(${mark.x} ${mark.y})`}>
                <rect x={-CABIN.width / 2} y="12" width={CABIN.width} height={CABIN.drop - 12} rx="8" />
                <text y="33">{passes(measure) ? '✓' : '✕'}</text>
              </g>
            </g>
          )}

          {/* La obra en curso: se pinta por referencia */}
          <g visibility={finished ? 'hidden' : undefined}>
            <g visibility={raised ? undefined : 'hidden'}>
              <g ref={towerRef} data-tower="active">
                {last ? <Station name={STATIONS.top} end /> : <Tower />}
                <circle data-top="" cy={-TOWER} r="1" fill="none" />
              </g>
              <path ref={cableRef} className={css.cable} />
            </g>
            <g ref={cabinRef} data-cabin="">
              <Cabin />
            </g>
          </g>

          {finished &&
            CABINS.map((i) => (
              <g key={i} ref={(el) => void (trainRef.current[i] = el)} data-train={i}>
                <Cabin />
              </g>
            ))}
        </g>

        {!finished && (
          <rect className={css.mist} x="446" y="-500" width="260" height="1400" fill={`url(#${id}-mist)`} />
        )}

        {phase === 'wrong' && (
          <g className={css.wind}>
            <path d="M-80 90h150a16 16 0 1 0-16-16" />
            <path d="M40 150h210a14 14 0 1 1-14 14" />
            <path d="M200 60h130a12 12 0 1 0-12-12" />
            <path d="M250 225h180a15 15 0 1 1-15 15" />
          </g>
        )}
      </svg>

      {banner && (
        <p
          key={`banner-${turn}`}
          className={css.banner}
          data-tone={phase === 'placed' || phase === 'ride' ? 'good' : 'bad'}
          aria-hidden="true"
        >
          {banner}
        </p>
      )}
    </div>
  );
};
