import { DominoIcon } from './domino-icons';
import { PIP_COLORS } from './lib/constant';

import css from './game-domino.module.css';

/** Casillas (de una rejilla de 3 x 3) que ocupan los puntos de cada número, como en un dado. */
const SPOTS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];

/** Lo que muestra media ficha sobre la mesa: puntos (unida), un cierre o un interrogante (extremo abierto). */
export type Face = number | 'cap' | 'open';

const Half: React.FC<{ face: Face }> = ({ face }) => (
  <span className={css['bone-half']} data-face={typeof face === 'number' ? 'pips' : face}>
    {typeof face === 'number' ? (
      <span className={css.pips} style={{ '--pip': PIP_COLORS[(face - 1) % PIP_COLORS.length] } as React.CSSProperties}>
        {SPOTS[face]?.map((spot) => (
          <span key={spot} style={{ gridArea: `${Math.floor(spot / 3) + 1} / ${(spot % 3) + 1}` }} />
        ))}
      </span>
    ) : face === 'cap' ? (
      <DominoIcon name="star" />
    ) : (
      '?'
    )}
  </span>
);

/** Una ficha puesta en la cadena. Es un dibujo: lo que significa se cuenta en texto aparte. */
export const DominoBone: React.FC<{ left: Face; right: Face }> = ({ left, right }) => (
  <span className={css.bone}>
    <Half face={left} />
    <span className={css.rivet} />
    <Half face={right} />
  </span>
);
