import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { POT_Y } from './lib/layout';
import { OllaInitBg } from './olla-init-bg';
import { Kid } from './olla-kid';
import { Pot } from './olla-pot';
import { Fan } from './olla-world';

import css from './game-rompa-olla.module.css';

interface Props {
  /** Sección del panel a la que lleva «¡A romper ollas!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: las ollas colgadas, quien las rompe, el título y «Jugar», que abre las reglas. «¡A romper ollas!»
 * pasa a la sección indicada del panel.
 */
export const OllaInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
        <OllaInitBg />
        {step === 'welcome' ? (
          <div className={css['init-content']} data-welcome="">
            <h2 className={css['init-title']}>{title ?? t.title}</h2>
            {textInit && <p className={css['init-text']}>{textInit}</p>}

            <button ref={playRef} type="button" className={css.btn} onClick={() => goTo('rules')}>
              {t.play}
            </button>

            <svg className={css.showcase} viewBox="0 20 260 245" aria-hidden="true" focusable="false">
              <path d="M0 30q65 12 130 0t130 0" fill="none" stroke="#6b4423" strokeWidth="3" />
              {[48, 130, 212].map((x, slot) => (
                <g key={x} transform={`translate(0 ${30 + 62 - POT_Y})`}>
                  <Pot slot={slot} x={x} scale={1} picked={false} content={null} swingClass={css.sway} />
                </g>
              ))}
              <g transform="translate(34 232) scale(0.8)">
                <Fan shirt="#3b82d6" />
              </g>
              <g transform="translate(230 232) scale(0.8)">
                <Fan shirt="#8e4ad1" />
              </g>
              <ellipse cx="124" cy="254" rx="32" ry="6" fill="#2f1708" opacity="0.22" />
              <g transform="translate(124 252)">
                <g className={css.bounce}>
                  <Kid arm={34} />
                </g>
              </g>
            </svg>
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
