import { useLayoutEffect, useRef, useState } from 'react';

import { useLang } from '@/hooks';

import { Bowl, Bubbles, Bun, Cook, type CookPose, Stove, Tray, Wall } from './bunuelo-pieces';
import { i18n } from './lib/constant';
import { isReady } from './lib/fry';
import { boxStyle, SCENES, viewBox } from './lib/geometry';

import type { Call, Fried, Outcome, Phase, Stage } from './types/types';

import css from './game-bunuelos.module.css';

/** Una tecla sostenida no saca el siguiente. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const poseFor = (phase: Phase, stages: Stage[], outcomes: (Outcome | null)[], fried: Fried | null): CookPose => {
  if (phase === 'wrong') return 'oops';
  if (phase === 'done') return 'happy';
  if (phase === 'result' && fried) return fried.golden >= 3 ? 'happy' : fried.burnt ? 'worried' : 'idle';
  if (phase !== 'fry') return 'idle';

  // Uno a punto de quemarse la pone nerviosa
  return stages.some((stage, i) => stage === 'last' && !outcomes[i]) ? 'worried' : 'fry';
};

interface Props {
  phase: Phase;
  stages: Stage[];
  outcomes: (Outcome | null)[];
  paused: boolean;
  /** Los que salieron en su punto en toda la partida. */
  buns: number;
  call: Call | null;
  fried: Fried | null;
  /** El primer buñuelo que sigue en la paila: ahí va el foco. */
  bunRef: React.Ref<HTMLButtonElement>;
  onTake: (bun: number) => void;
}

/** La cocina: la abuela, la paila con la tanda y la bandeja. */
export const BunueloScene: React.FC<Props> = ({
  phase,
  stages,
  outcomes,
  paused,
  buns,
  call,
  fried,
  bunRef,
  onTake
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const [narrow, setNarrow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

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

  const scene = SCENES[narrow ? 'narrow' : 'wide'];
  const frying = phase === 'fry';
  const first = outcomes.findIndex((outcome) => !outcome);

  let banner: { kind: 'good' | 'count' | 'oops'; text: string; key: string } | null = null;

  if (phase === 'wrong') banner = { kind: 'oops', text: t.wrong.banner, key: 'wrong' };
  else if (frying && paused) banner = { kind: 'count', text: t.fry.paused.replace(/.$/, ''), key: 'paused' };
  else if (frying && call) {
    banner = {
      kind: call.kind === 'golden' ? 'good' : 'oops',
      text: t.calls[call.kind],
      key: `${call.kind}-${call.n}`
    };
  } else if (phase === 'result' && fried) {
    banner = fried.perfect
      ? { kind: 'good', text: t.result.perfect, key: 'perfect' }
      : { kind: 'count', text: t.result.end, key: 'end' };
  }

  return (
    <div ref={stageRef} className={css.stage} data-scene="" data-narrow={narrow || undefined}>
      <svg className={css.kitchen} viewBox={viewBox(scene)} aria-hidden="true" focusable="false">
        <Wall />
        <g transform={scene.cook}>
          <Cook pose={poseFor(phase, stages, outcomes, fried)} />
        </g>
        <Stove />
        <Bubbles />
        <g transform={scene.bowl}>
          <Bowl spilled={phase === 'wrong'} />
        </g>
        {scene.shelf && <path d="M424 206h128" stroke="#7a4a21" strokeWidth="8" strokeLinecap="round" />}
        <g transform={scene.tray}>
          <Tray count={buns} />
        </g>
      </svg>

      {frying && (
        <div className={css.pan} style={boxStyle(scene)} role="group" aria-label={t.pan}>
          {stages.map((stage, i) => {
            const outcome = outcomes[i];
            const state = outcome ? t.out[outcome] : t.stages[stage];

            return (
              <button
                key={i}
                ref={i === first ? bunRef : undefined}
                type="button"
                className={css.slot}
                data-slot={i + 1}
                data-stage={stage}
                data-out={outcome ?? undefined}
                aria-label={t.bun(i + 1, state)}
                aria-keyshortcuts={String(i + 1)}
                aria-disabled={!!outcome || paused || undefined}
                onClick={outcome || paused ? undefined : () => onTake(i)}
                onKeyDown={noRepeat}
              >
                <span className={css['slot-number']} aria-hidden="true">
                  {i + 1}
                </span>
                <svg className={css['slot-bun']} viewBox="-44 -44 88 88" aria-hidden="true" focusable="false">
                  {outcome && <circle className={css.hole} r="34" />}
                  {!outcome && isReady(stage) && <circle className={css.halo} r="41" />}
                  {/* El que sale sube y desaparece; el quemado se queda en la paila */}
                  <g className={css.fritter} data-ready={(!outcome && isReady(stage)) || undefined}>
                    <Bun stage={outcome === 'burnt' ? 'burnt' : stage} />
                  </g>
                  {outcome === 'burnt' && (
                    <path className={css.smoke} d="M-16-26q-12-10 0-18M4-30q-12-9 0-16M22-22q-12-10 0-18" />
                  )}
                </svg>
                <span className={css['slot-state']} aria-hidden="true">
                  {state}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {banner && (
        <p key={banner.key} className={css.banner} data-outcome={banner.kind} aria-hidden="true">
          {banner.text}
        </p>
      )}
    </div>
  );
};
