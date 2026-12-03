import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { TARGET_COLORS } from './lib/arco';
import { i18n } from './lib/constant';

import css from './game-arco.module.css';

/** La portada: un campo de papel recortado con tres objetivos, el sol y una flecha en el aire. */
const Cover = () => (
  <svg className={css.showcase} viewBox="0 0 480 300" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="arco-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6fc3cf" />
        <stop offset="0.6" stopColor="#ffe0b0" />
        <stop offset="1" stopColor="#ffd29a" />
      </linearGradient>
    </defs>
    <rect width="480" height="300" fill="url(#arco-sky)" />
    <circle cx="372" cy="84" r="44" fill="#ff9a6b" opacity=".35" />
    <circle cx="372" cy="84" r="31" fill="#ff9a6b" />
    <path d="M0 200L50 150L96 190L150 130L210 186L270 140L330 190L390 146L480 196V300H0Z" fill="#7fb7ae" />
    <path d="M0 230L60 196L120 228L190 190L260 230L340 196L420 228L480 206V300H0Z" fill="#4a9484" />
    <path d="M0 258L80 238L170 260L270 240L370 262L480 244V300H0Z" fill="#2f7260" />
    <rect y="262" width="480" height="38" fill="#7fae5f" />
    {[
      [110, 0],
      [240, 1],
      [370, 2]
    ].map(([x, i]) => {
      const y = i === 1 ? 118 : 150;

      return (
        <g key={x}>
          <path
            d={`M${x - 18} ${y + 28}L${x - 28} 266M${x + 18} ${y + 28}L${x + 28} 266`}
            stroke="#8b5a2b"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx={x} cy={y} r="38" fill="#2b1a10" />
          <circle cx={x} cy={y} r="34" fill="#fff2d6" />
          <circle cx={x} cy={y} r="25" fill={TARGET_COLORS[i]} />
          <circle cx={x} cy={y} r="15" fill="#fff2d6" />
          <circle cx={x} cy={y} r="7" fill="#2b1a10" />
          <rect
            x={x - 13}
            y={y - 62}
            width="26"
            height="24"
            rx="7"
            fill={TARGET_COLORS[i]}
            stroke="#2b1a10"
            strokeWidth="3"
          />
          <text x={x} y={y - 44} textAnchor="middle" fontSize="19" fontWeight="800" fill="#2b1a10">
            {'ABC'[i]}
          </text>
        </g>
      );
    })}
    <g className={css['cover-arrow']}>
      <path d="M200 270L236 150" stroke="#2b1a10" strokeWidth="9" strokeLinecap="round" />
      <path d="M200 270L236 150" stroke="#8b5a2b" strokeWidth="5" strokeLinecap="round" />
      <path d="M244 128L230 156L248 160Z" fill="#dfe6f2" stroke="#2b1a10" strokeWidth="2" />
      <path d="M200 270L186 262L204 252Z M200 270L214 266L198 254Z" fill="#ff7a59" />
    </g>
  </svg>
);

interface Props {
  /** Sección del panel a la que lleva «¡Al campo de tiro!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: el campo de tiro, el título y «Jugar», que abre las reglas. «¡Al campo de tiro!» pasa a la sección indicada del
 * panel.
 */
export const ArcoInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
