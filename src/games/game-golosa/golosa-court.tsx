import { useCallback, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

import { useCanAnimate, useLang } from '@/hooks';

import { GolosaIcon } from './golosa-icons';
import { Kid, type Pose } from './golosa-kid';
import { i18n } from './lib/constant';
import { LETTERS, plain, squareKey } from './lib/court';

import type { GolosaSquare, Phase } from './types/types';

import css from './game-golosa.module.css';

/** Una tecla sostenida no activa el siguiente botón que recibe el foco. */
const noRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) event.preventDefault();
};

interface Props {
  phase: Phase;
  layout: GolosaSquare[][];
  /** En qué niveles las casillas llevan letras y las respuestas van debajo. */
  letters: boolean[];
  level: number;
  path: number[];
  slip: number | null;
  crossed: string[];
  stone: string | null;
  recallAt: number;
  recalled: (boolean | null)[];
  onSquare: (square: number) => void;
  /** La casilla a la que vuelve el foco. */
  focusRef: React.Ref<HTMLButtonElement>;
  focusSquare: number;
}

/**
 * La golosa pintada con tiza, de la salida (abajo) al cielo (arriba). Las casillas del nivel en juego son botones; quien
 * juega salta de una a otra.
 */
export const GolosaCourt: React.FC<Props> = ({
  phase,
  layout,
  letters,
  level,
  path,
  slip,
  crossed,
  stone,
  recallAt,
  recalled,
  onSquare,
  focusRef,
  focusSquare
}) => {
  const lang = useLang();
  const t = i18n[lang];
  const canAnimate = useCanAnimate();
  const courtRef = useRef<HTMLDivElement>(null);
  const kidRef = useRef<HTMLDivElement>(null);
  const placed = useRef('');
  const playing = phase === 'ask' || phase === 'wrong';

  /** Dónde está parado: en la salida, en el cielo o en una casilla. */
  const spot = (() => {
    if (phase === 'wrong' && slip !== null) return squareKey(level, slip);
    if (phase === 'ask') return level ? squareKey(level - 1, path[level - 1]) : 'start';
    if (phase === 'sky') return 'sky';
    if (phase === 'recall') {
      return recallAt === layout.length - 1 ? 'sky' : squareKey(recallAt + 1, path[recallAt + 1]);
    }

    return 'start';
  })();
  const spotRef = useRef(spot);
  spotRef.current = spot;

  const pose: Pose =
    phase === 'wrong' ? 'slip' : spot === 'sky' || phase === 'home' ? 'cheer' : spot === 'start' ? 'two' : 'one';

  /** Los pies del personaje en el punto indicado: la marca que el CSS pone dentro de cada casilla. */
  const pointOf = useCallback((name: string) => {
    const court = courtRef.current;
    const mark = court?.querySelector<HTMLElement>(`[data-spot="${name}"] [data-anchor]`);

    // Una sección oculta mide cero
    if (!court || !mark || !court.offsetWidth) return null;

    // Se mide sin transformaciones: la casilla recién pintada todavía está creciendo
    let x = 0;
    let y = 0;

    for (let el: HTMLElement | null = mark; el && el !== court; el = el.offsetParent as HTMLElement | null) {
      const parent = el.offsetParent as HTMLElement | null;
      const inner = parent && parent !== court ? parent : null;
      x += el.offsetLeft + (inner?.clientLeft ?? 0);
      y += el.offsetTop + (inner?.clientTop ?? 0);
    }

    return { x, y };
  }, []);

  const place = useCallback(() => {
    const point = pointOf(spotRef.current);

    if (point && kidRef.current) gsap.set(kidRef.current, point);
  }, [pointOf]);

  useLayoutEffect(() => {
    const court = courtRef.current;

    if (!court) return;

    // Al cambiar de tamaño (o al verse la sección) se recoloca; en pleno salto lo corrige el final de la animación
    const observer = new ResizeObserver(() => {
      if (kidRef.current && !gsap.isTweening(kidRef.current)) place();
    });

    observer.observe(court);

    return () => observer.disconnect();
  }, [place]);

  useLayoutEffect(() => {
    const kid = kidRef.current;
    const point = pointOf(spot);

    if (!kid || !point) return;

    const moved = placed.current !== '' && placed.current !== spot;
    placed.current = spot;

    if (!moved || !canAnimate) {
      gsap.set(kid, point);
      return;
    }

    const peak = Math.min(Number(gsap.getProperty(kid, 'y')), point.y) - 34;
    const timeline = gsap
      .timeline({ onComplete: place })
      .to(kid, { x: point.x, duration: 0.5, ease: 'none' }, 0)
      .to(kid, { y: peak, duration: 0.25, ease: 'power2.out' }, 0)
      .to(kid, { y: point.y, duration: 0.25, ease: 'power2.in' }, 0.25);

    return () => void timeline.kill();
  }, [spot, canAnimate, pointOf, place]);

  /** Las flechas pasan de una casilla a otra del nivel. */
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];

    if (!step) return;

    const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not([aria-disabled])')];
    const at = buttons.indexOf(event.target as HTMLButtonElement);

    if (at < 0) return;

    event.preventDefault();
    buttons[at + step]?.focus();
  };

  /** Lo escrito en una casilla: la respuesta, o su letra (decorativa: el texto se lee aparte). */
  const content = (square: GolosaSquare, i: number, lettered: boolean) =>
    lettered ? (
      <b className={css.letter} aria-hidden="true">
        {LETTERS[i]}
      </b>
    ) : (
      <span dangerouslySetInnerHTML={{ __html: square.text }} />
    );
  /** Dónde se para quien juega dentro de un punto de la cancha. */
  const anchor = <i className={css.anchor} data-anchor="" aria-hidden="true" />;

  return (
    <div ref={courtRef} className={css.court} data-rain={phase === 'recall' || undefined}>
      <div className={css.heaven} data-spot="sky">
        {anchor}
        <span className={css['heaven-label']}>
          <GolosaIcon name={phase === 'recall' ? 'rain' : 'sun'} />
          {t.sky}
        </span>
      </div>

      {layout
        .map((squares, row) => {
          const current = playing && row === level;
          const done = row < level;
          const erased = phase === 'recall' && row <= recallAt;
          const memory = recalled[row];
          const lettered = letters[row];
          // Con letras, los botones accesibles son los de la consola: la casilla solo es un atajo para tocar
          const group = current && !lettered;

          return (
            <div
              key={row}
              className={css.level}
              data-level={row}
              data-state={current ? 'current' : done ? 'done' : 'ahead'}
              data-tone={row % 4}
              data-count={squares.length}
              role={group ? 'group' : undefined}
              aria-label={group ? t.level(row + 1, layout.length) : undefined}
              onKeyDown={current ? onKeyDown : undefined}
            >
              <span className={css.num} aria-hidden="true">
                {row + 1}
              </span>
              {squares.map((square, i) => {
                const key = squareKey(row, i);
                const out = crossed.includes(key);
                const stepped = done && path[row] === i;
                const common = {
                  className: css.square,
                  'data-spot': key,
                  'data-crossed': (current && out) || undefined,
                  'data-stone': (current && stone === key) || undefined
                };

                if (current) {
                  const active = phase === 'ask' && !out;

                  return (
                    <button
                      key={key}
                      {...common}
                      ref={!lettered && i === focusSquare ? focusRef : undefined}
                      type="button"
                      aria-label={lettered ? undefined : `${plain(square.text)}${out ? `, ${t.crossed}` : ''}`}
                      aria-keyshortcuts={lettered ? undefined : `${i + 1}`}
                      aria-disabled={!active || undefined}
                      aria-hidden={lettered || undefined}
                      tabIndex={lettered ? -1 : undefined}
                      onMouseDown={lettered ? (event) => event.preventDefault() : undefined}
                      onClick={active ? () => onSquare(i) : undefined}
                      onKeyDown={noRepeat}
                    >
                      {!lettered && (
                        <span className={css.key} aria-hidden="true">
                          {i + 1}
                        </span>
                      )}
                      {content(square, i, lettered)}
                      {anchor}
                      {stone === key && <GolosaIcon name="pebble" className={css.pebble} />}
                    </button>
                  );
                }

                return (
                  <div
                    key={key}
                    {...common}
                    data-stepped={stepped || undefined}
                    data-erased={(stepped && erased) || undefined}
                    data-memory={stepped && !erased && memory !== null ? String(memory) : undefined}
                    aria-hidden={!stepped || undefined}
                  >
                    {stepped &&
                      (erased ? (
                        <span className="u-sr-only">{t.erased}</span>
                      ) : (
                        <>
                          <span className="u-sr-only">
                            {t.square(row + 1)}: {lettered && plain(square.text)}
                          </span>
                          {content(square, i, lettered)}
                          {memory !== null && (
                            <>
                              <GolosaIcon name={memory ? 'check' : 'cross'} className={css.mark} />
                              <span className="u-sr-only">{memory ? t.home.remembered : t.home.forgotten}</span>
                            </>
                          )}
                        </>
                      ))}
                    {!done && <b>?</b>}
                    {anchor}
                  </div>
                );
              })}
            </div>
          );
        })
        .reverse()}

      <div className={css.ground} data-spot="start">
        <span>{t.start}</span>
        {anchor}
      </div>

      <div ref={kidRef} className={css.kid} data-pose={pose} data-at={spot}>
        <Kid pose={pose} className={css['kid-art']} />
      </div>
    </div>
  );
};
