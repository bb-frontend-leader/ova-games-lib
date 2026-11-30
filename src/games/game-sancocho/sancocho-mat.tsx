import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { STAGE } from './lib/kitchen';
import { IngredientImage } from './sancocho-ingredients';

import type { IngredientId, Phase, Toss } from './types/types';

import css from './game-sancocho.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

/** Ingredientes de la olla que se alcanzan a mostrar. */
const SHOWN = 10;

interface Props {
  phase: Phase;
  offer: IngredientId[];
  pot: IngredientId[];
  toss: Toss | null;
  /** El primer ingrediente: ahí llega el foco al elegir. */
  firstRef: React.Ref<HTMLButtonElement>;
  onPick: (slot: number) => void;
}

/** La hoja de plátano: al elegir trae tres ingredientes; el resto del tiempo cuenta lo que hay en la olla. */
export const SancochoMat: React.FC<Props> = ({ phase, offer, pot, toss, firstRef, onPick }) => {
  const lang = useLang();
  const t = i18n[lang];

  if (phase === 'pick' || phase === 'toss') {
    const open = phase === 'pick';

    return (
      <div className={css.mat} data-mat="pick" role="group" aria-label={t.mat}>
        {offer.map((id, slot) => (
          <button
            key={id}
            ref={slot === 0 ? firstRef : undefined}
            type="button"
            className={css.ingredient}
            data-ingredient={id}
            data-picked={(!open && toss?.slot === slot) || undefined}
            aria-keyshortcuts={`${slot + 1}`}
            aria-disabled={!open || undefined}
            onClick={open ? () => onPick(slot) : undefined}
            onKeyDown={noRepeat}
          >
            <IngredientImage id={id} className={css['ingredient-image']} />
            <span className={css['ingredient-name']}>{t.ingredients[id].name}</span>
            <span className={css['ingredient-time']} data-stage={STAGE[id]}>
              {t.times[STAGE[id]]}
            </span>
            <span className={css.key} aria-hidden="true">
              {slot + 1}
            </span>
          </button>
        ))}
      </div>
    );
  }

  const hidden = Math.max(0, pot.length - SHOWN);

  return (
    <p className={css.mat} data-mat="pot">
      <span className={css['pot-label']} aria-hidden="true">
        {pot.length ? t.pot : t.potEmpty}
      </span>
      <span className="u-sr-only">
        {pot.length ? t.potList(pot.map((id) => t.ingredients[id].name.toLowerCase()).join(', ')) : t.potEmpty}
      </span>
      {pot.slice(-SHOWN).map((id, i) => (
        <IngredientImage key={hidden + i} id={id} className={css.added} />
      ))}
      {hidden > 0 && (
        <span className={css['pot-label']} aria-hidden="true">
          +{hidden}
        </span>
      )}
    </p>
  );
};
