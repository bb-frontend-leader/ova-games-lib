import { useId } from 'react';

import { useLang } from '@/hooks';

import { i18n } from './lib/constant';
import { HINT_AFTER, MAX_STEPS, unused } from './lib/robot';
import { RobotIcon } from './robot-icons';

import type { Mission, Phase, Run, Step, Turn } from './types/types';

import css from './game-robot.module.css';

const TURNS: Turn[] = [-1, 1];

export type Quality = 'gold' | 'silver';

/** Una tecla sostenida no llena el programa ni lo ejecuta dos veces. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

interface Props {
  phase: Phase;
  mission: Mission;
  index: number;
  count: number;
  /** La calidad de los bloques ganados en esta misión, en orden. */
  earned: Quality[];
  program: Step[];
  locked: number;
  tried: number;
  result: Run | null;
  /** Paso que el robot está cumpliendo. */
  cursor: number | null;
  /** El primer bloque que se puede poner: ahí va el foco al programar. */
  paletteRef: React.Ref<HTMLButtonElement>;
  /** El paso que se quiere revisar. */
  stepRef: React.Ref<HTMLButtonElement>;
  spot: number;
  onAdd: (step: { kind: 'move'; block: number } | { kind: 'turn'; turn: Turn }) => void;
  onRemove: (position: number) => void;
  onUndo: () => void;
  onHint: () => void;
  onRun: () => void;
}

/**
 * Lo que hay bajo la escena: la memoria con los bloques ganados mientras se pregunta y, al programar, el programa, los
 * bloques disponibles y el botón que lo ejecuta.
 */
export const RobotMat: React.FC<Props> = ({
  phase,
  mission,
  index,
  count,
  earned,
  program,
  locked,
  tried,
  result,
  cursor,
  paletteRef,
  stepRef,
  spot,
  onAdd,
  onRemove,
  onUndo,
  onHint,
  onRun
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const programId = useId();
  const statusId = useId();

  // Tras un error o al llegar solo queda la escena: así se ve junto a los botones
  if (phase === 'wrong' || phase === 'arrived' || phase === 'done') return null;

  if (phase === 'ask' || phase === 'earned') {
    return (
      <div className={css.mat} data-mat="">
        <div className={css.memory}>
          <p className={css['memory-name']}>
            <small>{t.memory.label(index + 1, count)}</small>
            <strong>{t.missions[mission.theme].name}</strong>
          </p>
          <ul className={css.slots} aria-label={t.memory.blocks}>
            {mission.blocks.map((cells, i) => {
              const quality = earned[i];

              return (
                <li key={i} className={css.slot} data-quality={quality}>
                  {quality ? (
                    <>
                      <RobotIcon name="forward" />
                      <span aria-hidden="true">{cells}</span>
                      <span className="u-sr-only">
                        {t.move(cells)}, {t.qualities[quality]}
                      </span>
                    </>
                  ) : (
                    <>
                      <span aria-hidden="true">?</span>
                      <span className="u-sr-only">{t.memory.pending}</span>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    );
  }

  const building = phase === 'build';
  const running = phase === 'run';
  const spare = unused(mission, program);
  const ready = !spare.length && program.length > 0;
  const full = program.length >= MAX_STEPS;
  const failed = phase === 'crash' && result && result.end !== 'short' ? result.at : null;
  const canHint = tried >= HINT_AFTER && locked < mission.solution.length;
  const stepName = (step: Step) => (step.kind === 'move' ? t.move(mission.blocks[step.block]) : t.turns[step.turn]);
  /** El primer botón de la paleta que todavía sirve. */
  const first = spare.length ? `move-${spare[0]}` : 'turn--1';

  return (
    <div className={css.mat} data-mat="">
      <div className={css.editor}>
        <p id={programId} className={css['editor-label']}>
          {t.build.program}
        </p>

        {program.length ? (
          <ol className={css.program} aria-labelledby={programId}>
            {program.map((step, i) => {
              const fixed = i < locked;
              const off = !building || fixed;
              const name = stepName(step);

              return (
                <li key={step.key}>
                  <button
                    ref={i === spot ? stepRef : undefined}
                    type="button"
                    className={css.chip}
                    data-step={i}
                    data-kind={step.kind}
                    data-fixed={fixed || undefined}
                    data-active={(running && cursor === i) || undefined}
                    data-failed={failed === i || undefined}
                    aria-current={running && cursor === i ? 'step' : undefined}
                    aria-disabled={off || undefined}
                    aria-label={
                      failed === i
                        ? `${t.build.step(i + 1, name)}, ${t.build.failed}`
                        : fixed
                          ? t.build.locked(i + 1, name)
                          : building
                            ? t.build.remove(i + 1, name)
                            : t.build.step(i + 1, name)
                    }
                    onClick={off ? undefined : () => onRemove(i)}
                    onKeyDown={noRepeat}
                  >
                    <i>{i + 1}</i>
                    <RobotIcon name={step.kind === 'move' ? 'forward' : step.turn < 0 ? 'left' : 'right'} />
                    <span className={css.full}>{step.kind === 'move' ? name : t.turnsShort[step.turn]}</span>
                    {step.kind === 'move' && <span className={css.short}>{mission.blocks[step.block]}</span>}
                    {fixed && <RobotIcon name="lock" className={css.lock} />}
                    {failed === i && <RobotIcon name="warn" className={css.lock} />}
                  </button>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className={css.empty}>{t.build.empty}</p>
        )}

        {phase !== 'crash' && (
          <>
            <div className={css.palette} role="group" aria-label={t.build.palette}>
              <div className={css.group}>
                {mission.blocks.map((cells, block) => {
                  const used = !spare.includes(block);
                  const off = !building || used || full;

                  return (
                    <button
                      key={block}
                      ref={first === `move-${block}` ? paletteRef : undefined}
                      type="button"
                      className={css.block}
                      data-kind="move"
                      data-block={block}
                      data-quality={earned[block]}
                      data-used={used || undefined}
                      aria-disabled={off || undefined}
                      onClick={off ? undefined : () => onAdd({ kind: 'move', block })}
                      onKeyDown={noRepeat}
                    >
                      <RobotIcon name="forward" />
                      <span>{t.move(cells)}</span>
                      {used && <span className="u-sr-only">, {t.build.used}</span>}
                    </button>
                  );
                })}
              </div>
              <div className={css.group}>
                {TURNS.map((turn) => {
                  const off = !building || full;

                  return (
                    <button
                      key={turn}
                      ref={first === `turn-${turn}` ? paletteRef : undefined}
                      type="button"
                      className={css.block}
                      data-kind="turn"
                      data-turn={turn}
                      aria-label={t.turns[turn]}
                      aria-disabled={off || undefined}
                      onClick={off ? undefined : () => onAdd({ kind: 'turn', turn })}
                      onKeyDown={noRepeat}
                    >
                      <RobotIcon name={turn < 0 ? 'left' : 'right'} />
                      <span>{t.turnsShort[turn]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={css.controls}>
              <button
                type="button"
                className={css.tool}
                data-action="undo"
                aria-disabled={!building || program.length <= locked || undefined}
                onClick={building && program.length > locked ? onUndo : undefined}
                onKeyDown={noRepeat}
              >
                <RobotIcon name="undo" />
                {t.build.undo}
              </button>
              {canHint && (
                <button
                  type="button"
                  className={css.tool}
                  data-action="hint"
                  aria-disabled={!building || undefined}
                  onClick={building ? onHint : undefined}
                  onKeyDown={noRepeat}
                >
                  <RobotIcon name="hint" />
                  {t.build.hint}
                </button>
              )}
              <button
                type="button"
                className={css.play}
                data-action="run"
                aria-describedby={statusId}
                aria-disabled={!building || !ready || undefined}
                onClick={building && ready ? onRun : undefined}
                onKeyDown={noRepeat}
              >
                <RobotIcon name="play" />
                {t.build.run}
              </button>
            </div>

            <p id={statusId} className={css.status}>
              {spare.length ? t.build.missing(spare.length) : t.build.ready}
            </p>
          </>
        )}
      </div>
    </div>
  );
};
