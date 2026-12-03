import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { Crate, Palm, Sand, Steamboat } from './river-pieces';

import css from './game-magdalena.module.css';

/** La portada: el atardecer, la cordillera, el río con sus bancos de arena y el vapor cargado. */
const Cover = () => (
  <svg className={css.showcase} viewBox="0 0 480 300" aria-hidden="true" focusable="false">
    <rect width="480" height="150" fill="#f5b95a" />
    <rect width="480" height="70" fill="#ef9a52" />
    <circle cx="352" cy="112" r="46" fill="#fff0b0" />
    <path d="M0 150L70 78L128 128L196 66L282 150Z" fill="#7d5a6e" />
    <path d="M200 150L300 96L360 136L418 88L480 132V150Z" fill="#8f6672" />
    <rect y="140" width="480" height="160" fill="#2f6b2c" />
    <path
      d="M0 160Q120 142 240 158T480 152V268Q360 290 240 270T0 280Z"
      fill="#276f75"
      stroke="#e8c46a"
      strokeWidth="6"
    />
    <path
      d="M24 184H150M310 176H452M40 256H132M300 250H436"
      fill="none"
      stroke="#a9dcd2"
      strokeWidth="3"
      strokeLinecap="round"
      strokeDasharray="22 22"
      opacity="0.7"
    />
    <g transform="translate(96 244) scale(0.85)">
      <Sand depth={1} />
    </g>
    <g transform="translate(398 192) scale(0.7)">
      <Sand depth={2} />
    </g>
    {[
      [36, 148, 1.5],
      [96, 138, 1.1],
      [446, 142, 1.5],
      [40, 290, 1.2],
      [448, 282, 1.4]
    ].map(([x, y, size]) => (
      <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${size})`}>
        <Palm />
      </g>
    ))}
    <g transform="translate(244 214)">
      <g className={css['cover-boat']} data-cover="">
        <g transform="scale(1.9)">
          <Steamboat load={3} />
        </g>
        <g fill="#fff6e0" opacity="0.9">
          <circle cx="-72" cy="-34" r="10" />
          <circle cx="-94" cy="-48" r="13" />
          <circle cx="-122" cy="-60" r="16" />
        </g>
      </g>
    </g>
    <g transform="translate(378 244)">
      <Crate />
    </g>
    <g transform="translate(408 252) scale(0.8)">
      <Crate />
    </g>
  </svg>
);

interface Props {
  /** Sección del panel a la que lleva «¡Al agua!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: el río, el título y «Jugar», que abre las reglas. «¡Al agua!» pasa a la sección indicada del
 * panel.
 */
export const RiverInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
