import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { CostalInitBg } from './costal-init-bg';
import { Racer } from './costal-racer';
import { i18n, RIVALS } from './lib/constant';
import { LOOKS } from './lib/layout';

import css from './game-encostalados.module.css';

/** Los tres competidores de la portada (quien juega, de último para que quede encima) y dónde se para cada uno. */
const SHOWCASE = [
  { who: 1, x: -70 },
  { who: 0, x: 70 },
  { who: -1, x: 0 }
];

interface Props {
  /** Sección del panel a la que lleva «¡A saltar!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: los tres encostalados, el título y «Jugar», que abre las reglas. «¡A saltar!» pasa a la sección
 * indicada del panel.
 */
export const CostalInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
        <CostalInitBg />
        {step === 'welcome' ? (
          <div className={css['init-content']}>
            <h2 className={css['init-title']}>{title ?? t.title}</h2>
            {textInit && <p className={css['init-text']}>{textInit}</p>}

            <svg className={css.showcase} viewBox="-110 -130 220 142" aria-hidden="true" focusable="false">
              {SHOWCASE.map(({ who, x }) => (
                <g key={who} transform={`translate(${x} 0) scale(${who === -1 ? 1 : 0.84})`}>
                  <ellipse cx="2" cy="4" rx="26" ry="5" fill="#2d1328" opacity="0.25" />
                  <g className={css.bounce} data-who={who}>
                    <Racer {...LOOKS[who]} name={who === -1 ? i18n[lang].you : RIVALS[who].name} />
                  </g>
                </g>
              ))}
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
