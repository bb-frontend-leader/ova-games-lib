import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { Cherry, Picker } from './cosecha-art';
import { CosechaInitBg } from './cosecha-init-bg';
import { i18n } from './lib/constant';

import css from './game-cosecha.module.css';

interface Props {
  /** Sección del panel a la que lleva «Ir al cafetal» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: quien cosecha bajo la rama, el título y «Jugar», que abre las reglas. «Ir al cafetal» pasa a la
 * sección indicada del panel.
 */
export const CosechaInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
        <CosechaInitBg />
        {step === 'welcome' ? (
          <div className={css['init-content']}>
            <h2 className={css['init-title']}>{title ?? t.title}</h2>
            {textInit && <p className={css['init-text']}>{textInit}</p>}

            {/* Un grano maduro cae al canasto y uno verde pasa de largo */}
            <svg className={css.showcase} viewBox="-70 -200 180 212" aria-hidden="true" focusable="false">
              <path
                d="M-60-192q70 30 130 18t34-14"
                fill="none"
                stroke="#5a3415"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <Picker beans={5} />
              <g transform="translate(32 -152)">
                <g className={css['drop-ripe']}>
                  <g transform="scale(0.75)">
                    <Cherry ripeness="ripe" />
                  </g>
                </g>
              </g>
              <g transform="translate(84 -156)">
                <g className={css['drop-green']}>
                  <g transform="scale(0.75)">
                    <Cherry ripeness="green" />
                  </g>
                </g>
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
