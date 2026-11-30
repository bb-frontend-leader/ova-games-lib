import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { GolosaInitBg } from './golosa-init-bg';
import { Kid } from './golosa-kid';
import { i18n } from './lib/constant';

import css from './game-golosa.module.css';

interface Props {
  /** Sección del panel a la que lleva «¡A saltar!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
  /** Pásale el mismo valor que al juego: con `false` las reglas no hablan de la bajada. */
  memory?: boolean;
}

/** La regla que explica la bajada de memoria. */
const MEMORY_RULE = 3;

/** Las filas de la golosa de muestra, de arriba hacia abajo. */
const SHOWCASE = [['7', '8'], ['6'], ['4', '5'], ['3'], ['2'], ['1']];

/**
 * Pantalla de inicio: quien juega saltando sobre su golosa, el título y «Jugar», que abre las reglas. «¡A saltar!» pasa
 * a la sección indicada del panel.
 */
export const GolosaInit: React.FC<Props> = ({ section = 1, addClass, title, textInit, memory = true }) => {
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
        <GolosaInitBg />
        {step === 'welcome' ? (
          <div className={css['init-content']} data-welcome="">
            <h2 className={css['init-title']}>{title ?? t.title}</h2>
            {textInit && <p className={css['init-text']}>{textInit}</p>}

            <button ref={playRef} type="button" className={css.btn} onClick={() => goTo('rules')}>
              {t.play}
            </button>

            <div className={css.showcase} aria-hidden="true">
              {SHOWCASE.map((row, i) => (
                <div key={row[0]} className={css['showcase-row']} data-tone={i % 4}>
                  {row.map((number) => (
                    <span key={number}>{number}</span>
                  ))}
                </div>
              ))}
              <Kid pose="one" className={css.jumper} />
            </div>
          </div>
        ) : (
          <div className={css['init-content']}>
            <div className={css.rules} role="group" aria-labelledby={rulesId}>
              <h2 id={rulesId} ref={rulesRef} tabIndex={-1} className={css['rules-title']}>
                {t.rulesTitle}
              </h2>

              <ol className={css['rules-list']}>
                {t.rules
                  .filter((_, i) => memory || i !== MEMORY_RULE)
                  .map((rule) => (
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
