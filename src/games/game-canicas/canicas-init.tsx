import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { Ground, Hand, MarbleDefs, MarbleShape, Player, ShooterShape } from './canicas-pieces';
import { i18n } from './lib/constant';
import { FIELD, START } from './lib/physics';

import type { Color } from './types/types';

import css from './game-canicas.module.css';

/** Cómo se ven las canicas en la portada. */
const SHOWCASE: [Color, number, number][] = [
  ['gold', 0, 0],
  ['red', -36, -8],
  ['blue', -14, -35],
  ['green', 22, -28],
  ['purple', 36, 8],
  ['orange', 12, 36],
  ['teal', -22, 29]
];

interface Props {
  /** Sección del panel a la que lleva «¡Al ruedo!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: el patio, el título y «Jugar», que abre las reglas. «¡Al ruedo!» pasa a la sección indicada del
 * panel.
 */
export const CanicasInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
  const lang = useLang();
  const { init: t, title: gameTitle } = i18n[lang];
  const rulesId = useId();
  const svgId = useId().replace(/:/g, '');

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

            <svg className={css.showcase} viewBox="100 0 400 400" aria-hidden="true" focusable="false">
              <MarbleDefs id={svgId} />
              <Ground cx={FIELD.cx} cy={FIELD.cy} r={FIELD.r} />
              <g transform="translate(150 346)">
                <Player mood="cheer" />
              </g>
              <g transform={`translate(${START.x} ${START.y})`}>
                <Hand />
                <ShooterShape id={svgId} />
              </g>
              {SHOWCASE.map(([color, x, y]) => (
                <g key={color} transform={`translate(${FIELD.cx + x} ${FIELD.cy + y})`}>
                  <MarbleShape id={svgId} color={color} />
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
