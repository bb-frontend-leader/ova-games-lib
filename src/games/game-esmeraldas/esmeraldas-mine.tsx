import { useLang } from '@/hooks';

import { Miner, Rock } from './esmeraldas-pieces';
import { i18n } from './lib/constant';
import { colOf, COLS, reachOf, rowOf, ROWS } from './lib/wall';

import type { Cell, Haul, Mood, Phase, Strike } from './types/types';

import css from './game-esmeraldas.module.css';

/** Una tecla sostenida no pica dos veces. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
};

const STEPS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1]
};

interface Props {
  phase: Phase;
  wall: Cell[];
  cursor: number;
  /** La roca bajo el puntero. */
  hover: number | null;
  /** Tiene el mazo listo. */
  big: boolean;
  strike: Strike | null;
  haul: Haul | null;
  onCursor: (index: number) => void;
  onHover: (index: number | null) => void;
  onStrike: (index: number) => void;
}

const moodFor = (phase: Phase, haul: Haul | null): Mood => {
  if (phase === 'done') return 'cheer';
  if (phase === 'wrong') return 'worried';
  if (phase === 'result') return haul?.found.length ? 'cheer' : 'worried';

  return phase === 'dig' || phase === 'hit' ? 'happy' : 'idle';
};

/** La pared de la mina, con una roca por botón, y el minero que camina hasta la columna elegida. */
export const EsmeraldasMine: React.FC<Props> = ({
  phase,
  wall,
  cursor,
  hover,
  big,
  strike,
  haul,
  onCursor,
  onHover,
  onStrike
}) => {
  const lang = useLang();
  const t = i18n[lang];

  const open = phase === 'dig';
  const swinging = phase === 'hit';
  // El mazo muestra a qué rocas alcanzaría
  const area =
    open && big
      ? reachOf(hover ?? cursor, true)
      : swinging && strike
        ? reachOf(strike.index, strike.big)
        : ([] as number[]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = STEPS[event.key];

    if (!step || event.ctrlKey || event.metaKey || event.altKey) return;

    event.preventDefault();

    const row = Math.min(ROWS - 1, Math.max(0, rowOf(cursor) + step[0]));
    const col = Math.min(COLS - 1, Math.max(0, colOf(cursor) + step[1]));
    const next = row * COLS + col;

    onHover(null);
    onCursor(next);
    event.currentTarget.querySelector<HTMLButtonElement>(`[data-cell="${next}"]`)?.focus();
  };

  const banner =
    phase === 'wrong'
      ? { kind: 'slip', text: t.wrong.banner }
      : phase === 'result' && haul
        ? { kind: haul.found.length ? 'gem' : 'none', text: t.result.title(haul) }
        : phase === 'done'
          ? { kind: 'gem', text: t.done }
          : null;
  const col = strike ? colOf(strike.index) : colOf(cursor);

  return (
    <div className={css.mine} data-scene="" data-shake={phase === 'wrong' || undefined}>
      <div className={css.face}>
        <div
          className={css.wall}
          role="group"
          aria-label={t.wall}
          data-open={open || undefined}
          onKeyDown={onKeyDown}
          onPointerLeave={() => onHover(null)}
        >
          {wall.map((cell, i) => {
            const look = cell.open ? t.opened[cell.content] : cell.lead ? t.lead : t.looks[cell.glint];
            const locked = !open || cell.open;

            return (
              <button
                key={i}
                type="button"
                className={css.rock}
                data-cell={i}
                data-state={cell.open ? 'open' : cell.lead ? 'lead' : `glint-${cell.glint}`}
                data-found={(cell.open && haul?.targets.includes(i) && phase === 'result') || undefined}
                data-area={(area.includes(i) && !cell.open) || undefined}
                data-struck={(swinging && area.includes(i) && !cell.open) || undefined}
                tabIndex={i === cursor ? 0 : -1}
                aria-label={t.cell(rowOf(i) + 1, colOf(i) + 1, look)}
                aria-disabled={locked || undefined}
                onClick={locked ? undefined : () => onStrike(i)}
                onFocus={() => onCursor(i)}
                onPointerEnter={() => onHover(i)}
                onKeyDown={noRepeat}
              >
                <Rock cell={cell} index={i} />
              </button>
            );
          })}
        </div>
      </div>

      <div className={css.floor} aria-hidden="true">
        <div
          className={css.miner}
          data-swing={swinging || undefined}
          data-slip={phase === 'wrong' || undefined}
          style={{ '--col': col } as React.CSSProperties}
        >
          <svg viewBox="-40 -108 104 112" focusable="false">
            <Miner mood={moodFor(phase, haul)} mallet={strike ? strike.big : big} />
          </svg>
        </div>

        {/* Al lado contrario del minero */}
        {banner && (
          <p className={css.banner} data-outcome={banner.kind} data-side={col < COLS / 2 ? 'right' : 'left'}>
            {banner.text}
          </p>
        )}
      </div>
    </div>
  );
};
