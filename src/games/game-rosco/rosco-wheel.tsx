import { useRef } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { RoscoIcon } from './rosco-icons';

import type { LetterState, Rule } from './types/types';

import css from './game-rosco.module.css';

export interface WheelLetter {
  id: string;
  letter: string;
  state: LetterState;
}

interface Props {
  letters: WheelLetter[];
  /** Índice de la letra en turno; `-1` si el rosco ya está completo. */
  current: number;
  /** Cómo se relaciona la palabra en turno con su letra. */
  rule?: Rule;
  lap: number;
  /** Veredicto de la letra en turno mientras se muestra. */
  verdict?: 'ok' | 'ko';
  /** Adorno de la pantalla de inicio: sin texto para lectores de pantalla. */
  decorative?: boolean;
}

/** Tamaño de cada letra como fracción del ancho del rosco: caben todas sin tocarse. */
const bubbleRatio = (count: number) => Math.min(0.15, (Math.PI * 0.84) / (count + Math.PI * 0.84));

/** La rueda de letras, con el foco que gira hasta la letra en turno y su letra grande en el centro. */
export const RoscoWheel: React.FC<Props> = ({ letters, current, rule, lap, verdict, decorative = false }) => {
  const lang = useLang();
  const t = i18n[lang];
  const count = letters.length;
  const solved = letters.filter((l) => l.state === 'solved').length;
  const active = current >= 0 ? letters[current] : undefined;

  // El foco siempre gira en el sentido del reloj, aunque la letra siguiente esté «antes» en la rueda
  const angle = useRef(0);
  if (active) {
    const target = (current / count) * 360;
    angle.current += (((target - angle.current) % 360) + 360) % 360;
  }

  return (
    <div className={css.wheel} style={{ '--ratio': bubbleRatio(count) } as React.CSSProperties}>
      {active && <span className={css.beam} aria-hidden="true" style={{ rotate: `${angle.current}deg` }} />}

      <ol
        className={css.letters}
        aria-label={decorative ? undefined : t.wheel(solved, count)}
        aria-hidden={decorative || undefined}
      >
        {letters.map((item, i) => {
          const turn = (i / count) * Math.PI * 2;
          const isCurrent = i === current;

          return (
            <li
              key={item.id}
              className={css.bubble}
              data-letter={item.id}
              data-state={isCurrent && verdict === 'ko' ? 'failed' : item.state}
              data-current={isCurrent ? '' : undefined}
              aria-current={isCurrent ? 'step' : undefined}
              style={{ '--x': Math.sin(turn).toFixed(4), '--y': (-Math.cos(turn)).toFixed(4) } as React.CSSProperties}
            >
              <span aria-hidden="true">{item.letter}</span>
              {/* Marca además del color */}
              {item.state === 'solved' && <RoscoIcon name="check" className={css.mark} />}
              {item.state === 'failed' && <RoscoIcon name="cross" className={css.mark} />}
              {item.state === 'passed' && <RoscoIcon name="skip" className={css.mark} />}
              {!decorative && (
                <span className="u-sr-only">
                  {t.letter} {item.letter}: {t.letterState[item.state]}
                  {isCurrent ? `, ${t.current}` : ''}
                </span>
              )}
            </li>
          );
        })}
      </ol>

      <div className={css.hub} data-verdict={verdict} aria-hidden="true">
        {active ? (
          <>
            <span className={css['hub-rule']}>{rule ? t.rule[rule] : ''}</span>
            <span key={active.id} className={css['hub-letter']}>
              {active.letter}
            </span>
            <span className={css['hub-lap']}>
              {t.lap} {lap}
            </span>
          </>
        ) : (
          <>
            <RoscoIcon name="star" className={css['hub-star']} />
            <span className={css['hub-done']}>{t.done}</span>
            <span className={css['hub-lap']}>
              {solved}/{count}
            </span>
          </>
        )}
      </div>
    </div>
  );
};
