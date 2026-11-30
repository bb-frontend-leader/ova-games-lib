/** Alto (px) que tapan los botones flotantes de la parte de arriba. */
const HEADER = 72;
const MARGIN = 12;

/**
 * Da el foco a `target` y desplaza lo justo para que se vea desde `first` (arriba) hasta `last` (abajo). Si no caben
 * juntos, manda el que contiene el foco. Sirve a los juegos con la escena arriba y la pregunta debajo. Con movimiento
 * reducido el desplazamiento es inmediato.
 */
export const focusSpan = (target: HTMLElement | null, first?: Element | null, last?: Element | null) => {
  if (!target) return;

  target.focus({ preventScroll: true });

  const top = (first ?? target) as HTMLElement;
  const bottom = (last ?? target) as HTMLElement;
  const height = window.innerHeight;
  const rect = top.getBoundingClientRect();
  const below = bottom.getBoundingClientRect().bottom - rect.bottom + MARGIN;
  const room = height - rect.height - HEADER;
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const onlyBottom = below > room && !top.contains(target);
  const box = onlyBottom ? bottom : top;
  const margin = onlyBottom ? MARGIN : Math.max(0, Math.min(below, room));

  // El margen solo sirve para este desplazamiento, que se calcula al llamarlo
  box.style.scrollMargin = `${HEADER}px 0 ${margin}px`;
  box.scrollIntoView({
    block: onlyBottom && bottom.offsetHeight > height - HEADER ? 'start' : 'nearest',
    behavior
  });
  box.style.scrollMargin = '';
};
