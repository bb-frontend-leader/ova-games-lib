import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';

import { i18n, POT } from './lib/constant';
import { IngredientShape } from './sancocho-ingredients';
import { Bowl, Cook, Landscape, Pot } from './sancocho-pieces';

import type { IngredientId, Mood, Phase, Serving, Toss } from './types/types';

import css from './game-sancocho.module.css';

const HEIGHT = 360;
/** En pantallas angostas se recortan los lados para que la olla se vea grande. */
const VIEW = { wide: { x: 0, width: 600 }, narrow: { x: 100, width: 400 } };
/** Dónde está cada puesto de la hoja, debajo de la escena. */
const SLOT_X = [200, 300, 400];

interface Props {
  phase: Phase;
  fire: number;
  pot: IngredientId[];
  toss: Toss | null;
  serving: Serving | null;
}

const moodFor = (phase: Phase, fire: number, serving: Serving | null): Mood => {
  if (phase === 'done') return 'cheer';
  if (phase === 'wrong') return 'worried';
  if (phase === 'result') return serving?.timing === 'point' ? 'cheer' : 'worried';
  if (phase === 'pick' || phase === 'toss') return 'happy';

  return fire === 1 ? 'worried' : 'idle';
};

/** La orilla del río con el fogón. El ingrediente elegido sale volando desde abajo y cae en la olla. */
export const SancochoScene: React.FC<Props> = ({ phase, fire, pot, toss, serving }) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const [narrow, setNarrow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const flyRef = useRef<SVGGElement>(null);
  const splashRef = useRef<SVGGElement>(null);

  const view = narrow ? VIEW.narrow : VIEW.wide;
  const tossing = phase === 'toss';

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
    const fly = flyRef.current;
    const splash = splashRef.current;

    if (!tossing || !toss || !canAnimate || !fly || !splash) return;

    const from = { x: SLOT_X[toss.slot] ?? 300, y: HEIGHT + 20 };
    const top = { x: (from.x + POT.x) / 2, y: 20 };
    const flight = { at: 0 };

    /** Un arco desde la hoja hasta la boca de la olla. */
    const draw = () => {
      const { at } = flight;
      const rest = 1 - at;
      const x = rest * rest * from.x + 2 * rest * at * top.x + at * at * POT.x;
      const y = rest * rest * from.y + 2 * rest * at * top.y + at * at * (POT.y - 4);

      fly.setAttribute('transform', `translate(${x} ${y}) rotate(${at * 320}) scale(${1.7 - at})`);
    };

    draw();

    const timeline = gsap
      .timeline()
      .set(fly, { attr: { opacity: 1 } })
      .to(flight, { at: 1, duration: 0.85, ease: 'none', onUpdate: draw })
      .set(fly, { attr: { opacity: 0 } })
      .fromTo(
        splash.children,
        { attr: { cy: 0, cx: (i: number) => (i - 3) * 8, opacity: 1 } },
        {
          attr: { cy: (i: number) => -22 - (i % 3) * 12, cx: (i: number) => (i - 3) * 20, opacity: 0 },
          duration: 0.35,
          ease: 'power1.out',
          immediateRender: false
        }
      );

    return () => {
      timeline.kill();
      fly.setAttribute('opacity', '0');
      Array.from(splash.children).forEach((drop) => drop.setAttribute('opacity', '0'));
    };
  }, [tossing, toss, canAnimate]);

  const banner =
    phase === 'wrong'
      ? { kind: 'late', text: t.wrong.banner }
      : phase === 'result' && serving
        ? { kind: serving.timing, text: t.result.banner[serving.timing] }
        : phase === 'done'
          ? { kind: 'point', text: t.served }
          : null;

  return (
    <div ref={stageRef} className={css.stage} data-scene="" data-narrow={narrow || undefined}>
      <svg className={css.river} viewBox={`${view.x} 0 ${view.width} ${HEIGHT}`} aria-hidden="true" focusable="false">
        <Landscape edge={view.x} />
        <Pot fire={fire} contents={pot} />
        <g transform="translate(232 340)">
          <Cook mood={moodFor(phase, fire, serving)} tossing={tossing} />
        </g>
        {phase === 'done' && (
          <g transform="translate(452 300)">
            <Bowl />
          </g>
        )}
        <g ref={splashRef} transform={`translate(${POT.x} ${POT.y - 4})`} fill="#ffe9a8" stroke="#9a6a00">
          {Array.from({ length: 7 }, (_, i) => (
            <circle key={i} r={3 + (i % 3)} opacity="0" />
          ))}
        </g>
        <g ref={flyRef} opacity="0" data-fly="">
          {toss && <IngredientShape id={toss.ingredient} />}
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
