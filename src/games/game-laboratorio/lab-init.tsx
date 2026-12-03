import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { LiquidDefs } from './lab-art';
import { i18n } from './lib/constant';
import { DOSE_COLOR, FLASK_PATH, GLASS, INK, liquid, yOf } from './lib/shapes';

import type { Dose } from './types/types';

import css from './game-laboratorio.module.css';

const FLASKS: { x: number; scale: number; level: number; dose: Dose }[] = [
  { x: 92, scale: 0.72, level: 25, dose: 5 },
  { x: 240, scale: 0.95, level: 45, dose: 10 },
  { x: 388, scale: 0.72, level: 35, dose: 20 }
];

/** La portada: tres matraces con sus líquidos sobre la mesa y una pipeta a punto de verter. */
const Cover = () => {
  const uid = useId();

  return (
    <svg className={css.showcase} viewBox="0 0 480 300" aria-hidden="true" focusable="false">
      <defs>
        <LiquidDefs uid={uid} />
        <radialGradient id={`${uid}-uv`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#8b5cf6" stopOpacity=".75" />
          <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d1046" />
          <stop offset="1" stopColor="#120a2e" />
        </linearGradient>
        <clipPath id={`${uid}-in`}>
          <path d={FLASK_PATH} />
        </clipPath>
      </defs>

      <rect width="480" height="300" fill={`url(#${uid}-wall)`} />
      <ellipse cx="240" cy="170" rx="210" ry="120" fill={`url(#${uid}-uv)`} />

      <rect y="252" width="480" height="48" fill="#0a041c" />
      <rect y="252" width="480" height="4" fill="#6d4fd0" />

      {FLASKS.map(({ x, scale, level, dose }) => {
        const { fill, pattern } = liquid(uid, dose);
        const top = yOf(level);

        return (
          <g key={x} transform={`translate(${x - 160 * scale} ${250 - 226 * scale}) scale(${scale})`}>
            <path d={FLASK_PATH} fill="#ffffff" fillOpacity=".07" />
            <g clipPath={`url(#${uid}-in)`}>
              <rect x="60" y={top} width="200" height={230 - top} fill={fill} />
              <rect x="60" y={top} width="200" height={230 - top} fill={pattern} />
              <rect x="60" y={top} width="200" height="4" fill="#ffffff" opacity=".55" />
            </g>
            <path d={FLASK_PATH} fill="none" stroke={GLASS} strokeWidth="6" strokeLinejoin="round" />
            <path d="M130 36H190" stroke={GLASS} strokeWidth="8" strokeLinecap="round" />
          </g>
        );
      })}

      {/* La pipeta sobre el matraz del medio, con su gota */}
      <g transform="translate(240 0)">
        <path
          d="M-10 -40H10V42L4 62H-4L-10 42Z"
          fill="#ffffff"
          fillOpacity=".16"
          stroke={GLASS}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="-7" y="-34" width="14" height="72" fill={DOSE_COLOR[20]} />
        <circle cy="-52" r="15" fill="#7c3aed" stroke={INK} strokeWidth="3" />
        <path className={css['cover-drop']} d="M0 70c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" fill={DOSE_COLOR[20]} />
      </g>
    </svg>
  );
};

interface Props {
  /** Sección del panel a la que lleva «¡Al laboratorio!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: la mesa con los matraces, el título y «Jugar», que abre las reglas. «¡Al laboratorio!» pasa a la
 * sección indicada del panel.
 */
export const LabInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
