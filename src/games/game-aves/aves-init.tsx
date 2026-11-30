import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { Bird, Branch, Forest, Leaves } from './aves-pieces';
import { i18n } from './lib/constant';

import type { BirdId, Side } from './types/types';

import css from './game-aves.module.css';

/** Las aves de la portada. */
const COVER: { id: BirdId; x: number; y: number; scale: number; side?: Side }[] = [
  { id: 'tucan', x: 142, y: 142, scale: 1.5 },
  { id: 'gallito', x: 452, y: 128, scale: 1.35, side: 'head' },
  { id: 'colibri', x: 300, y: 108, scale: 0.95 },
  { id: 'guacamaya', x: 440, y: 290, scale: 1.55 },
  { id: 'barranquero', x: 178, y: 304, scale: 1.3, side: 'head' }
];

interface Props {
  /** Sección del panel a la que lleva «¡A jugar!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: la selva con algunas aves, el título y «Jugar», que abre las reglas. «¡A jugar!» pasa a la sección
 * indicada del panel.
 */
export const AvesInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
  const lang = useLang();
  const { init: t, title: gameTitle } = i18n[lang];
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
        {step === 'welcome' ? (
          <div className={css['init-content']}>
            <h2 className={css['init-title']}>{title ?? gameTitle}</h2>
            {textInit && <p className={css['init-text']}>{textInit}</p>}

            <button ref={playRef} type="button" className={css.btn} onClick={() => goTo('rules')}>
              {t.play}
            </button>

            <svg className={css.showcase} viewBox="0 0 600 400" aria-hidden="true" focusable="false">
              <Forest />
              {COVER.map(({ id, x, y, scale, side }) => (
                <g key={id} transform={`translate(${x} ${y}) scale(${scale})`}>
                  <Branch />
                  <Bird id={id} />
                  {side && <Leaves side={side} />}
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
