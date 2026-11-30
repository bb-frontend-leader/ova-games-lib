import { useLang } from '@/hooks';

import { DominoBone, type Face } from './domino-bone';
import { DominoIcon } from './domino-icons';
import { isOpen, needOf } from './lib/chain';
import { i18n } from './lib/constant';

import type { End, State } from './types/types';

import css from './game-domino.module.css';

const ENDS: End[] = ['left', 'right'];

interface Props {
  state: State;
  onEnd: (end: End) => void;
}

/** La mesa: la cadena (con un hueco por cada ficha que falta) y los dos extremos, que se eligen antes de jugar. */
export const DominoTable: React.FC<Props> = ({ state, onEnd }) => {
  const lang = useLang();
  const t = i18n[lang];

  const { chain, lo, hi, end: active, phase, last } = state;
  const n = chain.length;
  const playing = phase === 'pick' || phase === 'flying' || phase === 'wrong';

  // Una mitad muestra puntos solo cuando su vecina ya está puesta: la unión `i` está entre las fichas `i` e `i + 1`
  const faces = (i: number): [Face, Face] => [
    i === 0 ? 'cap' : i > lo ? i : 'open',
    i === n ? 'cap' : i < hi ? i + 1 : 'open'
  ];

  return (
    <div className={css.felt} data-felt="">
      <p className="u-sr-only">{t.chain(hi - lo + 1, n + 1)}</p>

      <div className={css.chain} style={{ '--slots': n + 1 } as React.CSSProperties} aria-hidden="true">
        {Array.from({ length: n + 1 }, (_, i) => {
          const placed = i >= lo && i <= hi;
          const target = playing && ((i === lo - 1 && active === 'left') || (i === hi + 1 && active === 'right'));

          return (
            <span
              key={i}
              className={css.slot}
              data-slot={i}
              data-placed={placed || undefined}
              data-target={target || undefined}
              data-state={target && phase === 'wrong' && !last?.ok ? 'ko' : undefined}
            >
              {placed && <DominoBone left={faces(i)[0]} right={faces(i)[1]} />}
            </span>
          );
        })}
      </div>

      <div className={css.ends} role="group" aria-label={t.ends}>
        {ENDS.map((end) => {
          const need = needOf(state, end);
          const open = isOpen(state, end) && playing;
          const pressed = open && active === end;

          return (
            // `aria-disabled` y no `disabled`: el foco no se pierde cuando el extremo se cierra
            <button
              key={end}
              type="button"
              className={css.end}
              data-end={end}
              data-state={pressed && phase === 'wrong' ? 'ko' : undefined}
              aria-pressed={pressed}
              aria-disabled={!open || phase !== 'pick' || undefined}
              onClick={open && phase === 'pick' ? () => onEnd(end) : undefined}
            >
              <span className={css['end-name']}>
                {end === 'left' && <DominoIcon name="back" />}
                {t.end[end]}
                {end === 'right' && <DominoIcon name="arrow" />}
              </span>
              {need && playing ? (
                <>
                  <span className={css['end-need']}>{t.need[end]}</span>
                  <span className={css['end-text']} data-kind={end === 'left' ? 'definition' : 'term'}>
                    {need.text}
                  </span>
                </>
              ) : (
                <span className={css['end-closed']}>
                  <DominoIcon name="star" />
                  {t.closed}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
