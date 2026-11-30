import { useId } from 'react';

/** Banderines: posición, altura y color. */
const FLAGS: [number, number, string][] = Array.from({ length: 17 }, (_, i) => {
  const x = 12 + i * 33.5;
  const sag = Math.sin(((i % 6) / 5) * Math.PI) * 9;

  return [x, 6 + sag, ['#c1121f', '#ffffff', '#2a9d4a'][i % 3]];
});

/** Casas de la plaza: x, ancho, alto y color de la pared. */
const HOUSES: [number, number, number, string][] = [
  [0, 78, 62, '#fff4d6'],
  [76, 66, 48, '#f4a261'],
  [140, 56, 56, '#a8dadc'],
  [372, 62, 52, '#ffd166'],
  [432, 70, 66, '#fff4d6'],
  [500, 60, 46, '#e5989b']
];

/** Público: x, y y color de la ropa. */
const CROWD: [number, number, string][] = [
  [36, 306, '#c1121f'],
  [74, 316, '#ffffff'],
  [112, 304, '#1d6fb8'],
  [150, 318, '#2a9d4a'],
  [404, 316, '#ffffff'],
  [442, 304, '#c1121f'],
  [482, 318, '#ffc928'],
  [522, 306, '#7b2cbf']
];

/** La plaza del pueblo al atardecer, en plena fiesta. */
export const Town: React.FC = () => {
  const skyId = `vara-sky-${useId().replace(/:/g, '')}`;

  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b6fc7" />
          <stop offset="0.550" stopColor="#f4a6a0" />
          <stop offset="1" stopColor="#ffd98e" />
        </linearGradient>
      </defs>

      <rect width="560" height="330" fill={`url(#${skyId})`} />
      <circle cx="404" cy="150" r="30" fill="#fff0b3" />
      <path d="M0 214q70-80 150-34t160-8q110-70 250 22v100H0Z" fill="#5d8c63" />

      {/* La iglesia */}
      <g stroke="#3b1d0a" strokeWidth="2" strokeLinejoin="round">
        <path d="M200 258V176l20-26 20 26v82Z" fill="#fff4d6" />
        <path d="M220 150v-18M213 138h14" fill="none" strokeWidth="3" />
        <circle cx="220" cy="186" r="8" fill="#5b6fc7" />
        <path d="M212 258v-24a8 8 0 0 1 16 0v24Z" fill="#7a3b10" />
      </g>

      {HOUSES.map(([x, w, h, color]) => (
        <g key={x} stroke="#3b1d0a" strokeWidth="2" strokeLinejoin="round">
          <path d={`M${x} 258v-${h}h${w}v${h}Z`} fill={color} />
          <path d={`M${x - 4} ${258 - h}l10-14h${w - 12}l10 14Z`} fill="#b23a2e" />
          <path d={`M${x + 10} 258v-24h14v24Z`} fill="#2f6f4e" />
          <path d={`M${x + w - 26} ${272 - h}h14v14h-14Z`} fill="#7a3b10" />
        </g>
      ))}

      <path d="M0 6q100 20 200 0t200 0 160 0" fill="none" stroke="#3b1d0a" strokeWidth="1.500" />
      {FLAGS.map(([x, y, color]) => (
        <path key={x} d={`M${x - 9} ${y}h18l-9 17Z`} fill={color} stroke="#3b1d0a" strokeWidth="1" />
      ))}

      <path d="M0 258h560v72H0Z" fill="#d9ad74" />
      <path d="M20 274h60M130 286h44M356 276h52M452 290h70M236 316h48M318 304h30" stroke="#b98a52" strokeWidth="4" />
      <ellipse cx="280" cy="298" rx="40" ry="8" fill="#b98a52" />

      {CROWD.map(([x, y, color]) => (
        <g key={x} stroke="#3b1d0a" strokeWidth="1.800">
          <path d={`M${x - 15} 332q0-${344 - y} 15-${344 - y}t15 ${344 - y}Z`} fill={color} />
          <circle cx={x} cy={y - 12} r="9" fill="#b9794a" />
          <ellipse cx={x} cy={y - 19} rx="14" ry="4" fill="#f2e3bd" />
          <path d={`M${x - 7} ${y - 20}q0-9 7-9t7 9Z`} fill="#fff4d6" />
        </g>
      ))}
    </g>
  );
};
