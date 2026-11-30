import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { ZancoInitBg } from './zanco-init-bg';
import { Walker } from './zanco-walker';

import css from './game-zancos.module.css';

/** La comparsa de la portada (la del centro, de última para que quede encima). */
const SHOWCASE = [
  { id: 'a', x: -86, scale: 0.76, lifted: 'right' as const },
  { id: 'b', x: 86, scale: 0.76, lifted: null },
  { id: 'c', x: 0, scale: 1, lifted: 'left' as const }
];

interface Props {
  /** Sección del panel a la que lleva «¡A caminar!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: la comparsa en zancos, el título y «Jugar», que abre las reglas. «¡A caminar!» pasa a la sección
 * indicada del panel.
 */
export const ZancoInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
        <ZancoInitBg />
        {step === 'welcome' ? (
          <div className={css['init-content']} data-welcome="">
            <h2 className={css['init-title']}>{title ?? t.title}</h2>
            {textInit && <p className={css['init-text']}>{textInit}</p>}

            <button ref={playRef} type="button" className={css.btn} onClick={() => goTo('rules')}>
              {t.play}
            </button>

            <svg className={css.showcase} viewBox="-125 -268 250 276" aria-hidden="true" focusable="false">
              {SHOWCASE.map(({ id, x, scale, lifted }) => (
                <g key={id} transform={`translate(${x} 0) scale(${scale})`}>
                  <ellipse cx="1" cy="3" rx="30" ry="5" fill="#241238" opacity="0.35" />
                  <g className={css.bounce} data-who={id}>
                    <Walker lifted={lifted} />
                  </g>
                </g>
              ))}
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
