import { useRef } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { i18n } from './lib/constant';
import { COLS, powersOf, ROWS, shadeOf, wakeOf } from './lib/wind';
import { WindIcon } from './wind-icons';
import { type Mill, Panorama } from './wind-panorama';
import { BlockArt, TurbineArt } from './wind-pieces';

import type { Build, Cell, Phase, Turbine, Wind } from './types/types';

import css from './game-eolico.module.css';

const ARROWS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1]
};

interface Props {
  phase: Phase;
  turn: number;
  sector: number;
  wind: Wind;
  cells: Cell[];
  turbines: Turbine[];
  selected: number | null;
  /** La casilla a la que llega el teclado. */
  cursor: number;
  build: Build | null;
  /** Título del anuncio tras acertar. */
  big: boolean;
  /** Todos los aerogeneradores del parque, para el atardecer. */
  mills: Mill[];
  lit: boolean;
  onCell: (id: number) => void;
  onCursor: (id: number) => void;
  /** La torre quedó en pie. */
  onRisen: () => void;
  /** La energía llegó al pueblo. */
  onLit: () => void;
}

/** El terreno del sector visto desde arriba, casilla por casilla; al final, el parque entero al atardecer. */
export const WindScene: React.FC<Props> = ({
  phase,
  turn,
  sector,
  wind,
  cells,
  turbines,
  selected,
  cursor,
  build,
  big,
  mills,
  lit,
  onCell,
  onCursor,
  onRisen,
  onLit
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const ref = useRef<HTMLDivElement>(null);
  const risenRef = useRef(onRisen);
  risenRef.current = onRisen;
  const litRef = useRef(onLit);
  litRef.current = onLit;

  const placing = phase === 'place';
  const evening = phase === 'dusk' || phase === 'done';
  const powers = powersOf(cells, turbines, wind);
  const shade = shadeOf(turbines, wind);
  /** La estela que dejaría un molino en la casilla que se está estudiando. */
  const preview = new Map(placing && selected !== null ? wakeOf(selected, wind).map(({ id, loss }) => [id, loss]) : []);

  // La torre se levanta en su casilla
  useGSAP(
    () => {
      if (phase !== 'rise' || !build) return;

      const art = ref.current?.querySelector(`[data-cell="${build.cell}"] [data-art]`);

      if (!art || !canAnimate) {
        risenRef.current();
        return;
      }

      gsap
        .timeline()
        .fromTo(
          art,
          { scaleY: 0, scaleX: 0.5, transformOrigin: '50% 100%' },
          { scaleY: 1, scaleX: 1, duration: 0.75, ease: 'back.out(1.7)' }
        )
        .call(() => risenRef.current(), undefined, '+=0.45');
    },
    { scope: ref, dependencies: [phase === 'rise', canAnimate], revertOnUpdate: true }
  );

  // Al atardecer: las torres, la energía por la línea y las luces del pueblo
  useGSAP(
    () => {
      if (!evening) return;

      if (phase === 'done' || !canAnimate || lit) {
        gsap.set('[data-pulse]', { autoAlpha: 0 });
        if (phase === 'dusk' && !lit) litRef.current();
        return;
      }

      gsap
        .timeline()
        .from('[data-mill]', {
          scaleY: 0,
          transformOrigin: '50% 100%',
          duration: 0.6,
          ease: 'back.out(1.5)',
          stagger: { amount: 0.9 }
        })
        .fromTo(
          '[data-pulse]',
          { attr: { cx: 10, cy: 274 }, autoAlpha: 1 },
          {
            keyframes: {
              attr: [
                { cx: 190, cy: 280 },
                { cx: 372, cy: 262 }
              ]
            },
            duration: 1.1,
            ease: 'none',
            stagger: 0.18
          },
          0.6
        )
        .to('[data-pulse]', { autoAlpha: 0, duration: 0.2 })
        .from('[data-window]', { autoAlpha: 0, duration: 0.15, stagger: { amount: 0.6, from: 'random' } }, 1.7)
        .call(() => litRef.current(), undefined, '+=0.4');
    },
    { scope: ref, dependencies: [evening, canAnimate], revertOnUpdate: true }
  );

  const describe = (cell: Cell) => {
    const parts = [t.cell.position(cell.row + 1, cell.col + 1)];
    const mine = turbines.findIndex((turbine) => turbine.cell === cell.id);
    const lose = preview.get(cell.id);

    if (cell.block) parts.push(t.block[cell.block]);
    else if (mine >= 0) parts.push(t.cell.turbine(mine + 1, powers[mine]));
    else {
      parts.push(t.cell.wind(cell.wind));
      if (shade[cell.id]) parts.push(t.cell.shade(shade[cell.id]));
    }

    if (lose && !cell.block) parts.push(t.cell.preview(lose));

    return parts.join(', ');
  };

  const arrows = (event: React.KeyboardEvent, cell: Cell) => {
    const step = ARROWS[event.key];

    if (!step || event.ctrlKey || event.metaKey || event.altKey) return;

    event.preventDefault(); // Las flechas recorren el terreno, no la página

    const row = cell.row + step[0];
    const col = cell.col + step[1];

    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return;

    const id = row * COLS + col;

    onCursor(id);
    ref.current?.querySelector<HTMLElement>(`[data-cell="${id}"]`)?.focus();
  };

  const banner =
    phase === 'wrong'
      ? { text: t.scene.wrong, tone: 'bad' }
      : phase === 'right'
        ? { text: t.right.title[big ? 'big' : 'mid'], tone: 'good' }
        : phase === 'rise'
          ? { text: t.scene.rise, tone: 'good' }
          : phase === 'built' && build
            ? build.gain <= 0
              ? { text: t.scene.worse, tone: 'bad' }
              : { text: build.best ? t.scene.best : t.scene.done, tone: 'good' }
            : phase === 'dusk'
              ? { text: t.scene.lit, tone: 'good' }
              : null;

  return (
    <div ref={ref} className={css.stage} data-scene="" data-phase={phase}>
      <p className="u-sr-only">{evening ? t.scene.dusk : t.scene.map(sector + 1, t.wind[wind].name)}</p>

      {evening ? (
        <div className={css.evening}>
          <Panorama mills={mills} className={css.view} label={t.scene.town} />
          {banner && (
            <p className={css.ribbon} aria-hidden="true">
              {banner.text}
            </p>
          )}
        </div>
      ) : (
        <>
          {/* El letrero del viento, que también anuncia lo que pasa (así no tapa ninguna casilla) */}
          <p
            key={banner ? `${turn}-${phase}` : 'wind'}
            className={css.windbar}
            data-tone={banner?.tone}
            data-wind={wind}
            aria-hidden="true"
          >
            <WindIcon name={banner ? 'turbine' : 'arrow'} className={css['windbar-icon']} />
            {banner ? (
              <strong>{banner.text}</strong>
            ) : (
              <span>
                <strong>{t.wind[wind].name}:</strong> {t.wind[wind].wake}
              </span>
            )}
          </p>

          <div className={css.field} role="group" aria-label={t.scene.map(sector + 1, t.wind[wind].name)}>
            {cells.map((cell) => {
              const mine = turbines.findIndex((turbine) => turbine.cell === cell.id);
              const open = placing && !cell.block && mine < 0;
              const lose = cell.block ? 0 : (preview.get(cell.id) ?? 0);
              const chosen = placing && selected === cell.id;

              return (
                <button
                  key={`${sector}-${cell.id}`}
                  type="button"
                  className={css.cell}
                  data-cell={cell.id}
                  data-wind={cell.wind}
                  data-block={cell.block ?? undefined}
                  data-turbine={mine >= 0 ? mine + 1 : undefined}
                  data-open={open || undefined}
                  data-shade={shade[cell.id] && !cell.block ? shade[cell.id] : undefined}
                  data-preview={lose || undefined}
                  data-selected={chosen || undefined}
                  data-new={build && build.cell === cell.id && phase !== 'ask' ? '' : undefined}
                  tabIndex={placing && cursor === cell.id ? 0 : -1}
                  aria-disabled={open ? undefined : true}
                  aria-label={describe(cell)}
                  onClick={() => onCell(cell.id)}
                  onKeyDown={(event) => {
                    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
                    else arrows(event, cell);
                  }}
                >
                  {cell.block ? (
                    <>
                      <BlockArt block={cell.block} className={css['block-art']} />
                      <span className={css['block-name']} aria-hidden="true">
                        {t.block[cell.block]}
                      </span>
                    </>
                  ) : mine >= 0 ? (
                    <>
                      <span className={css.art} data-art="">
                        <TurbineArt big={turbines[mine].big} className={css.mill} />
                      </span>
                      {/* El número con el que lo nombran los avisos */}
                      <span className={css.number} aria-hidden="true">
                        {mine + 1}
                      </span>
                      <span className={css.power} aria-hidden="true">
                        {powers[mine]}
                        <small> MW</small>
                      </span>
                    </>
                  ) : (
                    <>
                      {chosen && <TurbineArt big={big} className={css.ghost} />}
                      <span className={css.value} aria-hidden="true">
                        {cell.wind}
                      </span>
                    </>
                  )}

                  {/* Lo que ya le quita una estela, y lo que le quitaría la nueva */}
                  {!cell.block && mine < 0 && shade[cell.id] > 0 && (
                    <span className={css.loss} aria-hidden="true">
                      −{shade[cell.id]}
                    </span>
                  )}
                  {lose > 0 && (
                    <span className={css.threat} aria-hidden="true">
                      −{lose}
                    </span>
                  )}
                </button>
              );
            })}

            <span key={`streaks-${sector}-${phase}`} className={css.streaks} data-wind={wind} aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
        </>
      )}
    </div>
  );
};
