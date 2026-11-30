import { useId } from 'react';

/** Banderines: posición, altura y color. */
const FLAGS: [number, number, string][] = Array.from({ length: 17 }, (_, i) => {
  const x = 12 + i * 33.5;
  const sag = Math.sin(((i % 6) / 5) * Math.PI) * 9;

  return [x, 8 + sag, ['#ffc928', '#1f6feb', '#d62839'][i % 3]];
});

/** Cabezas del público, detrás de la cerca. */
const CROWD: [number, number, string][] = [
  [18, 138, '#d62839'],
  [44, 132, '#1f6feb'],
  [72, 140, '#ffc928'],
  [102, 134, '#7bc96f'],
  [150, 139, '#ff8a5b'],
  [412, 136, '#7bc96f'],
  [448, 141, '#ffc928'],
  [478, 133, '#d62839'],
  [512, 140, '#1f6feb'],
  [542, 134, '#ff8a5b']
];

interface Props {
  /** Color de la banderola del equipo rival. */
  rivalColor: string;
}

/** La cancha de fiesta de pueblo: cielo, banderines, público, el pozo de barro y las dos rayas. */
export const Field: React.FC<Props> = ({ rivalColor }) => {
  const skyId = `tira-sky-${useId().replace(/:/g, '')}`;

  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6fbdf2" />
          <stop offset="1" stopColor="#d9f2ff" />
        </linearGradient>
      </defs>

      <rect width="560" height="250" fill={`url(#${skyId})`} />
      <path d="M0 128q80-46 170-12t190-16q110-38 200 14v60H0Z" fill="#8fc78a" />

      <path d="M0 8q100 20 200 0t200 0 160 0" fill="none" stroke="#14213d" strokeWidth="1.500" />
      {FLAGS.map(([x, y, color]) => (
        <path key={x} d={`M${x - 9} ${y}h18l-9 17Z`} fill={color} stroke="#14213d" strokeWidth="1" />
      ))}

      {CROWD.map(([x, y, color]) => (
        <g key={x} stroke="#14213d" strokeWidth="1.500">
          <path d={`M${x - 13} ${y + 28}q0-20 13-20t13 20Z`} fill={color} />
          <circle cx={x} cy={y} r="8" fill="#d69a6c" />
        </g>
      ))}
      <path d="M0 158h560M0 170h560" stroke="#a9764a" strokeWidth="4" />
      {Array.from({ length: 13 }, (_, i) => (
        <rect key={i} x={i * 46 + 4} y="150" width="6" height="32" rx="2" fill="#8a5a2b" />
      ))}

      <path d="M0 180h560v70H0Z" fill="#4f9a45" />
      <path d="M0 224h560v26H0Z" fill="#43853b" />

      {/* El pozo de barro, entre las dos rayas */}
      <g data-pit="">
        <ellipse cx="280" cy="214" rx="56" ry="16" fill="#6b4423" stroke="#3d2612" strokeWidth="3" />
        <ellipse cx="268" cy="211" rx="24" ry="6" fill="#8a5a2b" />
        <circle cx="304" cy="217" r="4" fill="#8a5a2b" />
        <circle cx="254" cy="220" r="2.500" fill="#a9764a" />
      </g>

      {/* Hasta dónde debe llegar el pañuelo */}
      <path d="M235 190v48M325 190v48" stroke="#ffffff" strokeWidth="3" strokeDasharray="7 5" />
      <path d="M235 230h-22l7 8-7 8h22Z" fill="#ffc928" stroke="#14213d" strokeWidth="2" />
      <path d="M325 230h22l-7 8 7 8h-22Z" fill={rivalColor} stroke="#14213d" strokeWidth="2" />
    </g>
  );
};
