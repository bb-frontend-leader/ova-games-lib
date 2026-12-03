import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { TARGET_COLORS } from './lib/par';

import css from './game-parapente.module.css';

/** La portada: el valle visto desde el aire, una térmica, tres zonas de aterrizaje y un parapente planeando. */
const Cover = () => (
  <svg className={css.showcase} viewBox="0 0 480 300" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="para-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#59bdf0" />
        <stop offset="0.62" stopColor="#bfe6fb" />
        <stop offset="1" stopColor="#ffe9c4" />
      </linearGradient>
      <radialGradient id="para-heat">
        <stop offset="0" stopColor="#ffffff" stopOpacity=".75" />
        <stop offset=".7" stopColor="#ffffff" stopOpacity=".28" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="480" height="300" fill="url(#para-sky)" />
    <circle cx="390" cy="72" r="40" fill="#ffc233" opacity=".3" />
    <circle cx="390" cy="72" r="27" fill="#ffc233" />
    <path d="M60 58a14 14 0 0 1 24-8a18 18 0 0 1 32 6a11 11 0 0 1 4 20H52a11 11 0 0 1 8-18z" fill="#f4fbff" />
    <path d="M0 196L52 150L98 186L150 124L210 182L272 136L332 186L394 142L480 192V300H0Z" fill="#9fd1ea" />
    <path d="M0 226L60 196L120 224L190 188L262 226L340 194L420 224L480 204V300H0Z" fill="#6db6b8" />
    <path d="M0 254L80 236L170 256L270 238L370 258L480 242V300H0Z" fill="#3f9c7e" />
    <rect y="256" width="480" height="44" fill="#7cc46a" />
    <path
      d="M0 262h96l-12 38H0zM96 262h104l-8 38H84zM200 262h96l4 38H192zM296 262h104l12 38H300zM400 262h80v38h-68z"
      fill="#6fb85a"
    />
    <path d="M96 262h104l-8 38H84z" fill="#c9dc6b" />
    <path d="M296 262h104l12 38H300z" fill="#e8d58a" />
    <ellipse cx="250" cy="150" rx="46" ry="70" fill="url(#para-heat)" />
    <ellipse
      cx="250"
      cy="150"
      rx="46"
      ry="70"
      fill="none"
      stroke="#0b2a4a"
      strokeOpacity=".55"
      strokeWidth="2.5"
      strokeDasharray="7 6"
    />
    <path
      d="M241 160l9-10 9 10M241 132l9-10 9 10"
      fill="none"
      stroke="#0b2a4a"
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M241 160l9-10 9 10M241 132l9-10 9 10"
      fill="none"
      stroke="#f4fbff"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {[
      [100, 0],
      [240, 1],
      [380, 2]
    ].map(([x, i]) => (
      <g key={x}>
        <ellipse cx={x} cy="282" rx="44" ry="13" fill="#0b2a4a" />
        <ellipse cx={x} cy="282" rx="41" ry="11" fill="#f4fbff" />
        <ellipse cx={x} cy="282" rx="30" ry="8" fill={TARGET_COLORS[i]} />
        <ellipse cx={x} cy="282" rx="17" ry="5" fill="#f4fbff" />
        <path d={`M${x - 36} 282V228`} stroke="#0b2a4a" strokeWidth="3" strokeLinecap="round" />
        <path
          d={`M${x - 36} 228h28l-3 20h-25z`}
          fill={TARGET_COLORS[i]}
          stroke="#0b2a4a"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <text x={x - 22} y="243" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0b2a4a">
          {'ABC'[i]}
        </text>
      </g>
    ))}
    <g transform="translate(168 112)">
      <g className={css['cover-glider']}>
        <path d="M-12 -14L-4 6M16 -14L6 6" stroke="#0b2a4a" strokeWidth="1.2" fill="none" />
        <path
          d="M-44 -16C-40 -52 40 -52 44 -16C20 -30 -20 -30 -44 -16Z"
          fill="#ff5d73"
          stroke="#0b2a4a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M-22 -37L-18 -22M0 -39V-24M22 -37L18 -22" stroke="#0b2a4a" strokeWidth="1.8" />
        <path d="M-16 -35C-8 -44 8 -44 16 -35L12 -28C4 -32 -4 -32 -12 -28Z" fill="#ffc233" />
        <path d="M-3 8L-6 24M3 8L6 25" stroke="#0b2a4a" strokeWidth="5" strokeLinecap="round" />
        <rect x="-6" y="-6" width="12" height="16" rx="4" fill="#1f7ae0" stroke="#0b2a4a" strokeWidth="2" />
        <circle cx="0" cy="-11" r="5" fill="#ffd9b0" stroke="#0b2a4a" strokeWidth="2" />
        <path d="M-5.4 -12a5.4 5.4 0 0 1 10.8 0z" fill="#ffc233" stroke="#0b2a4a" strokeWidth="2" />
      </g>
    </g>
  </svg>
);

interface Props {
  /** Sección del panel a la que lleva «¡A volar!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: el valle, el título y «Jugar», que abre las reglas. «¡A volar!» pasa a la sección indicada del
 * panel.
 */
export const ParaInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
