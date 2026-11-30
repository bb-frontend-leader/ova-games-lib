import { useLang } from '@/hooks';

import { Gem } from './esmeraldas-pieces';
import { i18n } from './lib/constant';

import type { GemKind } from './types/types';

import css from './game-esmeraldas.module.css';

/** Piedras que se alcanzan a mostrar. */
const SHOWN = 12;
const KINDS: GemKind[] = ['drop', 'gem', 'chip'];

/** La mochila: lo que se ha sacado de la mina. */
export const EsmeraldasBag: React.FC<{ bag: GemKind[] }> = ({ bag }) => {
  const lang = useLang();
  const t = i18n[lang];
  const hidden = Math.max(0, bag.length - SHOWN);
  const counts = KINDS.map((kind) => ({ kind, n: bag.filter((other) => other === kind).length })).filter(({ n }) => n);

  return (
    <p className={css.bag}>
      <span className={css['bag-label']} aria-hidden="true">
        {bag.length ? t.bag : t.bagEmpty}
      </span>
      <span className="u-sr-only">
        {bag.length ? `${t.bag}: ${counts.map(({ kind, n }) => `${t.gems[kind]}, ${n}`).join('; ')}` : t.bagEmpty}
      </span>
      {bag.slice(-SHOWN).map((kind, i) => (
        <svg key={hidden + i} className={css.stone} viewBox="-40 -40 80 80" aria-hidden="true" focusable="false">
          <Gem kind={kind} />
        </svg>
      ))}
      {hidden > 0 && (
        <span className={css['bag-label']} aria-hidden="true">
          +{hidden}
        </span>
      )}
    </p>
  );
};
