import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { ANSWER_TO, bonusFor, MOVES } from './lib/match';
import { YermisIcon } from './yermis-icons';

import type { Move, Phase, Pitch } from './types/types';

import css from './game-yermis.module.css';

/** Una tecla sostenida no repite la movida. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

interface Props {
  phase: Phase;
  pitch: Pitch | null;
  /** Un compañero avisa qué hacer. */
  tip: boolean;
  stacked: number;
  pending: number;
  total: number;
  streak: number;
  /** La primera movida: ahí llega el foco. */
  moveRef: React.Ref<HTMLButtonElement>;
  /** El aviso de que la pelota va en el aire. */
  flyRef: React.Ref<HTMLParagraphElement>;
  onMove: (move: Move) => void;
}

/** Bajo la calle: la jugada del ponchador y las movidas; el resto del tiempo, cómo va la torre. */
export const YermisMat: React.FC<Props> = ({
  phase,
  pitch,
  tip,
  stacked,
  pending,
  total,
  streak,
  moveRef,
  flyRef,
  onMove
}) => {
  const lang = useLang();
  const t = i18n[lang];

  if (phase === 'dodge' && pitch) {
    const advised = tip ? ANSWER_TO[pitch.look] : null;
    const clues = [
      { id: 'arm' as const, label: t.dodge.arm, value: t.arm[pitch.arm] },
      { id: 'eye' as const, label: t.dodge.look, value: t.look[pitch.look] }
    ];

    return (
      <div className={css.mat} data-mat="dodge">
        <dl className={css.clues}>
          {clues.map(({ id, label, value }) => (
            <div key={id} className={css.clue} data-clue={id}>
              <YermisIcon name={id} />
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        {advised && (
          <p className={css.shout}>
            <YermisIcon name="shout" />
            {t.dodge.tip(t.shouts[advised])}
          </p>
        )}

        <div className={css.moves} role="group" aria-label={t.dodge.moves}>
          {MOVES.map((id, i) => (
            <button
              key={id}
              ref={i === 0 ? moveRef : undefined}
              type="button"
              className={css.move}
              data-move={id}
              data-advised={id === advised || undefined}
              aria-keyshortcuts={String(i + 1)}
              onClick={() => onMove(id)}
              onKeyDown={noRepeat}
            >
              <YermisIcon name={id} className={css['move-icon']} />
              <span className={css['move-name']}>{t.moves[id]}</span>
              <span className="u-sr-only">, </span>
              <span className={css['move-info']}>{t.moveFor[id]}</span>
              {id === advised && <span className="u-sr-only">, {t.dodge.tipped}</span>}
            </button>
          ))}
        </div>

        {(pending > 0 || streak > 0) && (
          <p className={css.notes}>
            {pending > 0 && (
              <span className={css.note} data-kind="pending">
                <YermisIcon name="cap" />
                {t.dodge.pending(pending)}
              </span>
            )}
            {streak > 0 && (
              <span className={css.note} data-kind="streak">
                <YermisIcon name="run" />
                {t.dodge.streak(bonusFor(streak))}
              </span>
            )}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={css.mat} data-mat="progress">
      {phase === 'throw' ? (
        <p ref={flyRef} tabIndex={-1} className={css.progress}>
          {t.flight}
        </p>
      ) : (
        <p className={css.progress}>{t.progress(stacked, total, pending)}</p>
      )}
    </div>
  );
};
