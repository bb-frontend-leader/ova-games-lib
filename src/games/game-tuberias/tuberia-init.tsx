import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { TuberiaInitBg } from './tuberia-init-bg';
import { Worker } from './tuberia-worker';
import { House } from './tuberia-world';

import css from './game-tuberias.module.css';

interface Props {
  /** Sección del panel a la que lleva «¡A tender la tubería!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/** El tubo de la vitrina: baja de la quebrada, hace dos codos y llega a la casa. */
const SHOWCASE_PIPE = 'M24 18V78Q24 104 52 104H188Q216 104 216 132V150';

/**
 * Pantalla de inicio: la tubería, el fontanero, el título y «Jugar», que abre las reglas. «¡A tender la tubería!» pasa
 * a la sección indicada del panel.
 */
export const TuberiaInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
        <TuberiaInitBg />
        {step === 'welcome' ? (
          <div className={css['init-content']} data-welcome="">
            <h2 className={css['init-title']}>{title ?? t.title}</h2>
            {textInit && <p className={css['init-text']}>{textInit}</p>}

            <button ref={playRef} type="button" className={css.btn} onClick={() => goTo('rules')}>
              {t.play}
            </button>

            <svg className={css.showcase} viewBox="0 0 260 205" aria-hidden="true" focusable="false">
              <g fill="none">
                <path d={SHOWCASE_PIPE} stroke="#1b2a38" strokeWidth="30" />
                <path d={SHOWCASE_PIPE} stroke="#ffa62b" strokeWidth="24" />
                <path d={SHOWCASE_PIPE} stroke="#1b2a38" strokeWidth="12" opacity="0.55" />
                <path
                  className={css.stream}
                  d={SHOWCASE_PIPE}
                  stroke="#35c4f0"
                  strokeWidth="12"
                  strokeDasharray="22 8"
                />
              </g>
              <path d="M2 24q2-22 22-22t22 22Z" fill="#a9b6c2" stroke="#1b2a38" strokeWidth="2.500" />
              <g transform="translate(216 200)">
                <House />
              </g>
              <ellipse cx="94" cy="197" rx="38" ry="7" fill="#1b2a38" opacity="0.22" />
              <g transform="translate(94 195) scale(1.35)">
                <g className={css.bounce}>
                  <Worker mood="happy" angle={20} />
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
