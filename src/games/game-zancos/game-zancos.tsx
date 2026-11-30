import { useEffect, useReducer, useRef } from 'react';
import gsap from 'gsap';

import { burst, centerIn, focusInView } from '@/games/lib/fx';
import { useCanAnimate, useDeferredResult, useLang } from '@/hooks';
import { useGSAP } from '@gsap/react';

import { BALANCE, DUST_COLORS, FX_COLORS, i18n, KEYS, rankOf, RECOVER_EVERY, SCORE } from './lib/constant';
import { pairOf, plain, pointsFor, startRound, totalPairs } from './lib/walk';
import { ZancoCard } from './zanco-card';
import { ZancoIcon } from './zanco-icons';
import { ZancoInit } from './zanco-init';
import { ZancoScene } from './zanco-scene';
import { ZancoSummary } from './zanco-summary';

import type { FocusTarget, Side, State, ZancosResult, ZancosRound, ZancosSummary } from './types/types';

import css from './game-zancos.module.css';

const CONFETTI_SHAPES = ['polygon(0 0, 100% 0, 100% 100%, 0 100%)', 'circle(50%)', 'ellipse(50% 32% at 50% 50%)'];
/** Lo que se deja ver el tambaleo, la caída o la última llegada antes de entregar el resultado. */
const RESULT_MS = { final: 2300, wrong: 1200, fallen: 1600 };
/** Pausa (ms) tras cambiar lo que hay en la consola: un doble toque no elige tarjetas sin haberlas leído. */
const GUARD_MS = 400;

const createState = (rounds: ZancosRound[], notice = ''): State => ({
  phase: 'pick',
  game: 0,
  at: 0,
  ...startRound(rounds[0]),
  turn: 0,
  run: 0,
  score: 0,
  firstTry: 0,
  attempts: 0,
  falls: 0,
  bestRun: 0,
  steady: 0,
  focus: null,
  notice
});

const summaryOf = (rounds: ZancosRound[], state: State): ZancosSummary => ({
  score: state.score,
  total: totalPairs(rounds),
  firstTry: state.firstTry,
  attempts: state.attempts,
  falls: state.falls,
  bestRun: state.bestRun,
  steady: state.steady,
  rank: rankOf(state.firstTry, totalPairs(rounds))
});

interface Props {
  /** Las cuadras, en orden. Pásalas como constante: no cambian mientras se juega. */
  rounds: ZancosRound[];
  /**
   * Se llama con cada intento de unir dos tarjetas. Los aciertos se entregan al instante; los errores y el último
   * acierto, un instante después, para que se vea la animación antes de un modal de la página.
   */
  onResult?: (result: ZancosResult) => void;
  /** Se llama al seguir tras un error y al reiniciar (equivale a «Reintentar»: pásale `notifyReset`). */
  onReset?: () => void;
  /** Se llama al terminar la partida. */
  onFinish?: (summary: ZancosSummary) => void;
  addClass?: string;
}

type SubComponents = {
  Init: typeof ZancoInit;
};

/**
 * Carrera de zancos: relacionar parejas.
 *
 * - Cada tarjeta del pie izquierdo tiene su pareja en el pie derecho; unirlas es dar un paso. Se empieza por cualquiera.
 * - Una pareja equivocada quita equilibrio; con cero se cae y se pierde el premio de la cuadra (los pasos se conservan).
 * - Dos aciertos seguidos recuperan equilibrio. Una vez por cuadra se puede pedir una mano.
 */
const GameZancos: React.FC<Props> & SubComponents = ({ rounds, onResult, onReset, onFinish, addClass }) => {
  const lang = useLang();
  const t = i18n[lang];

  const canAnimate = useCanAnimate();
  const { defer, flush } = useDeferredResult();

  const [state, patch] = useReducer(
    (prev: State, next: Partial<State>) => ({ ...prev, ...next }),
    rounds,
    (list) => createState(list)
  );
  const stateRef = useRef(state); // Los manejadores leen el estado de ahora, aunque lleguen dos toques seguidos
  stateRef.current = state;

  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);

  const round = rounds[state.at];
  const arrived = state.phase === 'won';
  const fallen = state.phase === 'fallen';

  useEffect(() => {
    shownAt.current = performance.now();
  }, [state.turn]);

  const focusOn = (to: FocusTarget) => ({ to, n: (stateRef.current.focus?.n ?? 0) + 1 });

  /** Guarda el cambio y lo deja a la vista de los siguientes manejadores sin esperar al nuevo render. */
  const apply = (next: Partial<State>) => {
    stateRef.current = { ...stateRef.current, ...next };
    patch(next);
  };

  const pick = (side: Side, id: string) => {
    const now = stateRef.current;

    if (now.phase !== 'pick' || now.solved.includes(id) || performance.now() - shownAt.current < GUARD_MS) return;

    const { picked } = now;

    if (picked && picked.side !== side) {
      judge(side === 'left' ? id : picked.id, side === 'right' ? id : picked.id);
      return;
    }

    if (picked?.id === id) {
      apply({ picked: null, notice: t.released });
      return;
    }

    const text = plain(pairOf(rounds[now.at], id)?.[side] ?? '');

    apply({ picked: { side, id }, notice: `${t.chosen(text)} ${t.picked(side)}` });
  };

  /** Se intenta unir un concepto (`left`) con una tarjeta del pie derecho (`right`). */
  const judge = (left: string, right: string) => {
    flush(); // Un resultado en espera se entrega antes del siguiente

    const now = stateRef.current;
    const current = rounds[now.at];
    const pair = pairOf(current, left);
    const other = pairOf(current, right);

    if (!pair || !other) return;

    const ok = left === right;
    const previous = now.tries[left] ?? 0;
    const hinted = now.hinted === left;
    const points = ok ? pointsFor(previous === 0, hinted) : 0;
    const result: ZancosResult = {
      result: ok,
      question: left,
      round: current.id,
      left: pair.left,
      right: other.right,
      attempts: previous + 1,
      points
    };
    const deliver = () => onResult?.(result);
    // Sin movimiento no hay espera, pero se deja un instante para que el foco llegue al botón antes del modal
    const later = (ms: number) => defer(() => (canAnimate ? deliver() : void setTimeout(deliver, 60)), ok, ms);

    if (!ok) {
      const balance = now.balance - 1;
      const down = balance === 0;

      apply({
        phase: down ? 'fallen' : 'wrong',
        picked: null,
        balance,
        run: 0,
        fell: now.fell || down,
        falls: now.falls + (down ? 1 : 0),
        tries: { ...now.tries, [left]: previous + 1 },
        last: { ok, left, right, points, recovered: false },
        attempts: now.attempts + 1,
        focus: focusOn('continue'),
        notice: down
          ? `${t.wrong.fallenTitle} ${t.wrong.noMatch} ${t.wrong.fallen}`
          : `${t.wrong.title} ${t.wrong.noMatch} ${t.wrong.left(balance)}`
      });
      later(down ? RESULT_MS.fallen : RESULT_MS.wrong);
      return;
    }

    const solved = [...now.solved, left];
    const run = now.run + 1;
    const recovered = run % RECOVER_EVERY === 0 && now.balance < BALANCE;
    const balance = now.balance + (recovered ? 1 : 0);
    const won = solved.length === current.pairs.length;
    const bonus = won && !now.fell ? balance * SCORE.balance : 0;
    const standing = t.standing(solved.length, current.pairs.length, balance);

    apply({
      phase: won ? 'won' : 'pick',
      picked: null,
      solved,
      balance,
      run,
      hinted: hinted ? null : now.hinted,
      last: { ok, left, right, points, recovered },
      bonus,
      score: now.score + points + bonus,
      firstTry: now.firstTry + (previous === 0 && !hinted ? 1 : 0),
      attempts: now.attempts + 1,
      bestRun: Math.max(now.bestRun, run),
      steady: now.steady + (won && !now.fell ? 1 : 0),
      focus: focusOn(won ? 'next' : 'card'),
      notice: [t.ok, recovered ? t.recovered : '', plain(pair.explanation ?? ''), standing, won ? t.won.title : '']
        .filter(Boolean)
        .join(' ')
    });

    if (won && now.at === rounds.length - 1) later(RESULT_MS.final);
    else deliver();
  };

  /** Tras un error: se sigue donde iba (si se cayó, vuelve a montarse con todo el equilibrio). */
  const proceed = () => {
    flush();

    const now = stateRef.current;

    if (now.phase !== 'wrong' && now.phase !== 'fallen') return;

    const balance = now.phase === 'fallen' ? BALANCE : now.balance;

    onReset?.();
    apply({
      phase: 'pick',
      balance,
      last: null,
      turn: now.turn + 1,
      focus: focusOn('card'),
      notice: t.standing(now.solved.length, rounds[now.at].pairs.length, balance)
    });
  };

  const advance = () => {
    flush();

    const now = stateRef.current;

    if (now.phase !== 'won') return;

    if (now.at === rounds.length - 1) {
      apply({ phase: 'done', focus: focusOn('summary'), notice: t.summary.kicker });
      onFinish?.(summaryOf(rounds, now));
      return;
    }

    const next = rounds[now.at + 1];

    apply({
      ...startRound(next),
      phase: 'pick',
      at: now.at + 1,
      turn: now.turn + 1,
      focus: focusOn('card'),
      notice: `${t.live.round(next.title)} ${plain(next.prompt)}`
    });
  };

  /** Una mano: toma la tarjeta elegida (o la primera pendiente) y señala su pareja. */
  const askHand = () => {
    const now = stateRef.current;

    if (now.phase !== 'pick' || now.helped) return;

    const id = now.picked?.id ?? now.leftOrder.find((item) => !now.solved.includes(item));

    if (!id) return;

    apply({
      helped: true,
      hinted: id,
      picked: { side: 'left', id },
      notice: t.handed(plain(pairOf(rounds[now.at], id)?.left ?? ''))
    });
  };

  const restart = () => {
    flush();
    onReset?.();

    const now = stateRef.current;

    apply({
      ...createState(rounds),
      game: now.game + 1,
      turn: now.turn + 1,
      focus: focusOn('card'),
      notice: `${t.live.restart} ${plain(rounds[0].prompt)}`
    });
  };

  /** 1 a 6 y A a F eligen tarjeta y Escape la suelta, desde cualquier punto del juego (con el foco dentro de él). */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    const now = stateRef.current;

    if (now.phase !== 'pick') return;

    if (event.key === 'Escape') {
      if (!now.picked) return;

      event.preventDefault();
      event.stopPropagation();
      apply({ picked: null, notice: t.released });
      return;
    }

    const key = event.key.toLowerCase();
    const side: Side = KEYS.left.includes(key) ? 'left' : 'right';
    const id = (side === 'left' ? now.leftOrder : now.rightOrder)[KEYS[side].indexOf(key)];

    if (!id) return;

    event.preventDefault();
    pick(side, id);
  };

  // Confeti al llegar al final de la cuadra; polvo si se cae
  useGSAP(
    () => {
      const fx = fxRef.current;

      if ((!arrived && !fallen) || !canAnimate || !fx) return;

      gsap.delayedCall(arrived ? 1.15 : 0.9, () => {
        const walker = rootRef.current?.querySelector('[data-walker]');

        if (!walker) return;

        const box = walker.getBoundingClientRect();
        const at = centerIn(box, fx.getBoundingClientRect());

        if (fallen) {
          burst(
            fx,
            { x: at.x, y: at.y + box.height / 2 - 6 },
            {
              className: css.spark,
              colors: DUST_COLORS,
              shapes: ['circle(50%)'],
              count: 16,
              reach: [20, 70],
              size: [6, 13],
              gravity: 24
            }
          );
          return;
        }

        [0, -140, -280].forEach((x, i) =>
          gsap.delayedCall(i * 0.2, () =>
            burst(
              fx,
              { x: Math.max(20, at.x + x / (fx.clientWidth < 500 ? 2 : 1)), y: at.y - 40 },
              {
                className: css.spark,
                colors: FX_COLORS,
                shapes: CONFETTI_SHAPES,
                count: 20,
                reach: [40, 130],
                gravity: 90
              }
            )
          )
        );
      });
    },
    { scope: rootRef, dependencies: [arrived, fallen, canAnimate] }
  );

  // El foco acompaña a cada paso (no al montar)
  useEffect(() => {
    const to = state.focus?.to;

    if (!to) return;

    const frame = requestAnimationFrame(() => {
      const target = { card: cardRef, continue: actionRef, next: actionRef, summary: summaryRef }[to].current;

      focusInView(target ?? cardRef.current);
    });

    return () => cancelAnimationFrame(frame);
  }, [state.focus]);

  const done = state.phase === 'done';
  const balance = (
    <>
      <span className={css.pips} aria-hidden="true">
        {Array.from({ length: BALANCE }, (_, i) => (
          <span key={i} data-on={i < state.balance || undefined} />
        ))}
      </span>
      <span className="u-sr-only">{t.balanceText(state.balance, BALANCE)}</span>
    </>
  );
  const hud = [
    { id: 'score', label: t.hud.score, icon: 'star' as const, value: <Score value={state.score} /> },
    { id: 'balance', label: t.hud.balance, icon: 'balance' as const, value: balance },
    { id: 'steps', label: t.hud.steps, icon: 'steps' as const, value: `${state.solved.length}/${round.pairs.length}` },
    { id: 'run', label: t.hud.run, icon: 'flame' as const, value: state.run }
  ];

  return (
    <div ref={rootRef} className={`${css.zancos} ${addClass ?? ''}`} data-phase={state.phase} onKeyDown={onKeyDown}>
      <p role="status" className="u-sr-only">
        {state.notice}
      </p>

      <div className={css.screen}>
        <ul className={css.hud}>
          {hud.map(({ id, label, icon, value }) => (
            <li key={id} className={css['hud-item']} data-id={id}>
              <ZancoIcon name={icon} className={css['hud-icon']} />
              <span className={css['hud-label']}>{label}</span>
              <span className={css['hud-value']}>{value}</span>
            </li>
          ))}
        </ul>

        <ZancoScene
          key={`${state.game}-${round.id}`}
          phase={state.phase}
          total={round.pairs.length}
          steps={state.solved.length}
          lifted={state.picked?.side ?? null}
          balance={state.balance}
          sign={t.sign}
        />
      </div>

      <div className={css.console}>
        {done ? (
          <ZancoSummary
            rounds={rounds}
            summary={summaryOf(rounds, state)}
            headingRef={summaryRef}
            onRestart={restart}
          />
        ) : (
          <ZancoCard
            key={round.id}
            round={round}
            state={state}
            roundsTotal={rounds.length}
            cardRef={cardRef}
            actionRef={actionRef}
            onPick={pick}
            onHand={askHand}
            onContinue={proceed}
            onNext={advance}
          />
        )}
      </div>

      <div ref={fxRef} className={css.fx} aria-hidden="true" />
    </div>
  );
};

/** Puntos con cuenta animada. El número real va en texto para lectores de pantalla (la cuenta es solo visual). */
const Score = ({ value }: { value: number }) => {
  const canAnimate = useCanAnimate();
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);

  useGSAP(
    () => {
      const el = ref.current;

      if (!el) return;

      if (!canAnimate) {
        shown.current = value;
        el.textContent = String(value);
        return;
      }

      const counter = { value: shown.current };

      gsap.to(counter, {
        value,
        duration: 0.9,
        ease: 'power2.out',
        onUpdate: () => {
          shown.current = counter.value;
          el.textContent = String(Math.round(counter.value));
        }
      });
    },
    { dependencies: [value, canAnimate] }
  );

  return (
    <>
      <span ref={ref} aria-hidden="true" />
      <span className="u-sr-only">{value}</span>
    </>
  );
};

GameZancos.Init = ZancoInit;

export { GameZancos };
