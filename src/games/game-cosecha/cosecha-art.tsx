/** Dibujos de la cosecha. Todos son decorativos: viven dentro de un SVG con `aria-hidden`. */

/** `pinton`: aún no se sabe; `ripe`: maduro (verdadera); `green`: verde (falsa). */
export type Ripeness = 'pinton' | 'ripe' | 'green';

const BEAN: Record<Ripeness, [string, string]> = {
  pinton: ['#e8892b', '#f6b347'],
  ripe: ['#b3122b', '#e0334a'],
  green: ['#3f7d2c', '#6cae4a']
};

/** Cereza de café centrada en (0, 0), de radio 18. */
export const Cherry: React.FC<{ ripeness: Ripeness }> = ({ ripeness }) => (
  <g stroke="#2b1408" strokeWidth="2">
    <circle r="18" fill={BEAN[ripeness][0]} />
    <path d="M-12-5Q-10-14 0-14" fill="none" stroke={BEAN[ripeness][1]} strokeWidth="5" strokeLinecap="round" />
    <path d="M0-18q1-8 8-10" fill="none" strokeWidth="3" strokeLinecap="round" />
    <path d="M1-20q8-12 18-7-7 9-18 7Z" fill="#3f8f3a" strokeWidth="1.500" />
    <circle cy="11" r="2.500" fill="#2b1408" stroke="none" />
  </g>
);

/** Dónde caen los granos recogidos, relativo a quien cosecha. */
const IN_BASKET: [number, number][] = [
  [20, -59],
  [31, -61],
  [43, -59],
  [25, -65],
  [37, -66],
  [31, -70],
  [15, -57],
  [49, -57]
];

/**
 * Quien cosecha, con los pies en (0, 0): sombrero aguadeño, pañuelo y el canasto a la cintura. La boca del canasto
 * queda centrada en (32, -58).
 */
export const Picker: React.FC<{ beans?: number }> = ({ beans = 0 }) => (
  <g stroke="#2b1408" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="8" cy="2" rx="38" ry="6" fill="#000000" opacity="0.22" stroke="none" />
    <path d="M-17-42h13l-1 40h-13ZM4-42h13l3 40H7Z" fill="#35557a" />
    <path d="M-22-2h17v6h-20ZM6-2h17l3 6H6Z" fill="#4a2a14" />
    <path d="M-22-40q-5-50 22-52 27 2 22 52Z" fill="#f7f1e3" />
    <path d="M-12-88 0-70l12-18q-12 6-24 0Z" fill="#c8202f" />
    <circle cy="-106" r="17" fill="#d69a6c" />
    <path d="M-6-108h.1M7-108h.1" strokeWidth="4" />
    <path d="M-6-100q6 6 13 0" fill="none" />
    <ellipse cy="-119" rx="32" ry="7" fill="#f6edd2" />
    <path d="M-16-120q-1-20 16-20t16 20Z" fill="#f6edd2" />
    <path d="M-15-124h30" strokeWidth="5" />
    <path d="M-16-80q-8 24 6 34" fill="none" stroke="#d69a6c" strokeWidth="9" />
    {IN_BASKET.slice(0, beans).map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="7" fill="#c3162f" strokeWidth="1.500" />
    ))}
    <path d="M8-58h48l-6 28q-1 3-5 3H19q-4 0-5-3Z" fill="#c98d4a" />
    <path d="M11-49h42M14-39h36M21-58v30M32-58v31M43-58v30" fill="none" stroke="#8a5a2b" />
    <path d="M7-58h50" strokeWidth="5" />
    <path d="M16-78q22 2 20 22" fill="none" stroke="#d69a6c" strokeWidth="9" />
  </g>
);
