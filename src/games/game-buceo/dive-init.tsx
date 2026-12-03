import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { Boat, Creature, Diver } from './dive-pieces';
import { Ledges, Seabed } from './dive-reef';
import { i18n } from './lib/constant';

import type { Species } from './types/types';

import css from './game-buceo.module.css';

const FRIENDS: [number, number, Species, number][] = [
  [128, 196, 'turtle', -1],
  [408, 176, 'parrot', 1],
  [262, 340, 'ray', 1],
  [96, 320, 'angel', -1],
  [410, 318, 'sergeant', 1]
];

/** La portada: la isla, el bote y el buzo que baja entre los habitantes del arrecife. */
const Cover = () => (
  <svg className={css.showcase} viewBox="0 60 480 350" aria-hidden="true" focusable="false">
    <rect y="0" width="480" height="150" fill="#a8dcf7" />
    <path
      className={css.island}
      d="M290 120C316 104 336 104 354 90L376 66L392 86L404 79L424 98C446 105 462 108 490 120Z"
    />
    <path className={css['island-shade']} d="M376 66L392 86L386 120H358L370 90Z" />
    <rect y="120" width="480" height="300" fill="#13799f" />
    <rect y="260" width="480" height="150" fill="#0b4a6f" />
    <Seabed />
    <Ledges />
    <path className={css.surface} d={`M-20 120${Array.from({ length: 13 }, () => 'q10-5 20 0t20 0').join('')}`} />
    <g transform="translate(120 118)">
      <Boat />
    </g>
    <g transform="translate(262 222) rotate(18) scale(1.35)">
      <g className={css.floating}>
        <Diver />
        <g className={css.bubbles}>
          <circle cx="26" cy="-20" r="3" />
          <circle cx="32" cy="-30" r="4.500" />
          <circle cx="22" cy="-40" r="2.500" />
        </g>
      </g>
    </g>
    {FRIENDS.map(([x, y, species, side]) => (
      <g key={species} transform={`translate(${x} ${y}) scale(${side} 1)`}>
        <Creature species={species} />
      </g>
    ))}
  </svg>
);

interface Props {
  /** Sección del panel a la que lleva «¡A bucear!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: el arrecife con el buzo, el título y «Jugar», que abre las reglas. «¡A bucear!» pasa a la sección
 * indicada del panel.
 */
export const DiveInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
