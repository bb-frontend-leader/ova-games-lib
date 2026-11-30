import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { Cloud, Dam, Plot, Powerhouse, Rain } from './hidro-pieces';
import { DISTRICTS, i18n } from './lib/constant';
import { PLANT, yOf } from './lib/geometry';

import css from './game-hidroelectrica.module.css';

/** La portada: la represa soltando agua y dos barrios, uno ya con luz. */
const Cover = () => (
  <svg className={css.showcase} viewBox="0 0 600 320" aria-hidden="true" focusable="false">
    <rect width="600" height="320" fill="#143a5a" />
    <path className={css.mountain} d="M0 196L62 112l44 52 62-92 70 104 56-46 76 92 70-50 60-40 100 90v60H0Z" />
    <rect className={css.water} y={yOf(6)} width={PLANT.face} height={PLANT.floor - yOf(6)} />
    <Cloud />
    <Rain />
    <rect className={css.earth} y={PLANT.floor} width="292" height={PLANT.height - PLANT.floor} />
    <rect className={css.river} x="292" y={PLANT.floor} width="308" height={PLANT.height - PLANT.floor} />
    <Dam open={[false, true, false]} />
    <Powerhouse flow={2} />
    <path className={css.wire} data-on="" d="M401 175C440 180 440 90 456 96" />
    <g transform="translate(450 62)">
      <Plot name={DISTRICTS[0]} lit={3} progress="" complete={false} current={false} />
    </g>
    <g transform="translate(450 172)">
      <Plot name={DISTRICTS[1]} lit={0} progress="" complete={false} current />
    </g>
  </svg>
);

interface Props {
  /** Sección del panel a la que lleva «¡A operar!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: la represa y el pueblo, el título y «Jugar», que abre las reglas. «¡A operar!» pasa a la sección
 * indicada del panel.
 */
export const HidroInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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

            <Cover />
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
