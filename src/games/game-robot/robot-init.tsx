import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { center, TILE } from './lib/robot';
import { Goal, Pad, Robot, Wall } from './robot-pieces';

import type { Cell } from './types/types';

import css from './game-robot.module.css';

/** El recorrido de la portada: por dónde pasa el robot. */
const PATH: Cell[] = [
  { x: 0, y: 1 },
  { x: 2, y: 1 },
  { x: 2, y: 0 },
  { x: 4, y: 0 }
];
const WALLS: Cell[] = [
  { x: 1, y: 0 },
  { x: 3, y: 1 }
];

const Cover = () => {
  const start = center(PATH[0]);
  const goal = center(PATH[PATH.length - 1]);

  return (
    <svg className={css.showcase} viewBox={`0 0 ${TILE * 5} ${TILE * 2}`} aria-hidden="true" focusable="false">
      <rect width={TILE * 5} height={TILE * 2} fill="#ece8fd" />
      <path className={css.grid} d={`M0 ${TILE}h${TILE * 5}M${TILE} 0v200M200 0v200M300 0v200M400 0v200`} />
      <polyline className={css.trace} points={PATH.map((c) => `${center(c).x},${center(c).y}`).join(' ')} />
      <g transform={`translate(${goal.x} ${goal.y})`}>
        <Pad />
        <Goal theme="lab" />
      </g>
      {WALLS.map((wall) => (
        <g key={wall.x} transform={`translate(${center(wall).x} ${center(wall).y})`}>
          <Wall theme="lab" />
        </g>
      ))}
      <g transform={`translate(${start.x} ${start.y})`}>
        {/* Se asoma hacia donde va a salir */}
        <g className={css.idle}>
          <g transform="rotate(90)">
            <Robot theme="lab" />
          </g>
        </g>
      </g>
    </svg>
  );
};

interface Props {
  /** Sección del panel a la que lleva «¡A programar!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: un tablero con el robot y su meta, el título y «Jugar», que abre las reglas. «¡A programar!»
 * pasa a la sección indicada del panel.
 */
export const RobotInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
