import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate } from '@/hooks';

import { carrierSize } from './lib/layout';
import { Carrier } from './silleta-carrier';

import css from './game-silleta.module.css';

/** Por debajo de este ancho (px) se usa la calle angosta. */
const NARROW = 460;
const INK = '#2a1430';
const HEIGHT = 420;
const GROUND = 396;
const SHIRTS = ['#d3243a', '#f2a900', '#2f66c9', '#fdfbf4', '#9136ac', '#2f8a4c'];

interface Props {
  flowers: number[];
  cols: number;
  /** Todos los grupos desfilan reunidos: se lleva la cinta del premio. */
  prized: boolean;
}

/** El desfile: la calle, el público y el silletero que entra cargando la silleta. Es decorativo. */
export const SilletaParade: React.FC<Props> = ({ flowers, cols, prized }) => {
  const canAnimate = useCanAnimate();
  const rootRef = useRef<SVGSVGElement>(null);
  const entered = useRef(false);
  const [narrow, setNarrow] = useState(false);
  const width = narrow ? 420 : 880;
  // La silleta más grande cabe a lo alto sin tapar el cielo
  const size = carrierSize(flowers.length, cols);
  const scale = Math.min(1.15, 292 / (size.height + 78), (width - 90) / size.width);
  const home = `translate(${width / 2} ${GROUND}) scale(${scale})`;
  const people = Array.from({ length: Math.ceil(width / 34) }, (_, i) => i);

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

  useLayoutEffect(() => {
    const root = rootRef.current;

    if (!root) return;

    const q = gsap.utils.selector(root);
    const carrier = q('[data-carrier]');
    const fans = q('[data-fan] > g');
    const ribbon = q('[data-ribbon]');
    const animate = canAnimate && !entered.current;
    const timeline = gsap.timeline({ onStart: () => void (entered.current = true) });

    gsap.set(carrier, { attr: { transform: home } });

    // Si se vio quieto, al reactivar las animaciones no vuelve a entrar
    if (!canAnimate) entered.current = true;

    if (animate) {
      // Entra desde un lado meciéndose y se planta en el centro
      timeline.fromTo(
        carrier,
        { attr: { transform: `translate(${-size.width} ${GROUND}) scale(${scale})` } },
        { attr: { transform: home }, duration: 1.8, ease: 'power1.out' }
      );
      if (fans.length) timeline.to(fans, { y: -12, duration: 0.22, repeat: 7, yoyo: true, stagger: 0.03 }, 1.1);
      if (ribbon.length) timeline.from(ribbon, { opacity: 0, duration: 0.3 }, 1.8);
    }

    return () => {
      timeline.kill();
      gsap.set([...fans, ...ribbon], { clearProps: 'all' });
    };
  }, [canAnimate, home, size.width, scale]);

  return (
    <svg
      ref={rootRef}
      className={css.parade}
      viewBox={`0 0 ${width} ${HEIGHT}`}
      data-narrow={narrow || undefined}
      aria-hidden="true"
      focusable="false"
    >
      <rect width={width} height={HEIGHT} fill="#bfe6fb" />
      <path
        d={`M0 206 ${width * 0.2} 112l${width * 0.15} 60 ${width * 0.22}-86 ${width * 0.2} 82 ${width * 0.12}-40 ${width * 0.11} 38v90H0Z`}
        fill="#6aa982"
      />
      {/* La ciudad en el valle */}
      <g stroke={INK} strokeWidth="1.500">
        {Array.from({ length: Math.ceil(width / 40) }, (_, i) => {
          const tall = 34 + ((i * 29) % 46);

          return (
            <g key={i} transform={`translate(${i * 40} ${254 - tall})`}>
              <path d={`M4 0h30v${tall}H4Z`} fill={['#f6c9a0', '#fdf3df', '#e89a7a', '#d7e6f4'][i % 4]} />
              <path d="M10 8h6v7h-6ZM22 8h6v7h-6ZM10 22h6v7h-6ZM22 22h6v7h-6Z" fill="#5b6f95" stroke="none" />
            </g>
          );
        })}
      </g>
      <g>
        {people.map((i) => (
          <g key={i} data-fan="" transform={`translate(${14 + i * 34} ${268 + ((i * 7) % 13)})`}>
            <g stroke={INK} strokeWidth="1.500">
              <path d="M-15 40q0-30 15-30t15 30Z" fill={SHIRTS[i % SHIRTS.length]} />
              <circle r="9.500" fill={i % 3 ? '#c98a5c' : '#8d5a37'} />
              {i % 2 === 0 && <path d="M-15-5h30M-8-5q0-11 8-11t8 11" fill="#eccb73" />}
            </g>
          </g>
        ))}
      </g>
      <path d={`M0 306h${width}v${HEIGHT - 306}H0Z`} fill="#8b8794" />
      <path d={`M0 306h${width}`} stroke="#fdfbf4" strokeWidth="8" />
      <path d={`M0 406h${width}`} stroke="#fdfbf4" strokeWidth="4" strokeDasharray="30 22" />

      <g data-carrier="" transform="translate(-400 396) scale(1)">
        <ellipse cy="2" rx="80" ry="10" fill={INK} opacity="0.28" />
        <g className={css.sway}>
          <Carrier flowers={flowers} cols={cols} />
        </g>
      </g>

      {prized && (
        // La posición va en el grupo de fuera: al limpiar la animación GSAP borraría el `transform` del animado
        <g transform={`translate(${width - 56} 60)`}>
          <g data-ribbon="" stroke={INK} strokeWidth="2.500">
            <path d="M-16 12-30 66l16-10 8 18 14-52ZM16 12l14 54-16-10-8 18L-8 22Z" fill="#d3243a" />
            <circle r="30" fill="#f2a900" />
            <circle r="19" fill="#ffd95e" />
            <path d="m0-13 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1Z" fill="#fff9e0" strokeWidth="1.500" />
          </g>
        </g>
      )}
    </svg>
  );
};
