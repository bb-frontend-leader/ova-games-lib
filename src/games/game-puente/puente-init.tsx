import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { slotsFor } from './lib/bridge';
import { i18n } from './lib/constant';
import { nodesOf, SCENES } from './lib/geometry';
import { Bridge, Landscape, Vehicle } from './puente-pieces';

import type { Pieces } from './types/types';

import css from './game-puente.module.css';

/** El puente de la portada: terminado, con acero donde más se carga. */
const SLOTS = slotsFor(4);
const PIECES: Pieces = SLOTS.map(({ effort }) => ({ material: effort > 1 ? 'steel' : 'wood' }));

interface Props {
  /** Sección del panel a la que lleva «¡A construir!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: el plano con el puente terminado, el título y «Jugar», que abre las reglas. «¡A construir!» pasa a
 * la sección indicada del panel.
 */
export const PuenteInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
  const lang = useLang();
  const { init: t, title: gameTitle } = i18n[lang];
  const rulesId = useId();
  const scene = SCENES.narrow;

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

            <svg
              className={css.showcase}
              viewBox={`0 40 ${scene.width} ${scene.height - 40}`}
              aria-hidden="true"
              focusable="false"
            >
              <Landscape scene={scene} />
              <Bridge nodes={nodesOf(scene, 4)} slots={SLOTS} pieces={PIECES} />
              <g transform={`translate(${scene.width / 2} ${scene.deck - 7})`}>
                <Vehicle id="chiva" />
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
