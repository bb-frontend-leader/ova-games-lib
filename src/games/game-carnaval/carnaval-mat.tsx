import { useLang } from '@/hooks';

import { CarnavalIcon } from './carnaval-icons';
import { COLORS, i18n } from './lib/constant';
import { canPaint, COLOR_IDS, painted, PARTS } from './lib/parade';

import type { ColorId, Paint, PartId, Phase } from './types/types';

import css from './game-carnaval.module.css';

/** Una tecla sostenida no repite el brochazo. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

interface Props {
  phase: Phase;
  paint: Paint;
  color: ColorId;
  wish: ColorId;
  golden: boolean;
  left: number;
  /** La pieza que se está pintando. */
  painting?: PartId;
  /** El color elegido: ahí llega el foco. */
  colorRef: React.Ref<HTMLButtonElement>;
  onColor: (color: ColorId) => void;
  onPart: (part: PartId) => void;
}

/** Bajo la calle: los colores y las piezas cuando toca pintar; el resto del tiempo, cuánto va de la carroza. */
export const CarnavalMat: React.FC<Props> = ({
  phase,
  paint,
  color,
  wish,
  golden,
  left,
  painting,
  colorRef,
  onColor,
  onPart
}) => {
  const lang = useLang();
  const t = i18n[lang];

  /** Cómo está una pieza, en palabras. */
  const look = (part: PartId) => {
    const coat = paint[part];

    if (!coat) return t.paint.bare;

    return coat.glitter ? `${t.colors[coat.color]} ${t.paint.glitter}` : t.colors[coat.color];
  };

  if (phase !== 'paint' && phase !== 'brush') {
    return (
      <div className={css.mat} data-mat="progress">
        <p className={css.progress}>{t.progress(painted(paint), PARTS.length)}</p>
        <div className={css.dots} aria-hidden="true">
          {PARTS.map((part) => {
            const coat = paint[part];

            return (
              <span
                key={part}
                data-full={coat ? '' : undefined}
                data-glitter={coat?.glitter || undefined}
                style={coat ? { background: COLORS[coat.color] } : undefined}
              />
            );
          })}
        </div>
        <ul className="u-sr-only">
          {PARTS.map((part) => (
            <li key={part}>
              {t.parts[part]}: {look(part)}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const open = phase === 'paint';

  return (
    <div className={css.mat} data-mat="paint">
      <p className={css.orders}>
        <span className={css.order} data-kind="left">
          <CarnavalIcon name="brush" />
          {open ? t.paint.left(left) : t.paint.painting}
        </span>
        {open && (
          <span className={css.order} data-kind="wish">
            <CarnavalIcon name="star" />
            {t.paint.wish}
            <span className={css.swatch} style={{ background: COLORS[wish] }} aria-hidden="true" />
            <strong>{t.colors[wish]}</strong> +10
          </span>
        )}
        {open && golden && (
          <span className={css.order} data-kind="golden">
            <CarnavalIcon name="sparkle" />
            {t.paint.golden}
          </span>
        )}
      </p>

      <div className={css.palette} role="group" aria-label={t.paint.palette}>
        {COLOR_IDS.map((id) => (
          <button
            key={id}
            ref={id === color ? colorRef : undefined}
            type="button"
            className={css.color}
            data-color={id}
            data-wish={(open && id === wish) || undefined}
            aria-pressed={id === color}
            aria-disabled={!open || undefined}
            onClick={open ? () => onColor(id) : undefined}
            onKeyDown={noRepeat}
          >
            <span className={css.pot} style={{ background: COLORS[id] }} aria-hidden="true">
              {id === color && <CarnavalIcon name="check" />}
            </span>
            <span className={css['color-name']}>{t.colors[id]}</span>
            {open && id === wish && (
              <>
                <CarnavalIcon name="star" className={css['wish-mark']} />
                <span className="u-sr-only">, {t.paint.wished}</span>
              </>
            )}
          </button>
        ))}
      </div>

      <div className={css.parts} role="group" aria-label={t.paint.pieces}>
        {PARTS.map((part) => {
          const coat = paint[part];
          const free = open && canPaint(paint, part);

          return (
            <button
              key={part}
              type="button"
              className={css.piece}
              data-piece={part}
              data-painted={coat?.color}
              data-busy={(!open && painting === part) || undefined}
              aria-disabled={!free || undefined}
              onClick={free ? () => onPart(part) : undefined}
              onKeyDown={noRepeat}
            >
              <span
                className={css.swatch}
                data-bare={coat ? undefined : ''}
                style={coat ? { background: COLORS[coat.color] } : undefined}
                aria-hidden="true"
              >
                {coat?.glitter && <CarnavalIcon name="sparkle" />}
              </span>
              <span className={css['piece-name']}>{t.parts[part]}</span>
              <span className="u-sr-only">
                , {look(part)}
                {open && !free && `, ${t.paint.done}`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
