import { useEffect, useId, useRef, useState } from 'react';
import { Panel as PanelUI } from 'books-ui';

import { useLang } from '@/hooks';

import { Board, Gear, type GearKind } from './engranajes-pieces';
import { i18n } from './lib/constant';
import { chainOf, COVER, rotationOf } from './lib/geometry';

import css from './game-engranajes.module.css';

/** La cadena de la portada. */
const RADII = [3, 2, 4, 2];
const KINDS: GearKind[] = ['motor', 'brass', 'iron', 'output'];

const Cover = () => {
  const { unit, gears } = chainOf(COVER, RADII);

  return (
    <svg className={css.showcase} viewBox={`0 0 ${COVER.width} ${COVER.height}`} aria-hidden="true" focusable="false">
      <Board width={COVER.width} height={COVER.height} />
      {gears.map((gear, i) => (
        <g key={i} transform={`translate(${gear.x} ${gear.y})`}>
          {/* Cada una gira lo que le toca, para que los dientes sigan encajando */}
          <g
            className={css.idle}
            style={{ '--turn': `${((i % 2 ? -1 : 1) * 150 * RADII[0]) / gear.cm}deg` } as React.CSSProperties}
          >
            <g transform={`rotate(${rotationOf(gear, RADII[0], 1, 0)})`}>
              <Gear cm={gear.cm} unit={unit} kind={KINDS[i]} />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
};

interface Props {
  /** Sección del panel a la que lleva «¡Al taller!» (por defecto la siguiente, donde está el juego). */
  section?: number;
  addClass?: string;
  title?: string;
  /** Frase de bienvenida bajo el título. */
  textInit?: string;
}

/**
 * Pantalla de inicio: una cadena de engranajes en el tablero, el título y «Jugar», que abre las reglas. «¡Al taller!»
 * pasa a la sección indicada del panel.
 */
export const EngranajesInit: React.FC<Props> = ({ section = 1, addClass, title, textInit }) => {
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
