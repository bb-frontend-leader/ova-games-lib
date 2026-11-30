import css from './game-rosco.module.css';

/** Letras sueltas del fondo: letra, posición, tamaño, rotación y color. */
const LETTERS: [string, number, number, number, number, string][] = [
  ['A', 48, 96, 46, -16, '#ffd23f'],
  ['Z', 352, 84, 38, 14, '#4cc9f0'],
  ['Ñ', 34, 300, 30, 12, '#ff6b9a'],
  ['R', 366, 330, 34, -10, '#06d6a0'],
  ['Q', 56, 520, 36, -8, '#4cc9f0'],
  ['O', 344, 512, 44, 18, '#ffd23f']
];

/**
 * Fondo de la pantalla de inicio: un escenario de concurso con dos focos y letras sueltas. Es decorativo
 * (aria-hidden) y se recorta con `slice` para cubrir cualquier proporción.
 */
export const RoscoInitBg: React.FC = () => (
  <svg
    className={css['init-bg']}
    viewBox="0 0 400 600"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="rosco-bg-stage" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a2380" />
        <stop offset="0.6" stopColor="#171247" />
        <stop offset="1" stopColor="#0b0826" />
      </linearGradient>
      <linearGradient id="rosco-bg-light" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
    </defs>

    <rect width="400" height="600" fill="url(#rosco-bg-stage)" />

    {/* Focos */}
    <path d="M20 0H80L250 600H40Z" fill="url(#rosco-bg-light)" />
    <path d="M320 0H380L360 600H150Z" fill="url(#rosco-bg-light)" />

    {/* Letras sueltas */}
    {LETTERS.map(([letter, x, y, size, rot, color]) => (
      <g key={letter} transform={`translate(${x} ${y}) rotate(${rot})`} opacity="0.55">
        <circle r={size * 0.72} fill="none" stroke={color} strokeWidth="2.500" />
        <text textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight="900" fill={color}>
          {letter}
        </text>
      </g>
    ))}

    {/* Piso del escenario */}
    <ellipse cx="200" cy="596" rx="230" ry="34" fill="#3a2fa8" opacity="0.6" />
    <ellipse cx="200" cy="596" rx="150" ry="20" fill="#ffd23f" opacity="0.2" />
  </svg>
);
