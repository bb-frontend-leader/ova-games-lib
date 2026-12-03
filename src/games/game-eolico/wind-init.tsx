import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { Cardon, Flamingo, House, Tower } from './wind-pieces';

import css from './game-eolico.module.css';

/** Cada aerogenerador de la portada: dónde, de qué tamaño y con las aspas en qué ángulo. */
const MILLS: [number, number, number, boolean, number][] = [
  [70, 196, 2.3, true, 10],
  [162, 178, 1.5, false, 55],
  [232, 190, 1.9, true, 90],
  [305, 172, 1.2, false, 30],
  [370, 202, 2.5, true, 70]
];

/** La portada: el mar, el desierto con sus cardones, una ranchería, los flamencos y los molinos. */
const Cover = () => (
  <svg className={css.showcase} viewBox="0 0 480 300" aria-hidden="true" focusable="false">
    <rect width="480" height="130" fill="#9bd8f2" />
    <circle cx="428" cy="44" r="26" fill="#ffd23f" />
    <path d="M40 40a11 11 0 0 1 20-6a14 14 0 0 1 26 4a9 9 0 0 1 2 18H44a8 8 0 0 1-4-16Z" fill="#ffffff" />
    <rect y="120" width="480" height="40" fill="#1693a5" />
    <path d="M30 134h40M150 142h52M286 132h36M400 144h44" stroke="#dff8ff" strokeWidth="2" strokeLinecap="round" />
    <path d="M0 152C90 138 190 166 300 152S420 146 480 154V300H0Z" fill="#f2c46d" />
    <path d="M0 226C90 208 170 240 280 222S420 218 480 228V300H0Z" fill="#e0a24e" />
    {MILLS.map(([x, y, size, big, angle]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
        <Tower big={big} angle={angle} />
      </g>
    ))}
    <g transform="translate(130 262) scale(1.7)">
      <House />
    </g>
    <g transform="translate(176 266) scale(1.25)">
      <House />
    </g>
    <ellipse cx="368" cy="272" rx="74" ry="17" fill="#79cfd6" stroke="#14607d" strokeWidth="2" />
    <g transform="translate(340 274) scale(1.5)">
      <Flamingo />
    </g>
    <g transform="translate(398 270) scale(-1.3 1.3)">
      <Flamingo />
    </g>
    {[
      [32, 258, 1.8],
      [236, 276, 1.3],
      [462, 244, 1.2]
    ].map(([x, y, size]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
        <Cardon />
      </g>
    ))}
  </svg>
);

interface Props {
  /** Sección del panel a la que lleva «¡A construir!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: La Guajira con sus molinos, el título y «Jugar», que abre las reglas. «¡A construir!» pasa a la
 * sección indicada del panel.
 */
export const WindInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
