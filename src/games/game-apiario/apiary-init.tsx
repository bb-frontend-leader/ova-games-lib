import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { Bee, Flower } from './apiary-pieces';
import { i18n } from './lib/constant';
import { hexPoints, HONEY, INK } from './lib/shapes';

import css from './game-apiario.module.css';

/** Posiciones de los hexágonos de la portada (en lados de hexágono, con la punta hacia arriba). */
const COMB = [
  [0, 0, '#ffc933'],
  [1, 0, '#fff4cc'],
  [-1, 0, '#ff9ccf'],
  [0.5, 1.5, '#c2b2ff'],
  [-0.5, 1.5, '#ffc933'],
  [0.5, -1.5, '#fff4cc'],
  [-0.5, -1.5, '#ffc933'],
  [1.5, 1.5, '#fff4cc'],
  [-1.5, -1.5, '#ff9ccf']
] as const;

/** La portada: un panal con su néctar y una abeja yendo de flor en flor. */
const Cover = () => (
  <svg className={css.showcase} viewBox="0 0 480 300" aria-hidden="true" focusable="false">
    <rect width="480" height="300" fill="#fffdf4" />
    <g transform="translate(240 150) scale(52)" strokeLinejoin="round">
      {COMB.map(([x, y, fill]) => (
        <polygon
          key={`${x}-${y}`}
          transform={`translate(${x * 1.732} ${y})`}
          points={hexPoints(0.94)}
          fill={fill}
          stroke={INK}
          strokeWidth="0.07"
        />
      ))}
    </g>
    <g transform="translate(112 94) scale(1.5)">
      <Flower />
    </g>
    <g transform="translate(372 214) scale(1.3)">
      <Flower />
    </g>
    <g transform="translate(58 232) scale(0.9)">
      <Flower />
    </g>
    <path
      d="M112 94C170 60 226 64 262 112S340 150 372 214"
      fill="none"
      stroke={INK}
      strokeWidth="4"
      strokeLinecap="round"
      strokeDasharray="2 14"
    />
    <g transform="translate(300 150)">
      <g className={css['cover-bee']} data-cover="">
        <g transform="scale(1.9)">
          <Bee />
        </g>
      </g>
    </g>
    <circle cx="420" cy="56" r="20" fill={HONEY} stroke={INK} strokeWidth="4" />
  </svg>
);

interface Props {
  /** Sección del panel a la que lleva «¡Al panal!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: el panal, el título y «Jugar», que abre las reglas. «¡Al panal!» pasa a la sección indicada del
 * panel.
 */
export const ApiaryInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
