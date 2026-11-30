import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { COLS, FLOW_DELAY_MS, FLOW_MS, ROWS } from './lib/constant';
import {
  at,
  CELL,
  centerOf,
  farmOf,
  GRID_BOTTOM,
  gridLeft,
  HEIGHT,
  hop,
  pipePath,
  scale,
  TOP,
  WIDTHS,
  wrench
} from './lib/layout';
import { wetOf } from './lib/pipes';
import { Pipe } from './tuberia-pipe';
import { Worker } from './tuberia-worker';
import { Decor, House, Plant, Spring } from './tuberia-world';

import type { Cell, Phase } from './types/types';

import css from './game-tuberias.module.css';

/** Por debajo de este ancho (px) se usa la caja angosta. */
const NARROW = 460;
const INK = '#1b2a38';
const FLOWERS = ['#e0306a', '#8e4ad1', '#ff7a1a', '#ffffff'];

interface Props {
  phase: Phase;
  route: Cell[];
  gaps: number[];
  placed: number[];
  /** El último intento que no encajó. */
  leak: { index: number; n: number } | null;
  onPick: (index: number) => void;
}

/**
 * El plano de la obra: el nacimiento, las casillas por donde baja la tubería y la finca. Es decorativo: los huecos se
 * describen y se eligen también en la consola. Se monta de nuevo en cada finca.
 */
export const TuberiaScene: React.FC<Props> = ({ phase, route, gaps, placed, leak, onPick }) => {
  const canAnimate = useCanAnimate();
  const rootRef = useRef<SVGSVGElement>(null);
  const shown = useRef({ wet: 0, installed: 0, leak: 0, done: false });
  const [narrow, setNarrow] = useState(false);
  const width = WIDTHS[narrow ? 'narrow' : 'wide'];
  const left = gridLeft(width);
  const wet = wetOf(route, gaps, placed);
  const exit = route[route.length - 1];
  const farm = farmOf(width, exit.col);
  const spring = centerOf(width, route[0]).x;
  const arrived = phase === 'won' || phase === 'done';
  const choosing = phase === 'place';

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

  useGSAP(
    () => {
      const root = rootRef.current;

      if (!root) return;

      const q = gsap.utils.selector(root);
      const worker = q('[data-worker]');
      const jumper = q('[data-hop]');
      const tool = q('[data-wrench]');
      // El agua de cada casilla, en el orden del recorrido (los huecos no tienen)
      const waters = route.map((_, i) => q(`[data-cell="${i}"] [data-water]`)[0]);
      const tank = q('[data-level]');
      const outlet = q('[data-outlet] [data-water]');
      const dry = q('[data-dry]');
      const bloom = q('[data-bloom]');
      const drops = q('[data-leak] [data-drop]');
      const before = shown.current;
      const installedNow = placed.length > before.installed ? placed[placed.length - 1] : undefined;
      const leaked = leak && leak.n !== before.leak ? leak : null;
      const firstArrival = arrived && !before.done;

      shown.current = { wet, installed: placed.length, leak: leak?.n ?? 0, done: arrived };

      gsap.killTweensOf([worker, jumper, tool, waters.filter(Boolean), tank, outlet, bloom, drops].flat());
      gsap.set(worker, { attr: at(farm.home.x, farm.home.y) });
      gsap.set(jumper, { attr: hop(0) });
      gsap.set(tool, { attr: wrench(0) });

      // Lo que ya tenía agua queda lleno; lo nuevo se llena casilla por casilla
      waters.forEach((el, i) => {
        if (el) gsap.set(el, { strokeDashoffset: i < Math.min(before.wet, wet) || (!canAnimate && i < wet) ? 0 : 1 });
      });

      const flowStart = (installedNow === undefined ? 150 : FLOW_DELAY_MS) / 1000;
      const fresh = waters.slice(before.wet, wet).filter(Boolean);

      if (canAnimate && fresh.length) {
        gsap.to(fresh, {
          strokeDashoffset: 0,
          duration: FLOW_MS / 1000,
          stagger: FLOW_MS / 1000,
          delay: flowStart,
          ease: 'none'
        });
      }

      // La llegada: el tubo de salida, el tanque y la huerta
      const arrival = flowStart + (fresh.length * FLOW_MS) / 1000;
      const settle = !canAnimate || !firstArrival;

      if (!arrived) {
        gsap.set(outlet, { strokeDashoffset: 1 });
        gsap.set(tank, { attr: { y: -4, height: 0 } });
        gsap.set(dry, { opacity: 1 });
        gsap.set(bloom, { opacity: 0 });
      } else if (settle) {
        gsap.set(outlet, { strokeDashoffset: 0 });
        gsap.set(tank, { attr: { y: -40, height: 36 } });
        gsap.set(dry, { opacity: 0 });
        gsap.set(bloom, { opacity: 1, attr: scale(1) });
      } else {
        const timeline = gsap.timeline({ delay: arrival });

        timeline.fromTo(outlet, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.2, ease: 'none' });
        timeline.fromTo(tank, { attr: { y: -4, height: 0 } }, { attr: { y: -40, height: 36 }, duration: 0.6 });
        timeline.set(dry, { opacity: 0 }, 0.4);
        timeline.fromTo(
          bloom,
          { opacity: 1, attr: scale(0) },
          { attr: scale(1), duration: 0.45, stagger: 0.07, ease: 'back.out(2.5)', immediateRender: false },
          0.4
        );
        timeline.to(jumper, { attr: hop(-16), duration: 0.22, repeat: 7, yoyo: true, ease: 'power1.out' }, 0.5);
      }

      if (installedNow !== undefined) {
        const cell = route[installedNow];
        const { x, y } = centerOf(width, cell);
        const piece = q(`[data-cell="${installedNow}"] [data-piece]`);

        if (canAnimate) {
          // El fontanero salta hasta la casilla, aprieta la pieza y vuelve a la finca
          const timeline = gsap.timeline();

          timeline.set(piece, { opacity: 0 });
          timeline.to(worker, { attr: at(x - 20, y + 30), duration: 0.3, ease: 'power2.inOut' }, 0);
          timeline.to(jumper, { attr: hop(-36), duration: 0.15, repeat: 1, yoyo: true }, 0);
          timeline.fromTo(
            piece,
            { opacity: 1, attr: scale(1.7) },
            { attr: scale(1), duration: 0.2, ease: 'power3.in', immediateRender: false },
            0.25
          );
          timeline.to(tool, { attr: wrench(70), duration: 0.1, repeat: 3, yoyo: true }, 0.45);
          timeline.to(worker, { attr: at(farm.home.x, farm.home.y), duration: 0.35 }, 0.95);
        }
      }

      if (leaked && drops.length) {
        // Salpicadura donde no encajó
        if (canAnimate) {
          gsap.fromTo(
            drops,
            { attr: at(0, 0), opacity: 1 },
            {
              attr: {
                transform: (_: number, el: SVGElement) => at(Number(el.dataset.x), Number(el.dataset.y)).transform
              },
              opacity: 0,
              duration: 0.75,
              ease: 'power2.out'
            }
          );
        } else {
          drops.forEach((el) => {
            const { x, y } = (el as unknown as SVGElement).dataset;

            gsap.set(el, { attr: at(Number(x), Number(y)), opacity: 1 });
          });
        }
      } else if (drops.length) {
        gsap.set(drops, { opacity: 0 });
      }

      if (canAnimate && phase === 'wrong') {
        gsap.fromTo(
          worker,
          { attr: at(farm.home.x - 5, farm.home.y) },
          { attr: at(farm.home.x + 5, farm.home.y), duration: 0.07, repeat: 7, yoyo: true }
        );
        gsap.set(worker, { attr: at(farm.home.x, farm.home.y), delay: 0.6 });
      }
    },
    { scope: rootRef, dependencies: [phase, placed.length, leak?.n, width, canAnimate] }
  );

  const plants = Array.from({ length: Math.floor((width - 20) / 34) }, (_, i) => 24 + i * 34).filter(
    (x) => Math.abs(x - farm.tank) > 36 && Math.abs(x - farm.house) > 60 && Math.abs(x - farm.home.x) > 30
  );
  const hole =
    leak && gaps.includes(leak.index) && !placed.includes(leak.index) ? centerOf(width, route[leak.index]) : null;
  let mood: 'ready' | 'happy' | 'muddy' = 'ready';

  if (phase === 'wrong') mood = 'muddy';
  if (arrived) mood = 'happy';

  return (
    <svg
      ref={rootRef}
      className={css.scene}
      data-narrow={narrow || undefined}
      viewBox={`0 0 ${width} ${HEIGHT}`}
      aria-hidden="true"
      focusable="false"
    >
      <rect width={width} height={HEIGHT} fill="#86c267" />
      <Spring x={spring} width={width} />

      {/* Cafetales a los lados del plano (solo en la caja ancha hay espacio) */}
      {left > 60 &&
        [0, 1, 2, 3].map((row) =>
          [left * 0.28, left * 0.72, width - left * 0.72, width - left * 0.28].map((x, side) => (
            <g
              key={`${row}-${side}`}
              transform={`translate(${x + ((row + side) % 2 ? 26 : -26)} ${TOP + row * CELL + 40})`}
            >
              <Decor kind={(row + side * 2) % 4} />
            </g>
          ))
        )}

      {/* El plano */}
      {Array.from({ length: ROWS * COLS }, (_, n) => {
        const col = n % COLS;
        const row = Math.floor(n / COLS);

        if (route.some((cell) => cell.col === col && cell.row === row)) return null;

        const { x, y } = centerOf(width, { col, row });

        return (
          <g key={n} transform={`translate(${x} ${y})`}>
            <rect x="-38" y="-38" width="76" height="76" rx="10" fill={(col + row) % 2 ? '#79b65b' : '#92cc72'} />
            <Decor kind={(col * 3 + row * 5 + route.length) % 4} />
          </g>
        );
      })}

      {/* Entrada desde el nacimiento y salida hacia el tanque */}
      <g transform={`translate(${spring} ${TOP})`} fill="none">
        <path d="M0-14V0" stroke={INK} strokeWidth="30" />
        <path d="M0-14V0" stroke="#9fb3c8" strokeWidth="24" />
        <path d="M0-14V0" stroke="#35c4f0" strokeWidth="12" />
      </g>
      <g data-outlet="" transform={`translate(${farm.tank} ${GRID_BOTTOM})`} fill="none">
        <path d="M0 0v34" stroke={INK} strokeWidth="30" />
        <path d="M0 0v34" stroke="#9fb3c8" strokeWidth="24" />
        <path d="M0 0v34" stroke={INK} strokeWidth="12" opacity="0.55" />
        <path
          d="M0 0v34"
          data-water=""
          stroke="#35c4f0"
          strokeWidth="12"
          pathLength="1"
          strokeDasharray="1 2"
          strokeDashoffset="1"
        />
      </g>

      {route.map((cell, i) => {
        const { x, y } = centerOf(width, cell);
        const number = gaps.indexOf(i) + 1;
        const empty = number > 0 && !placed.includes(i);

        return (
          // El toque es un atajo: con teclado y lector de pantalla se elige con los botones de la consola
          <g
            key={i}
            data-cell={i}
            data-empty={empty || undefined}
            data-choose={(empty && choosing) || undefined}
            className={css.cell}
            transform={`translate(${x} ${y})`}
            onClick={empty && choosing ? () => onPick(i) : undefined}
          >
            <rect x="-39" y="-39" width="78" height="78" rx="8" fill={empty ? '#8a5c34' : '#c99a63'} />
            {empty ? (
              <>
                {/* La zanja marca por dónde debe ir la pieza */}
                <path d={pipePath(cell.from, cell.to)} fill="none" stroke="#5f3b1f" strokeWidth="28" />
                <path
                  d={pipePath(cell.from, cell.to)}
                  fill="none"
                  stroke="#ffe3b0"
                  strokeWidth="3"
                  strokeDasharray="7 6"
                />
                <rect className={css.frame} x="-36" y="-36" width="72" height="72" rx="7" />
                <circle r="15" fill="#fff6e3" stroke={INK} strokeWidth="2.500" />
                <text y="6.500" textAnchor="middle" fontSize="19" fontWeight="900" fill={INK}>
                  {number}
                </text>
              </>
            ) : (
              <g data-piece="" transform="scale(1)">
                <Pipe from={cell.from} to={cell.to} color={number ? '#ffa62b' : '#9fb3c8'} water />
              </g>
            )}
          </g>
        );
      })}

      {/* La finca */}
      <path d={`M0 ${HEIGHT - 10}h${width}v10H0Z`} fill="#6ea84f" />
      <g transform={`translate(${farm.house} ${HEIGHT - 8})`}>
        <House />
      </g>
      {plants.map((x, i) => (
        <g key={x} transform={`translate(${x} ${HEIGHT - 6})`}>
          <Plant flower={FLOWERS[i % FLOWERS.length]} />
        </g>
      ))}
      <g transform={`translate(${farm.tank} ${HEIGHT - 8})`} stroke={INK} strokeWidth="2.500" strokeLinejoin="round">
        <path d="M-27-48h54l-4 48h-46Z" fill="#3a4a5c" />
        <rect data-level="" x="-19" y="-4" width="38" height="0" fill="#35c4f0" stroke="none" />
        <path d="M-27-48h54l-4 48h-46Z" fill="none" />
        <path d="M-25-30h50M-24-14h48" fill="none" stroke="#9fb3c8" strokeWidth="1.500" />
      </g>

      {hole && (
        <g key={leak?.n} data-leak="" transform={`translate(${hole.x} ${hole.y})`} pointerEvents="none">
          {[
            [-34, -22],
            [-18, -40],
            [4, -34],
            [28, -30],
            [36, -4],
            [-36, 4]
          ].map(([x, y]) => (
            <g key={`${x}${y}`} data-drop="" data-x={x} data-y={y} opacity="0" transform="translate(0 0)">
              <path d="M0-9Q8 2 0 6Q-8 2 0-9Z" fill="#7fdcff" stroke={INK} strokeWidth="1.500" />
            </g>
          ))}
        </g>
      )}

      {/* Las posiciones iniciales van en el marcado: no dependen de que la animación haya corrido */}
      <g data-worker="" transform={at(farm.home.x, farm.home.y).transform} pointerEvents="none">
        <ellipse cy="1" rx="19" ry="4" fill={INK} opacity="0.22" />
        <g data-hop="" transform="translate(0 0)">
          <Worker mood={mood} />
        </g>
      </g>
    </svg>
  );
};
