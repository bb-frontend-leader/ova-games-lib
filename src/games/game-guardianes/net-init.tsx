import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { Boost, Cloud, Guard, Intrude, Server } from './net-pieces';

import type { Enemy, Kind } from './types/types';

import css from './game-guardianes.module.css';

const GUARDS: [number, number, Kind][] = [
  [150, 78, 'firewall'],
  [250, 222, 'antivirus'],
  [340, 78, 'filter']
];
const FOES: [number, number, Enemy][] = [
  [128, 150, 'bug'],
  [200, 150, 'worm'],
  [292, 150, 'trojan']
];

/** La portada: la nube, los intrusos por el camino, las tres defensas y el servidor. */
const Cover = () => (
  <svg className={css.showcase} viewBox="0 0 480 300" aria-hidden="true" focusable="false">
    <rect width="480" height="300" fill="#06352d" />
    <g stroke="#0e5546" strokeWidth="3" fill="none">
      <path d="M20 30H90L110 50H200M470 40H410L390 62V110M20 270H120L140 250H190M470 262H390L372 244H330" />
      <path d="M40 90V120L60 140M440 190V230M230 20V45L250 65H290" />
    </g>
    <g fill="#e9bd4f">
      {[
        [20, 30],
        [200, 50],
        [390, 110],
        [190, 250],
        [330, 244],
        [290, 65],
        [60, 140],
        [440, 190]
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="5" />
      ))}
    </g>
    <path d="M60 150H420" stroke="#7cf5c8" strokeWidth="68" strokeLinecap="round" />
    <path d="M60 150H420" stroke="#0b4a3e" strokeWidth="58" strokeLinecap="round" />
    <path d="M60 150H420" stroke="#7cf5c8" strokeWidth="4" strokeDasharray="12 20" opacity="0.7" />
    {GUARDS.map(([x, y, kind]) => (
      <g key={kind} data-guard="">
        <path d={`M${x} ${y}L${x + (y < 150 ? -18 : 28)} 150`} stroke="#ffffff" strokeWidth="4" opacity="0.8" />
        <g transform={`translate(${x} ${y})`}>
          <Guard kind={kind} />
          <Boost />
        </g>
      </g>
    ))}
    <g transform="translate(52 150) scale(1.15)">
      <Cloud />
    </g>
    {FOES.map(([x, y, enemy]) => (
      <g key={enemy} transform={`translate(${x} ${y}) scale(0.72)`}>
        <g data-foe="">
          <Intrude enemy={enemy} />
        </g>
      </g>
    ))}
    <g transform="translate(420 150) scale(1.35)">
      <Server />
    </g>
  </svg>
);

interface Props {
  /** Sección del panel a la que lleva «¡A defender!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: la red en peligro, el título y «Jugar», que abre las reglas. «¡A defender!» pasa a la sección
 * indicada del panel.
 */
export const NetInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
