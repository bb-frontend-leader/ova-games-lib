import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { i18n, STATIONS } from './lib/constant';
import { cableAt, cablePath } from './lib/line';
import { Cabin, HillHouse, Station, Thing, Tower } from './metro-pieces';

import css from './game-metrocable.module.css';

const BASE = { x: 70, y: 280 };
const MIDDLE = { x: 270, y: 240 };
const TOP = { x: 520, y: 160 };
const HOUSES = [
  [60, 306],
  [128, 300],
  [190, 292],
  [232, 308],
  [318, 270],
  [372, 262],
  [428, 232],
  [474, 250],
  [540, 204],
  [356, 306],
  [502, 296]
];

/** La portada: dos estaciones, una torre y las cabinas subiendo la ladera. */
const Cover = () => (
  <svg className={css.showcase} viewBox="0 0 600 320" aria-hidden="true" focusable="false">
    <rect width="600" height="320" fill="#9fd3f4" />
    <path className={css.far} d="M0 220L90 90l60 60 90-110 100 140 80-70 90 80 90-100v230H0Z" />
    <path className={css.hill} d="M0 286L70 280h60l50-18 60-22h60l70-14 76-40 74-26h80v160H0Z" />
    {HOUSES.map(([x, y], i) => (
      <HillHouse key={x} x={x} y={y} tone={i % 4} />
    ))}
    <Thing kind="tree" x={170} y={266} />
    <Thing kind="house" x={406} y={212} />
    <g transform={`translate(${BASE.x} ${BASE.y})`}>
      <Station name={STATIONS.base} />
    </g>
    <g transform={`translate(${MIDDLE.x} ${MIDDLE.y})`}>
      <Tower />
    </g>
    <g transform={`translate(${TOP.x} ${TOP.y})`}>
      <Station name={STATIONS.top} end />
    </g>
    {[
      [BASE, MIDDLE, 0.55],
      [MIDDLE, TOP, 0.42]
    ].map(([from, to, u]) => {
      const a = from as typeof BASE;
      const b = to as typeof BASE;
      const { x, y } = cableAt(a, b, u as number);

      return (
        <g key={a.x} className={css.floating}>
          <path className={css.cable} d={cablePath(a, b)} />
          <g transform={`translate(${x} ${y})`}>
            <Cabin />
          </g>
        </g>
      );
    })}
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
 * Pantalla de inicio: la ladera con el metrocable, el título y «Jugar», que abre las reglas. «¡A construir!» pasa a la
 * sección indicada del panel.
 */
export const MetroInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
