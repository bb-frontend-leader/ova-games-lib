import css from './game-tira-afloja.module.css';

const FLAGS: [number, number, string][] = Array.from({ length: 15 }, (_, i) => {
  const x = 22 + i * 42.5;
  const sag = Math.sin(((i % 5) / 4) * Math.PI) * 14;

  return [x, 12 + sag, ['#ffc928', '#1f6feb', '#d62839'][i % 3]];
});

/** Banderines de lado a lado: se escalan con el ancho, así no se recortan. */
const Bunting: React.FC = () => (
  <svg className={css['init-bunting']} viewBox="0 0 640 60" preserveAspectRatio="xMidYMin meet" focusable="false">
    <path d="M0 8q106 32 213 4t213 0 214-4" fill="none" stroke="#14213d" strokeWidth="2" />
    {FLAGS.map(([x, y, color]) => (
      <path key={x} d={`M${x - 13} ${y}h26l-13 26Z`} fill={color} stroke="#14213d" strokeWidth="1.500" />
    ))}
  </svg>
);

/** Cuerda enrollada. */
const Coil: React.FC = () => (
  <svg className={css['init-coil']} viewBox="0 0 120 90" focusable="false">
    <g fill="none" strokeLinecap="round">
      {[
        [58, 62, 44, 18],
        [60, 52, 40, 17],
        [58, 42, 34, 15]
      ].map(([cx, cy, rx, ry]) => (
        <g key={cy}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} stroke="#5a3a17" strokeWidth="11" />
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} stroke="#d9a75c" strokeWidth="7" />
        </g>
      ))}
      <path d="M90 42q26 0 22-30" stroke="#5a3a17" strokeWidth="11" />
      <path d="M90 42q26 0 22-30" stroke="#d9a75c" strokeWidth="7" />
    </g>
  </svg>
);

/** El trofeo del torneo. */
const Cup: React.FC = () => (
  <svg className={css['init-cup']} viewBox="0 0 90 100" focusable="false">
    <g stroke="#14213d" strokeWidth="3" strokeLinejoin="round">
      <path d="M22 14H6q0 28 26 30M68 14h16q0 28-26 30" fill="none" stroke="#e0a100" strokeWidth="6" />
      <path d="M20 6h50v26a25 25 0 0 1-50 0Z" fill="#ffc928" />
      <path d="M38 56h14v18H38Z" fill="#e0a100" />
      <path d="M24 74h42v20H24Z" fill="#8a5a2b" />
      <path d="m45 16 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#ffffff" strokeWidth="2" />
    </g>
  </svg>
);

/**
 * Fondo de la pantalla de inicio: cielo, banderines, pradera y, en las esquinas, una cuerda y un trofeo. Es decorativo
 * (aria-hidden); cada adorno se ancla a su borde para que no se recorte con ninguna proporción.
 */
export const TiraInitBg: React.FC = () => (
  <div className={css['init-bg']} aria-hidden="true">
    <svg className={css['init-hills']} viewBox="0 0 640 160" preserveAspectRatio="none" focusable="false">
      <path d="M0 50q110-60 220-18t210-16q120-30 210 24v120H0Z" fill="#8fc78a" />
      <path d="M0 92q160-34 320-4t320-12v84H0Z" fill="#4f9a45" />
      <path d="M0 134h640v26H0Z" fill="#43853b" />
    </svg>
    <Bunting />
    <Coil />
    <Cup />
  </div>
);
