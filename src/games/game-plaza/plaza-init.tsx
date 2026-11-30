import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { i18n, STALL_COLORS } from './lib/constant';
import { PlazaBackdrop } from './plaza-backdrop';
import { PlazaInitBg } from './plaza-init-bg';
import { PlazaStallView } from './plaza-stall';

import type { PlazaItem } from './types/types';

import css from './game-plaza.module.css';

/** Puestos de la portada. */
const SHOWCASE: { name: string; items: PlazaItem[] }[] = (
  [
    ['Frutas', ['mango', 'banana', 'orange']],
    ['Verduras', ['carrot', 'tomato', 'corn']],
    ['Granos', ['beans', 'rice']]
  ] as const
).map(([name, arts]) => ({ name, items: arts.map((art) => ({ id: art, label: art, stall: name, art })) }));

interface Props {
  /** Sección del panel a la que lleva «Abrir la plaza» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: la plaza con sus puestos, el título y «Jugar», que abre las reglas. «Abrir la plaza» pasa a la
 * sección indicada del panel.
 */
export const PlazaInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
  const lang = useLang();
  const t = i18n[lang].init;
  const rulesId = useId();

  const [step, setStep] = useState<'welcome' | 'rules'>('welcome');
  const playRef = useRef<HTMLButtonElement>(null);
  const rulesRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false); // El foco solo se mueve si el usuario cambió de paso

  useEffect(() => {
    if (!moved.current) return;

    (step === 'rules' ? rulesRef : playRef).current?.focus({ preventScroll: true });
  }, [step]);

  const goTo = (next: 'welcome' | 'rules') => {
    moved.current = true;
    setStep(next);
  };

  return (
    <div className={css['init-frame']}>
      <div className={`${css.init} ${addClass ?? ''}`}>
        <PlazaInitBg />
        {step === 'welcome' ? (
          <div className={css['init-content']}>
            <h2 className={css['init-title']}>{title ?? t.title}</h2>
            {textInit && <p className={css['init-text']}>{textInit}</p>}

            <div className={css.square} aria-hidden="true">
              <PlazaBackdrop />
              <div className={css.stalls} style={{ '--stalls': SHOWCASE.length } as React.CSSProperties}>
                {SHOWCASE.map(({ name, items }, i) => (
                  <PlazaStallView key={name} name={name} color={STALL_COLORS[i]} look={i} items={items} mood="happy" />
                ))}
              </div>
            </div>

            <button ref={playRef} type="button" className={css.btn} onClick={() => goTo('rules')}>
              {t.play}
            </button>
          </div>
        ) : (
          <div className={css['init-content']}>
            <div className={css.rules} role="group" aria-labelledby={rulesId}>
              <h2 id={rulesId} ref={rulesRef} tabIndex={-1} className={css['rules-title']}>
                {t.rulesTitle}
              </h2>

              <ol className={css['rules-list']}>
                {t.rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ol>

              <div className={css.actions}>
                <button type="button" className={css.btn} data-variant="ghost" onClick={() => goTo('welcome')}>
                  {t.back}
                </button>

                <PanelUI.Button section={section}>
                  <button type="button" className={css.btn}>
                    {t.start}
                  </button>
                </PanelUI.Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
