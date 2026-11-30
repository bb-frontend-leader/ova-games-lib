import { useLayoutEffect, useRef } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { needleAt, ZONE } from './lib/top';

import type { Throw } from './types/types';

import css from './game-trompo.module.css';

/** Las franjas de la barra, de izquierda a derecha, con su ancho. */
const ZONES: [Throw, number][] = [
  ['weak', 0.5 - ZONE.good],
  ['good', ZONE.good - ZONE.clean],
  ['clean', ZONE.clean * 2],
  ['good', ZONE.good - ZONE.clean],
  ['weak', 0.5 - ZONE.good]
];

interface Props {
  /** Cuándo se empezó a enrollar la pita. */
  start: number;
  /** Lo que tarda la aguja en ir y volver. */
  sweep: number;
}

/** La barra del pulso, con la aguja que va y viene. Es visual: el resultado se anuncia en texto. */
export const TrompoGauge: React.FC<Props> = ({ start, sweep }) => {
  const lang = useLang();
  const t = i18n[lang];
  const needleRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    let frame = 0;
    const loop = () => {
      const needle = needleRef.current;

      if (needle) needle.style.left = `${needleAt(performance.now(), start, sweep) * 100}%`;
      frame = requestAnimationFrame(loop);
    };

    loop();

    return () => cancelAnimationFrame(frame);
  }, [start, sweep]);

  return (
    <div className={css.gauge} data-gauge="" aria-hidden="true">
      {ZONES.map(([zone, width], i) => (
        <span key={i} className={css.zone} data-zone={zone} style={{ width: `${width * 100}%` }}>
          {t.zones[zone]}
        </span>
      ))}
      <span ref={needleRef} className={css.needle} data-needle="" />
    </div>
  );
};
