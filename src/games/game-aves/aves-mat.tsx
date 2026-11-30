import { useId } from 'react';

import { useLang } from '@/hooks';

import { AvesIcon } from './aves-icons';
import { Bird } from './aves-pieces';
import { BIRD_IDS, LENS, levelOf, offOf, WORTH } from './lib/birds';
import { i18n } from './lib/constant';

import type { BirdId, Lens, Phase } from './types/types';

import css from './game-aves.module.css';

/** Una tecla sostenida no dispara la cámara. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

/** El dibujo de un ave para el álbum. */
export const Portrait = ({ id, className }: { id: BirdId; className?: string }) => (
  <svg className={className} viewBox="-56 -52 112 106" aria-hidden="true" focusable="false">
    <Bird id={id} />
  </svg>
);

interface AlbumProps {
  album: BirdId[];
  /** El ave que acaba de entrar. */
  fresh: BirdId | null;
}

/** El álbum, que es también la guía para reconocerlas. */
const Album: React.FC<AlbumProps> = ({ album, fresh }) => {
  const lang = useLang();
  const t = i18n[lang];
  const titleId = useId();

  return (
    <div className={css.album}>
      <p id={titleId} className={css['album-title']}>
        {t.album.title(album.length, BIRD_IDS.length)}
      </p>
      <ul className={css.birds} aria-labelledby={titleId}>
        {BIRD_IDS.map((id) => {
          const saved = album.includes(id);
          const { name, short, look } = t.birds[id];

          return (
            <li
              key={id}
              className={css.bird}
              data-card={id}
              data-saved={saved || undefined}
              data-fresh={fresh === id || undefined}
            >
              <Portrait id={id} className={css.portrait} />
              <span className={css['bird-name']} aria-hidden="true">
                {short}
              </span>
              <span className={css.worth} aria-hidden="true">
                {WORTH[id]}
              </span>
              {saved && (
                <span className={css.saved} aria-hidden="true">
                  <AvesIcon name="check" />
                </span>
              )}
              <span className="u-sr-only">
                {name}, {WORTH[id]} {t.points}, {saved ? t.album.saved : t.album.missing}. {look.head}; {look.tail}.
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

interface Props extends AlbumProps {
  phase: Phase;
  lens: Lens | null;
  ringRef: React.Ref<HTMLInputElement>;
  /** Mueve el anillo; `say` avisa cómo se ve (con los botones, que no lo anuncian solos). */
  onRing: (value: number, say?: boolean) => void;
  onShoot: () => void;
}

/** Bajo la selva: el álbum o, con la cámara arriba, el anillo de enfoque y el disparador. */
export const AvesMat: React.FC<Props> = ({ phase, lens, album, fresh, ringRef, onRing, onShoot }) => {
  const lang = useLang();
  const t = i18n[lang];
  const ringId = useId();

  return (
    <div className={css.mat} data-mat={phase}>
      {phase === 'focus' && lens ? (
        <div className={css.controls}>
          <label htmlFor={ringId} className={css['ring-label']}>
            {t.focus.ring}
          </label>
          <div className={css.ring}>
            <button
              type="button"
              className={css.turn}
              data-turn="less"
              aria-label={t.focus.less}
              onClick={() => onRing(lens.value - LENS.step, true)}
            >
              <AvesIcon name="minus" />
            </button>
            <input
              ref={ringRef}
              id={ringId}
              type="range"
              min={0}
              max={100}
              step={LENS.step}
              value={lens.value}
              aria-valuetext={t.focus.levels[levelOf(offOf(lens))]}
              onChange={(event) => onRing(Number(event.target.value))}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return;

                event.preventDefault();
                if (!event.repeat) onShoot();
              }}
            />
            <button
              type="button"
              className={css.turn}
              data-turn="more"
              aria-label={t.focus.more}
              onClick={() => onRing(lens.value + LENS.step, true)}
            >
              <AvesIcon name="plus" />
            </button>
          </div>
          <button type="button" className={css.big} data-shoot="" onClick={onShoot} onKeyDown={noRepeat}>
            <AvesIcon name="camera" />
            {t.focus.shoot}
          </button>
        </div>
      ) : (
        <Album album={album} fresh={fresh} />
      )}
    </div>
  );
};
