import { pipePath } from './lib/layout';

import type { Shape, Side } from './types/types';

const INK = '#1b2a38';

interface Props {
  from: Side;
  to: Side;
  /** Color del tubo. */
  color: string;
  /** El agua que corre por dentro. Empieza oculta: la muestra la animación. */
  water?: boolean;
}

/** Un tramo de tubo, centrado en (0, 0), de un lado de la casilla a otro. */
export const Pipe: React.FC<Props> = ({ from, to, color, water }) => {
  const d = pipePath(from, to);

  return (
    <g fill="none">
      <path d={d} stroke={INK} strokeWidth="30" />
      <path d={d} stroke={color} strokeWidth="24" />
      <path d={d} stroke={INK} strokeWidth="12" opacity="0.55" />
      {water && (
        // El valor inicial es constante: React no pisa lo que anima GSAP
        <path
          d={d}
          data-water=""
          stroke="#35c4f0"
          strokeWidth="12"
          pathLength="1"
          strokeDasharray="1 2"
          strokeDashoffset="1"
        />
      )}
    </g>
  );
};

/** El dibujo de lo que pide un hueco, para compararlo con la pieza de la mano. */
export const HoleShape: React.FC<{ from: Side; to: Side; className?: string }> = ({ from, to, className }) => (
  <svg className={className} viewBox="-44 -44 88 88" aria-hidden="true" focusable="false">
    <Pipe from={from} to={to} color="#e7cfa6" />
  </svg>
);

/** La pieza que se tiene en la mano, vista de frente y girada `turns` cuartos de vuelta. */
export const HandPiece: React.FC<{ shape: Shape; turns: number; className?: string; spinClass?: string }> = ({
  shape,
  turns,
  className,
  spinClass
}) => (
  <svg className={className} viewBox="-44 -44 88 88" aria-hidden="true" focusable="false">
    {/* El giro va por CSS: así se anima de un cuarto al siguiente */}
    <g className={spinClass} style={{ rotate: `${turns * 90}deg` }}>
      <Pipe from={0} to={shape === 'straight' ? 2 : 1} color="#ffa62b" />
    </g>
  </svg>
);
