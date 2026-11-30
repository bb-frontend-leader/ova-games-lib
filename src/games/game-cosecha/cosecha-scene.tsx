import { useEffect, useRef } from 'react';
import gsap from 'gsap';

import { useCanAnimate } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { Cherry, Picker, type Ripeness } from './cosecha-art';
import { Farm } from './cosecha-farm';
import { heightBonus } from './lib/harvest';

import type { Choice, Phase } from './types/types';

import css from './game-cosecha.module.css';

/** Posiciones en la caja del dibujo (640 x 280). */
const GRAIN = { x: 320, y: 70 };
/** Cuánto cae el grano hasta tocar la tierra. */
const FALL = 176;
const GROUND = 248;
/** Quien cosecha: esperando, con el canasto bajo el grano y haciéndose a un lado. */
const PICKER_X = { home: 214, catch: 288, away: 196 };
const BASKET = { x: GRAIN.x, y: GROUND - 62 };

/**
 * Giro y tamaño del grano. Van como atributo del SVG para que giren alrededor de su propio centro sin que importe lo
 * que ya tuviera aplicado.
 */
const skinOf = (rotation: number, scale: number) => ({ transform: `rotate(${rotation}) scale(${scale})` });

/** Granos verdes que quedan en la tierra. */
const ON_GROUND: [number, number][] = [
  [398, 256],
  [424, 262],
  [450, 254],
  [412, 268],
  [474, 264],
  [438, 270],
  [392, 270],
  [462, 272]
];

interface Props {
  turn: number;
  phase: Phase;
  choice: Choice | null;
  /** Si la afirmación del grano es verdadera: se usa para pintarlo después de decidir. */
  truth: boolean;
  rhythm: boolean;
  /** Si este grano todavía da puntos por decidir pronto. */
  bonus: boolean;
  /** Detenido por el estudiante o por el tinto. */
  stopped: boolean;
  caught: number;
  dropped: number;
  hang: number;
  seconds: number;
  /** La escena anota aquí cuánto ha caído el grano (de 0 a 1). */
  fallenRef: React.MutableRefObject<number>;
  onMissed: () => void;
}

/**
 * La escena: el grano cuelga de la rama y, según la forma de cosechar, espera o cae; al decidir, quien cosecha mete el
 * canasto debajo o se hace a un lado. Es decorativa: lo que pasa se cuenta en texto en la consola.
 */
export const CosechaScene: React.FC<Props> = ({
  turn,
  phase,
  choice,
  truth,
  rhythm,
  bonus,
  stopped,
  caught,
  dropped,
  hang,
  seconds,
  fallenRef,
  onMissed
}) => {
  const canAnimate = useCanAnimate();
  const rootRef = useRef<SVGSVGElement>(null);
  const tagRef = useRef<SVGTextElement>(null);
  const fall = useRef<gsap.core.Tween | null>(null);
  const lastTurn = useRef<number | null>(null);
  const inView = useRef(true);
  const missed = useRef(onMissed);
  missed.current = onMissed;

  const part = (name: string) => rootRef.current?.querySelector<SVGGElement>(`[data-${name}]`) ?? null;

  const showHeight = (fallen: number) => {
    fallenRef.current = fallen;
    if (tagRef.current) tagRef.current.textContent = `+${heightBonus(fallen)}`;
  };

  const { contextSafe } = useGSAP({ scope: rootRef });

  /** Deja caer el grano desde donde esté; si llega a la tierra sin decisión, se pasó. */
  const startFall = contextSafe((delay: number) => {
    const grain = part('grain');

    fall.current?.kill();

    if (!grain) return;

    const done = (Number(gsap.getProperty(grain, 'y')) - GRAIN.y) / FALL;

    fall.current = gsap.to(grain, {
      y: GRAIN.y + FALL,
      duration: seconds * Math.max(0.1, 1 - done),
      delay,
      ease: 'none',
      onUpdate: () => showHeight((Number(gsap.getProperty(grain, 'y')) - GRAIN.y) / FALL),
      onComplete: () => missed.current()
    });
  });

  // Grano nuevo (vuelve a la rama) o cambio de la forma de cosechar
  useGSAP(
    () => {
      const grain = part('grain');
      const picker = part('picker');

      const skin = part('skin');

      if (!grain || !picker || !skin) return;

      if (lastTurn.current !== turn) {
        lastTurn.current = turn;
        fall.current?.kill();
        fall.current = null;
        showHeight(0);
        gsap.set(grain, { x: GRAIN.x, y: GRAIN.y });
        gsap.set(skin, { attr: skinOf(0, 1) });
        gsap.to(picker, { x: PICKER_X.home, y: GROUND, rotation: 0, duration: canAnimate ? 0.4 : 0 });

        if (canAnimate) {
          gsap.fromTo(skin, { attr: skinOf(0, 0) }, { attr: skinOf(0, 1), duration: 0.45, ease: 'back.out(2.5)' });
        }

        if (phase === 'drop' && rhythm) startFall(hang);
        return;
      }

      if (phase !== 'drop') return;

      if (rhythm) startFall(0.6);
      else fall.current?.kill();
    },
    { scope: rootRef, dependencies: [turn, rhythm, canAnimate] }
  );

  // Se detiene si se pausa, si hay un diálogo encima o si la escena no está a la vista
  useEffect(() => {
    if (phase !== 'drop' || !rhythm) return;

    const sync = () => {
      const tween = fall.current;
      const stop = stopped || !inView.current || document.hidden || !!document.querySelector('[role="dialog"]');

      if (tween && tween.paused() !== stop) tween.paused(stop);
    };

    sync();

    const timer = setInterval(sync, 150);

    return () => clearInterval(timer);
  }, [phase, rhythm, stopped, turn]);

  useEffect(() => {
    const el = rootRef.current;

    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView.current = entry.intersectionRatio >= 0.4;
      },
      { threshold: [0, 0.4, 1] }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  // La decisión y sus consecuencias
  useGSAP(
    () => {
      const grain = part('grain');
      const picker = part('picker');

      const skin = part('skin');

      if (!grain || !picker || !skin) return;

      if (phase === 'falling') {
        const basket = choice === 'basket';
        const duration = canAnimate ? 0.46 : 0;

        fall.current?.kill();
        gsap.to(picker, { x: basket ? PICKER_X.catch : PICKER_X.away, duration: duration * 0.8, ease: 'power2.out' });
        // Al suelo va al sitio donde quedará dibujado entre los granos ya dejados
        const [x, y] = ON_GROUND[Math.min(dropped, ON_GROUND.length - 1)];
        const ease = basket ? 'power2.in' : 'bounce.out';

        gsap.to(grain, { ...(basket ? BASKET : { x, y }), duration, ease });
        gsap.to(skin, { attr: basket ? skinOf(0, 0.65) : skinOf(150, 0.45), duration });
        return;
      }

      if (!canAnimate) return;

      if (phase === 'landed') {
        gsap.fromTo(picker, { y: GROUND - 18 }, { y: GROUND, duration: 0.55, ease: 'bounce.out' });
      } else if (phase === 'wrong') {
        gsap.fromTo(
          picker,
          { rotation: -10 },
          { rotation: 0, transformOrigin: '50% 100%', duration: 0.9, ease: 'elastic.out(1.4, 0.2)' }
        );
      } else if (phase === 'harvested') {
        gsap.fromTo(
          picker,
          { y: GROUND },
          { y: GROUND - 30, duration: 0.28, repeat: 5, yoyo: true, ease: 'power2.out' }
        );
      }
    },
    { scope: rootRef, dependencies: [phase] }
  );

  const revealed = phase === 'landed' || phase === 'wrong' || phase === 'harvested' || phase === 'done';
  const ripeness: Ripeness = revealed ? (truth ? 'ripe' : 'green') : 'pinton';
  // El grano recién llegado al canasto es el dibujo que viaja: no se repite entre los recogidos
  const arrived = phase === 'landed' || phase === 'harvested' || phase === 'done';
  const inBasket = arrived && choice === 'basket' ? caught - 1 : caught;
  const onGround = arrived && choice === 'drop' ? dropped - 1 : dropped;

  return (
    <svg
      ref={rootRef}
      className={css.scene}
      viewBox="0 0 640 280"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <Farm />

      {ON_GROUND.slice(0, Math.max(0, onGround)).map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="8" fill="#5c9a3d" stroke="#2b1408" strokeWidth="1.500" />
      ))}

      {/* La posición inicial va en el marcado: no depende de que la animación haya corrido */}
      <g data-picker="" transform={`translate(${PICKER_X.home} ${GROUND})`}>
        <Picker beans={Math.max(0, inBasket)} />
      </g>

      <g data-grain="" transform={`translate(${GRAIN.x} ${GRAIN.y})`}>
        {/* El grupo interior es el que gira y cambia de tamaño; el exterior, el que cae */}
        <g data-skin="" transform={skinOf(0, 1).transform}>
          <Cherry ripeness={ripeness} />
        </g>
        {bonus && phase === 'drop' && (
          <g className={css.height} transform="translate(26 -4)">
            <rect y="-13" width="46" height="26" rx="13" />
            <text ref={tagRef} x="23" y="6" textAnchor="middle">
              +{heightBonus(fallenRef.current)}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
};
