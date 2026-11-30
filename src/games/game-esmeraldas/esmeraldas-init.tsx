import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { Gem, Miner, Rock } from './esmeraldas-pieces';
import { i18n } from './lib/constant';

import type { Cell } from './types/types';

import css from './game-esmeraldas.module.css';

const CLOSED: Cell = { content: 'rock', glint: 0, vein: null, open: false, lead: false };

/** La pared de la portada: dos filas con un poco de todo. */
const SHOWCASE: Cell[] = [
  CLOSED,
  { ...CLOSED, glint: 2 },
  CLOSED,
  CLOSED,
  { ...CLOSED, glint: 1 },
  { ...CLOSED, open: true, content: 'gem' },
  { ...CLOSED, lead: true },
  CLOSED,
  { ...CLOSED, glint: 2 },
  CLOSED
];

interface Props {
  /** Sección del panel a la que lleva «¡A la mina!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: la boca de la mina, el título y «Jugar», que abre las reglas. «¡A la mina!» pasa a la sección
 * indicada del panel.
 */
export const EsmeraldasInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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

            <div className={css.showcase} aria-hidden="true">
              <div className={css['showcase-wall']}>
                {SHOWCASE.map((cell, i) => (
                  <Rock key={i} cell={cell} index={i} />
                ))}
              </div>
              <svg className={css['showcase-floor']} viewBox="0 0 400 120" focusable="false">
                <g transform="translate(150 114)">
                  <Miner mood="cheer" />
                </g>
                <g transform="translate(260 88)">
                  <Gem kind="drop" />
                </g>
                <g transform="translate(312 100)">
                  <Gem kind="chip" />
                </g>
              </svg>
            </div>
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
