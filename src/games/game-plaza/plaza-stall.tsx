import { PlazaIcon } from './plaza-icons';
import { Produce } from './plaza-produce';

import type { Excluded, PlazaItem } from './types/types';

import css from './game-plaza.module.css';

/** Productos que se ven en la caja; los demás se resumen en el contador. */
const SHOWN = 4;

export type Mood = 'idle' | 'happy' | 'sad';

const MOUTH: Record<Mood, string> = {
  idle: 'M20 25q4 3 8 0',
  happy: 'M18 23q6 9 12 0Z',
  sad: 'M20 27q4-4 8 0'
};

const SKINS = ['#e0a878', '#8d5a3b', '#f1c7a3', '#c98e63'];

/** Quien atiende el puesto: cambia de cara según lo que le llega. */
const Vendor: React.FC<{ mood: Mood; look: number }> = ({ mood, look }) => (
  <svg className={css.vendor} viewBox="0 0 48 44" aria-hidden="true" focusable="false">
    <g stroke="#2b1810" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M8 44q1-15 16-15t16 15Z" fill="#fff3d6" />
      <path d="M18 31l6 13 6-13" fill="none" />
      <circle cx="24" cy="20" r="12" fill={SKINS[look % SKINS.length]} />
      <ellipse cx="24" cy="11" rx="19" ry="4" fill="#f3e3b5" />
      <path d="M15 11q0-10 9-10t9 10Z" fill="#f3e3b5" />
      <path d="M15.500 8h17" strokeWidth="2.600" />
      <path d="M19.500 18.500h.1M28.500 18.500h.1" strokeWidth="3" strokeLinecap="round" />
      <path d={MOUTH[mood]} fill={mood === 'happy' ? '#7a1f1f' : 'none'} strokeLinecap="round" />
    </g>
  </svg>
);

interface Props {
  name: string;
  color: string;
  look: number;
  id?: string;
  items?: PlazaItem[];
  mood?: Mood;
  excluded?: Excluded;
  /** Resultado del último producto que llegó. */
  state?: 'ok' | 'ko';
  /** Sin `onSelect` es solo un dibujo (la portada). */
  onSelect?: () => void;
  label?: string;
  disabled?: boolean;
}

/**
 * Un puesto: toldo de rayas, quien atiende, el letrero con el nombre y la caja con lo que ya llegó. El movimiento se
 * aplica a `data-body`, no al botón, para no chocar con sus estilos de hover.
 */
export const PlazaStallView: React.FC<Props> = ({
  name,
  color,
  look,
  id,
  items = [],
  mood = 'idle',
  excluded,
  state,
  onSelect,
  label,
  disabled
}) => {
  const body = (
    <span className={css.body} data-body="">
      <span className={css.awning} aria-hidden="true" />
      <Vendor mood={mood} look={look} />
      <span className={css.sign} aria-hidden={onSelect ? true : undefined}>
        {name}
      </span>
      <span className={css.counter} aria-hidden="true">
        <span className={css.crate} data-crate="">
          {items.slice(-SHOWN).map((item) => (
            <Produce key={item.id} item={item} className={css.mini} />
          ))}
        </span>
        <span className={css.tally}>{items.length}</span>
      </span>
      {excluded && (
        <span className={css.closed} aria-hidden="true">
          <PlazaIcon name={excluded === 'napa' ? 'gift' : 'cross'} />
        </span>
      )}
    </span>
  );
  const style = { '--stall': color } as React.CSSProperties;

  if (!onSelect) {
    return (
      <span className={css.stall} style={style}>
        {body}
      </span>
    );
  }

  return (
    // `aria-disabled` y no `disabled`: el foco no se pierde mientras el producto va en el aire
    <button
      type="button"
      className={css.stall}
      style={style}
      data-stall={id}
      data-state={state}
      data-excluded={excluded}
      aria-label={label}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onSelect}
      // Dejar Enter presionado no debe ir mandando los productos siguientes
      onKeyDown={(event) => event.repeat && event.preventDefault()}
    >
      {body}
    </button>
  );
};
