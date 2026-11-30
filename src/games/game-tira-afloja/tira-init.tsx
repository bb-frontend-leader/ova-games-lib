import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { i18n, RIVALS } from './lib/constant';
import { OWN_KIT } from './lib/kit';
import { Puller, Rope } from './tira-art';
import { TiraInitBg } from './tira-init-bg';

import css from './game-tira-afloja.module.css';

interface Props {
  /** Sección del panel a la que lleva «¡A jalar!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: los dos equipos forcejeando, el título y «Jugar», que abre las reglas. «¡A jalar!» pasa a la
 * sección indicada del panel.
 */
export const TiraInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
        <TiraInitBg />
        {step === 'welcome' ? (
          <div className={css['init-content']}>
            <h2 className={css['init-title']}>{title ?? t.title}</h2>
            {textInit && <p className={css['init-text']}>{textInit}</p>}

            <svg className={css.showcase} viewBox="40 108 480 112" aria-hidden="true" focusable="false">
              <ellipse cx="280" cy="208" rx="52" ry="10" fill="#6b4423" />
              <g className={css.sway}>
                <Rope />
                {[215, 160, 105].map((x, i) => (
                  <g key={x} transform={`translate(${x} 205)`}>
                    <Puller kit={OWN_KIT} tone={i} />
                  </g>
                ))}
                {[345, 400, 455].map((x, i) => (
                  <g key={x} transform={`translate(${x} 205) scale(-1 1)`}>
                    <Puller kit={RIVALS[0]} tone={i + 1} />
                  </g>
                ))}
              </g>
            </svg>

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
