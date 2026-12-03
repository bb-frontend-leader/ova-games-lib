import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { Find, Machine, Portal } from './tunnel-pieces';

import type { Ground } from './types/types';

import css from './game-tuneladora.module.css';

const FINDS: [number, number, Ground][] = [
  [300, 112, 'rock'],
  [384, 190, 'water'],
  [292, 262, 'sample'],
  [452, 128, 'sample'],
  [452, 258, 'rock'],
  [96, 272, 'water'],
  [120, 118, 'rock']
];
/** El túnel ya abierto y hasta dónde llega la máquina. */
const ROAD = 'M20 196H100L170 160H240';

/** La portada: la montaña en corte, con el túnel a medio abrir y lo que falta por esquivar. */
const Cover = () => (
  <svg className={css.showcase} viewBox="0 0 560 310" aria-hidden="true" focusable="false">
    <rect width="560" height="90" fill="#9fd3f4" />
    <path className={css.ridge} d="M0 76L80 42l70 26 100-54 90 56 80-30 80 36 60-18v22H0Z" />
    {[0, 1, 2, 3].map((row) => (
      <rect key={row} className={css.layer} data-row={row + 1} y={76 + row * 60} width="560" height="62" />
    ))}
    <path className={css.surface} d="M0 76H560" />
    {FINDS.map(([x, y, ground]) => (
      <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
        <Find ground={ground} />
      </g>
    ))}
    {['tube', 'hole', 'rings'].map((part) => (
      <path key={part} className={css[part]} d={ROAD} />
    ))}
    <g transform="translate(28 196)">
      <Portal />
    </g>
    <g transform="translate(524 196)">
      <Portal lit />
    </g>
    <g className={css.floating}>
      <g transform="translate(252 160) scale(1.25)">
        <Machine />
      </g>
    </g>
  </svg>
);

interface Props {
  /** Sección del panel a la que lleva «¡A excavar!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: la montaña con la tuneladora, el título y «Jugar», que abre las reglas. «¡A excavar!» pasa a la
 * sección indicada del panel.
 */
export const TunnelInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
