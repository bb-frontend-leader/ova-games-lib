import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { TARGET_COLORS } from './lib/pin';

import css from './game-pinball.module.css';

/** La portada: una mesa con sus topes, las aletas y la bola a punto de subir. */
const Cover = () => (
  <svg className={css.showcase} viewBox="0 0 480 300" aria-hidden="true" focusable="false">
    <rect width="480" height="300" fill="#0b1636" />
    {Array.from({ length: 14 }, (_, i) => (
      <path key={i} d={`M240 330L${-120 + i * 52} -30L${-90 + i * 52} -30Z`} fill="#ffffff" opacity=".035" />
    ))}

    {/* El arco y las paredes */}
    <path
      d="M60 290V120A180 120 0 0 1 420 120V290"
      fill="none"
      stroke="#dfe6f2"
      strokeWidth="8"
      strokeLinecap="round"
    />

    {[90, 170, 250, 330].map((x, i) => (
      <g key={x}>
        <circle cx={x + 10} cy={70} r="22" fill={TARGET_COLORS[i]} stroke="#0b1636" strokeWidth="4" />
        <text x={x + 10} y={79} textAnchor="middle" fontSize="26" fontWeight="800" fill="#0b1636">
          {'ABCD'[i]}
        </text>
      </g>
    ))}

    {[
      [180, 140],
      [240, 190],
      [150, 195]
    ].map(([x, y]) => (
      <g key={`${x}-${y}`}>
        <circle cx={x} cy={y} r="26" fill="#ff7ab8" />
        <circle cx={x} cy={y} r="20" fill="#2a1b5c" />
        <circle cx={x} cy={y} r="11" fill="#ff4f9a" />
      </g>
    ))}

    <path d="M60 250L170 276" stroke="#0b1636" strokeWidth="19" strokeLinecap="round" />
    <path d="M60 250L170 276" stroke="#ffd23f" strokeWidth="13" strokeLinecap="round" />
    <path d="M420 250L310 276" stroke="#0b1636" strokeWidth="19" strokeLinecap="round" />
    <path d="M420 250L310 276" stroke="#ffd23f" strokeWidth="13" strokeLinecap="round" />

    <g className={css['cover-ball']}>
      <circle cx="205" cy="232" r="9" fill="#dfe6f2" stroke="#0b1636" strokeWidth="2" />
      <circle cx="202" cy="229" r="3" fill="#ffffff" />
    </g>
  </svg>
);

interface Props {
  /** Sección del panel a la que lleva «¡A la mesa!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: la mesa, el título y «Jugar», que abre las reglas. «¡A la mesa!» pasa a la sección indicada del
 * panel.
 */
export const PinInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
