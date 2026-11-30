import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { beside, colsFor, groupIndex, itemOf, plain } from './lib/garden';
import { Flower } from './silleta-flower';

import type { Phase, SilletaRound } from './types/types';

import css from './game-silleta.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

const STEPS: Record<string, (cols: number) => number> = {
  ArrowLeft: () => -1,
  ArrowRight: () => 1,
  ArrowUp: (cols) => -cols,
  ArrowDown: (cols) => cols
};

interface Props {
  round: SilletaRound;
  phase: Phase;
  cells: (string | null)[];
  /** El grupo de la flor que se está sembrando. */
  hand: string | undefined;
  picked: number | null;
  fresh: number[];
  onCell: (index: number) => void;
  /** La casilla a la que se mueve el foco al cambiar de paso. */
  focusRef: React.Ref<HTMLButtonElement>;
  focusCell: number;
}

/** La silleta: una cuadrícula de botones donde se siembran y se cambian de sitio las flores. */
export const SilletaBoard: React.FC<Props> = ({
  round,
  phase,
  cells,
  hand,
  picked,
  fresh,
  onCell,
  focusRef,
  focusCell
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const cols = colsFor(cells.length);
  const planting = phase === 'plant';
  const arranging = phase === 'arrange';

  const actionable = (index: number) => (planting && !cells[index]) || arranging;

  /** Las flechas llevan el foco a la siguiente casilla disponible en esa dirección. */
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = STEPS[event.key]?.(cols);
    const from = Number((event.target as HTMLElement).dataset.cell);

    if (step === undefined || Number.isNaN(from)) return;

    event.preventDefault();

    for (let next = from + step; next >= 0 && next < cells.length; next += step) {
      // De lado no se salta de fila
      if (Math.abs(step) === 1 && Math.floor(next / cols) !== Math.floor(from / cols)) return;

      if (actionable(next)) {
        event.currentTarget.querySelector<HTMLButtonElement>(`[data-cell="${next}"]`)?.focus();
        return;
      }
    }
  };

  return (
    <div className={css.frame} style={{ '--cols': cols } as React.CSSProperties}>
      <div className={css.grid} role="group" aria-label={t.board} onKeyDown={onKeyDown}>
        {cells.map((id, index) => {
          const item = itemOf(round, id);
          const group = item ? groupIndex(round, item.group) : undefined;
          const near = planting && !id && hand !== undefined && beside(round, cells, index, hand);
          const spot = t.spot(Math.floor(index / cols) + 1, (index % cols) + 1);
          const content = item
            ? `${t.flowers[group ?? 0]}, ${plain(item.label)} (${plain(round.groups[group ?? 0].label)})`
            : near
              ? t.freeBeside
              : t.free;
          const active = actionable(index);

          return (
            <button
              key={index}
              ref={index === focusCell ? focusRef : undefined}
              type="button"
              className={css.cell}
              data-cell={index}
              data-group={group}
              data-near={near || undefined}
              data-open={(planting && !id) || undefined}
              data-fresh={fresh.includes(index) || undefined}
              aria-label={`${spot}: ${content}`}
              aria-pressed={arranging ? picked === index : undefined}
              aria-disabled={!active || undefined}
              tabIndex={active ? 0 : -1}
              onClick={active ? () => onCell(index) : undefined}
              onKeyDown={noRepeat}
            >
              {item ? (
                <>
                  <Flower key={item.id} group={group} className={css.bloom} />
                  <span className={css.name} aria-hidden="true">
                    {plain(item.label)}
                  </span>
                </>
              ) : (
                <span className={css.hole} aria-hidden="true">
                  {planting ? '+' : ''}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
