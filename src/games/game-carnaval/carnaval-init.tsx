import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { CarnavalFloat } from './carnaval-float';
import { Dancer, Painter, Street } from './carnaval-pieces';
import { COLORS, i18n } from './lib/constant';

import type { Paint } from './types/types';

import css from './game-carnaval.module.css';

/** Una carroza a medio pintar: así se entiende lo que hay que hacer. */
const SAMPLE: Paint = {
  sun: { color: 'yellow', glitter: false },
  crest: { color: 'orange', glitter: false },
  body: { color: 'red', glitter: false },
  chest: { color: 'yellow', glitter: false },
  wingL: { color: 'blue', glitter: true },
  tail: { color: 'teal', glitter: false },
  beak: { color: 'orange', glitter: false },
  flowers: { color: 'pink', glitter: false },
  skirt: { color: 'purple', glitter: false },
  wheels: { color: 'green', glitter: false }
};

interface Props {
  /** Sección del panel a la que lleva «¡A pintar!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: la carroza a medio pintar, el título y «Jugar», que abre las reglas. «¡A pintar!» pasa a la
 * sección indicada del panel.
 */
export const CarnavalInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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

            <svg className={css.showcase} viewBox="30 -6 540 372" aria-hidden="true" focusable="false">
              <Street />
              <CarnavalFloat paint={SAMPLE} />
              <Painter color={COLORS.green} x={482} to={[428, 140]} happy />
              <Dancer x={72} colors={['pink', 'yellow']} scale={0.8} />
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
